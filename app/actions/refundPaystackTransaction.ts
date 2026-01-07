"use server";

export interface PaystackRefundResponse {
	status: boolean;
	message: string;
	data?: {
		transaction: {
			id: number;
			domain: string;
			reference: string;
			amount: number;
			currency: string;
			status: string;
		};
		integration: number;
		deducted_amount: number;
		channel: string | null;
		merchant_note: string;
		customer_note: string;
		status: string;
		refunded_by: string;
		expected_at: string;
		currency: string;
		domain: string;
		amount: number;
		fully_deducted: boolean;
		id: number;
		createdAt: string;
		updatedAt: string;
	};
}

/**
 * Refund a Paystack transaction
 * @param transactionReference - The Paystack transaction reference (payment intent ID)
 * @param amount - Optional amount to refund (in kobo). If not provided, full amount is refunded
 * @param merchantNote - Optional note visible to merchant
 * @param customerNote - Optional note sent to customer
 */
export async function refundPaystackTransaction(
	transactionReference: string,
	options?: {
		amount?: number;
		merchantNote?: string;
		customerNote?: string;
	},
): Promise<
	| { success: true; data: PaystackRefundResponse["data"] }
	| { success: false; error: string }
> {
	try {
		if (!process.env.PAYSTACK_SECRET_KEY) {
			throw new Error("PAYSTACK_SECRET_KEY is not configured");
		}

		const body: {
			transaction: string;
			amount?: number;
			merchant_note?: string;
			customer_note?: string;
		} = {
			transaction: transactionReference,
		};

		if (options?.amount) {
			body.amount = options.amount;
		}
		if (options?.merchantNote) {
			body.merchant_note = options.merchantNote;
		}
		if (options?.customerNote) {
			body.customer_note = options.customerNote;
		}

		const response = await fetch("https://api.paystack.co/refund", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(body),
		});

		const data = (await response.json()) as PaystackRefundResponse;

		if (!response.ok || !data.status) {
			throw new Error(data.message || "Paystack refund failed");
		}

		return { success: true, data: data.data };
	} catch (error: unknown) {
		console.error("Paystack refund error:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Unknown error",
		};
	}
}
