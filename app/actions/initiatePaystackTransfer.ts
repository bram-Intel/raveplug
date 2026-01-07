"use server";

import { auth } from "@clerk/nextjs/server";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { Id } from "@/convex/_generated/dataModel";

export interface PaystackTransferResponse {
	status: boolean;
	message: string;
	data: {
		integration: number;
		domain: string;
		amount: number;
		currency: string;
		source: string;
		reason: string;
		recipient: number;
		status: string;
		transfer_code: string;
		id: number;
		createdAt: string;
		updatedAt: string;
	};
}

if (!process.env.PAYSTACK_SECRET_KEY) {
	throw new Error("PAYSTACK_SECRET_KEY is not set");
}

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
	throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
}

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export async function initiatePaystackTransfer(
	payoutId: Id<"payouts">,
	amount: number,
	recipientCode: string,
	reason: string = "Payout",
) {
	const { userId } = await auth();

	if (!userId) {
		throw new Error("Not authenticated");
	}

	// Verify the payout belongs to the authenticated user
	const payout = await convex.query(api.payouts.getPayoutById, { payoutId });

	if (!payout) {
		return { success: false, error: "Payout not found" };
	}

	if (payout.userId !== userId) {
		return { success: false, error: "Unauthorized" };
	}

	if (payout.status !== "pending") {
		return {
			success: false,
			error: "Payout is not in pending status",
		};
	}

	// Update payout status to processing
	await convex.mutation(api.payouts.updatePayoutStatus, {
		payoutId,
		status: "processing",
	});

	try {
		// Paystack expects amount in kobo (multiply by 100)
		const amountInKobo = Math.round(amount * 100);

		const payload = {
			source: "balance",
			amount: amountInKobo,
			recipient: recipientCode,
			reason: reason,
		};

		const response = await fetch("https://api.paystack.co/transfer", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(payload),
		});

		const res = (await response.json()) as PaystackTransferResponse;

		if (!response.ok || !res.status) {
			// Update payout status to failed
			await convex.mutation(api.payouts.updatePayoutStatus, {
				payoutId,
				status: "failed",
				failureReason: res?.message || "Paystack transfer failed",
			});

			return {
				success: false,
				error: res?.message || "Paystack transfer failed",
			};
		}

		// FIXED: Mark as processing, not completed
		// Paystack transfers are asynchronous and take 10-60 minutes
		// Status will be updated to "completed" when transfer.success webhook is received
		await convex.mutation(api.payouts.updatePayoutStatus, {
			payoutId,
			status: "processing",
			transferCode: res.data.transfer_code,
			transferReference: res.data.id.toString(),
		});

		return {
			success: true,
			transferCode: res.data.transfer_code,
			message: "Payout initiated successfully. Transfer is processing and may take 10-60 minutes.",
		};

		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	} catch (error: any) {
		console.error("Paystack transfer error:", error);

		// Update payout status to failed
		await convex.mutation(api.payouts.updatePayoutStatus, {
			payoutId,
			status: "failed",
			failureReason: error.message || "Unknown error occurred",
		});

		return {
			success: false,
			error: error.message || "Failed to initiate transfer",
		};
	}
}
