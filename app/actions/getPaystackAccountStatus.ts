"use server";

export interface PaystackSubaccountInfo {
  integration: number;
  bank: number;
  managed_by_integration: number;
  domain: string;
  subaccount_code: string;
  business_name: string;
  description: string | null;
  primary_contact_name: string | null;
  primary_contact_email: string | null;
  primary_contact_phone: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata: any;
  percentage_charge: number;
  is_verified: boolean;
  settlement_bank: string;
  account_number: string;
  settlement_schedule: string;
  active: boolean;
  migrate: boolean;
  currency: string;
  account_name: string;
  product: string;
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaystackSubaccountResponse {
  status: boolean;
  message: string;
  data: PaystackSubaccountInfo;
}

export async function getPaystackAccountInfo(
  subaccountCode: string
): Promise<
  | { success: true; data: PaystackSubaccountResponse['data'] }
  | { success: false; error: string }
> {
  try {
    const res = await fetch(
      `https://api.paystack.co/subaccount/${subaccountCode}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
        cache: 'no-store', // Important to prevent caching
      }
    );

    const json = (await res.json()) as PaystackSubaccountResponse;

    if (!res.ok || !json.status) {
      throw new Error(json.message || 'Failed to fetch subaccount info');
    }

    return { success: true, data: json.data };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error('Paystack GET error:', err.message);
    return { success: false, error: err.message || 'Unknown error' };
  }
}
