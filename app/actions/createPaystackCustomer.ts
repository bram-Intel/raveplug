"use server";

import { auth } from "@clerk/nextjs/server";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

export interface PaystackSubaccountData {
  business_name: string;
  account_number: string;
  percentage_charge: number;
  settlement_bank: string;
  currency: string;
  bank: number;
  integration: number;
  domain: string;
  account_name: string;
  product: string;
  managed_by_integration: number;
  subaccount_code: string;
  is_verified: boolean;
  settlement_schedule: string;
  active: boolean;
  migrate: boolean;
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaystackSubaccountResponse {
  status: boolean;
  message: string;
  data: PaystackSubaccountData;
}

if (!process.env.PAYSTACK_SECRET_KEY) {
  throw new Error("PAYSTACK_SECRET_KEY is not set");
}

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
}

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export async function createPaystackCustomer(formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Not authenticated");
  }

  // Check if user already has a connect account
  const existingPaystackAccount = await convex.query(
    api.users.getUsersPaystackAccountCode,
    {
      userId,
    },
  );

  if (existingPaystackAccount) {
    return { account: existingPaystackAccount };
  }

  // Create new paystack account
  const business_name = formData.get("business_name") as string;
  const bank_code = formData.get("bank_code") as string;
  const account_number = formData.get("account_number") as string;

  const payload = {
    business_name,
    bank_code,
    account_number,
    percentage_charge: 10,
  };

  try {
    const response = await fetch("https://api.paystack.co/subaccount", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const res = (await response.json()) as PaystackSubaccountResponse;

    if (!response.ok) {
      throw new Error(res?.message || "Paystack API error");
    }

    // Update user with paystack account code
    await convex.mutation(api.users.updateOrCreateUserPaystackAccountCode, {
      userId,
      paySubAccountCode: res.data.subaccount_code,
    });

    return { account: res.data.subaccount_code };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Paystack error:", error);
    return { success: false, error: error.message || "Unknown error" };
  }
}
