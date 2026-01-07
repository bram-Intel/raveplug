import { action, ActionCtx } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id, Doc } from "./_generated/dataModel";
import { requireAdmin } from "./admin";
import { TICKET_STATUS } from "./constants";

// Helper function to get event with purchases
async function getEventWithPurchasesHelper(ctx: ActionCtx, eventId: Id<"events">) {
	return await ctx.runQuery(internal.adminHelpers.getEventWithPurchases, { eventId });
}

// Admin action to cancel an event and process refunds
export const cancelEvent = action({
	args: { eventId: v.id("events"), reason: v.string() },
	handler: async (ctx, { eventId, reason }): Promise<{
		success: boolean;
		refundCount: number;
		failedRefunds: { purchaseId: Id<"purchases">; error: string }[];
		totalPurchases: number;
	}> => {
		const identity = await ctx.auth.getUserIdentity();
		requireAdmin(identity);

		// Get event and purchases data
		const data = await getEventWithPurchasesHelper(ctx, eventId);
		if (!data) throw new Error("Event not found");

		const { event, purchases } = data;

		const refundResults: { purchaseId: Id<"purchases">; success: boolean }[] = [];
		const failedRefunds: { purchaseId: Id<"purchases">; error: string }[] = [];

		// Process refunds through Paystack
		for (const purchase of purchases) {
			if (!purchase.paymentIntentId) {
				console.warn(
					`Purchase ${purchase._id} has no payment intent ID, skipping refund`,
				);
				failedRefunds.push({
					purchaseId: purchase._id,
					error: "No payment intent ID",
				});
				continue;
			}

			try {
				// Call Paystack refund API
				const response: Response = await fetch("https://api.paystack.co/refund", {
					method: "POST",
					headers: {
						Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						transaction: purchase.paymentIntentId,
						merchant_note: `Event cancelled: ${reason}`,
						customer_note: `Your ticket has been refunded because the event "${event.name}" was cancelled. Reason: ${reason}`,
					}),
				});

				const data: { status: boolean; message?: string } = await response.json();

				if (response.ok && data.status) {
					// Track successful refund
					refundResults.push({ purchaseId: purchase._id, success: true });
				} else {
					failedRefunds.push({
						purchaseId: purchase._id,
						error: data.message || "Paystack refund failed",
					});
					console.error(
						`Failed to refund purchase ${purchase._id}:`,
						data.message,
					);
				}
			} catch (error) {
				failedRefunds.push({
					purchaseId: purchase._id,
					error: error instanceof Error ? error.message : "Unknown error",
				});
				console.error(`Error refunding purchase ${purchase._id}:`, error);
			}
		}

		// CRITICAL: Only mark successfully refunded purchases
		// Failed refunds are NOT marked as refunded to maintain data integrity
		const refundedPurchaseIds = refundResults
			.filter(r => r.success)
			.map(r => r.purchaseId);

		// Only cancel event if at least some refunds succeeded or there were no purchases
		if (refundedPurchaseIds.length > 0 || purchases.length === 0) {
			await ctx.runMutation(internal.adminHelpers.processEventCancellation, {
				eventId,
				refundedPurchaseIds,
			});
		} else {
			// All refunds failed - don't cancel event
			console.error("All refund attempts failed. Event will not be cancelled.");
			return {
				success: false,
				refundCount: 0,
				failedRefunds,
				totalPurchases: purchases.length,
			};
		}

		return {
			success: true,
			refundCount: refundedPurchaseIds.length,
			failedRefunds,
			totalPurchases: purchases.length,
		};
	},
});
