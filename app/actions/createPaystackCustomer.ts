"use server";

import { auth } from "@clerk/nextjs/server";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

export interface PaystackRecipientData {
	active: boolean;
	createdAt: string;
	currency: string;
	domain: string;
	id: number;
	integration: number;
	name: string;
	recipient_code: string;
	type: string;
	updatedAt: string;
	is_deleted: boolean;
	details: {
		authorization_code: null;
		account_number: string;
		account_name: string;
		bank_code: string;
		bank_name: string;
	};
}

export interface PaystackTransferRecipient {
	status: boolean;
	message: string;
	data: PaystackRecipientData;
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

	const params = {
		type: "nuban",
		name: business_name,
		account_number: account_number,
		bank_code: bank_code,
		currency: "NGN",
	};

	try {
		const response = await fetch("https://api.paystack.co/transferrecipient", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(params),
		});

		const res = (await response.json()) as PaystackTransferRecipient;

		if (!response.ok) {
			throw new Error(res?.message || "Paystack API error");
		}

		// Update user with paystack account code
		await convex.mutation(api.users.updateOrCreateUserPaystackAccountCode, {
			userId,
			paySubAccountCode: res.data.recipient_code,
		});

		return { account: res.data.recipient_code };

		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	} catch (error: any) {
		console.error("Paystack error:", error);
		return { success: false, error: error.message || "Unknown error" };
	}
}
