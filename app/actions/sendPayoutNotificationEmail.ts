"use server";

import { auth } from "@clerk/nextjs/server";
import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { Id } from "@/convex/_generated/dataModel";
import { sendPayoutNotification, sendPayoutConfirmation } from "@/lib/email-service";
import { getPaystackTransferRecipient } from "./paystackTransferRecipient";

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
	throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
}

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export async function sendPayoutNotificationEmail(
	payoutId: Id<"payouts">,
	amount: number,
	recipientCode: string,
): Promise<{ success: boolean; error?: string }> {
	try {
		const { userId } = await auth();

		if (!userId) {
			return { success: false, error: "Not authenticated" };
		}

		// Verify the payout belongs to the authenticated user
		const payout = await convex.query(api.payouts.getPayoutById, { payoutId });

		if (!payout) {
			return { success: false, error: "Payout not found" };
		}

		if (payout.userId !== userId) {
			return { success: false, error: "Unauthorized" };
		}

		// Fetch user details
		const user = await convex.query(api.users.getUserById, { userId });

		if (!user) {
			return { success: false, error: "User not found" };
		}

		// Fetch bank details from Paystack
		const bankDetailsResponse = await getPaystackTransferRecipient(recipientCode);

		if (!bankDetailsResponse.success || !bankDetailsResponse.data) {
			console.error("Failed to fetch bank details:", bankDetailsResponse.error);
			return {
				success: false,
				error: "Failed to fetch bank details. Please contact support."
			};
		}

		const bankDetails = bankDetailsResponse.data;

		// Send admin notification email
		const adminEmailResult = await sendPayoutNotification({
			payoutId: payoutId.toString(),
			amount,
			requestedAt: payout.requestedAt,
			sellerName: user.name,
			sellerEmail: user.email,
			sellerId: user.userId,
			accountName: bankDetails.data.details.account_name,
			accountNumber: bankDetails.data.details.account_number,
			bankName: bankDetails.data.details.bank_name,
			recipientCode: bankDetails.data.recipient_code,
		});

		if (!adminEmailResult.success) {
			console.error("Failed to send admin notification email:", "error" in adminEmailResult ? adminEmailResult.error : "Unknown error");
			// Continue execution - don't fail the payout request
		}

		// Send seller confirmation email
		const sellerEmailResult = await sendPayoutConfirmation({
			sellerName: user.name,
			sellerEmail: user.email,
			amount,
			requestedAt: payout.requestedAt,
			accountName: bankDetails.data.details.account_name,
			accountNumber: bankDetails.data.details.account_number,
			bankName: bankDetails.data.details.bank_name,
			payoutId: payoutId.toString(),
		});

		if (!sellerEmailResult.success) {
			console.error("Failed to send seller confirmation email:", "error" in sellerEmailResult ? sellerEmailResult.error : "Unknown error");
			// Continue execution - don't fail the payout request
		}

		// Return success even if emails failed (payout is already created)
		return { success: true };
	} catch (error) {
		console.error("Error sending payout notification emails:", error);
		// Don't fail the payout request on email errors
		return { success: true };
	}
}
