"use server";

export interface PaystackRecipientInfo {
	domain: string;
	type: string;
	currency: string;
	name: string;
	details: {
		account_number: string;
		account_name: string;
		bank_code: string;
		bank_name: string;
	};
	recipient_code: string;
	active: boolean;
	id: number;
	createdAt: string;
	updatedAt: string;
}

export interface PaystackRecipientResponse {
	status: boolean;
	message: string;
	data: PaystackRecipientInfo;
}

export async function getPaystackAccountInfo(
	subaccountCode: string,
): Promise<
	| { success: true; data: PaystackRecipientResponse["data"] }
	| { success: false; error: string }
> {
	try {
		const res = await fetch(
			`https://api.paystack.co/transferrecipient/${subaccountCode}`,
			{
				method: "GET",
				headers: {
					Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
				},
				cache: "no-store", // Important to prevent caching
			},
		);

		const json = (await res.json()) as PaystackRecipientResponse;

		if (!res.ok || !json.status) {
			throw new Error(json.message || "Failed to fetch subaccount info");
		}

		return { success: true, data: json.data };
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	} catch (err: any) {
		console.error("Paystack GET error:", err.message);
		return { success: false, error: err.message || "Unknown error" };
	}
}
