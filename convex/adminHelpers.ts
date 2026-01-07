import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { TICKET_STATUS } from "./constants";

// Internal helper for getting event with purchases (for admin actions)
export const getEventWithPurchases = internalQuery({
	args: { eventId: v.id("events") },
	handler: async (ctx, { eventId }) => {
		const event = await ctx.db.get(eventId);
		if (!event) return null;

		const purchases = await ctx.db
			.query("purchases")
			.withIndex("by_event", (q) => q.eq("eventId", eventId))
			.filter((q) =>
				q.or(
					q.eq(q.field("status"), TICKET_STATUS.VALID),
					q.eq(q.field("status"), TICKET_STATUS.USED),
				),
			)
			.collect();

		return { event, purchases };
	},
});

// Combined helper mutation for handling event cancellation with refunds
export const processEventCancellation = internalMutation({
	args: {
		eventId: v.id("events"),
		refundedPurchaseIds: v.array(v.id("purchases"))
	},
	handler: async (ctx, { eventId, refundedPurchaseIds }) => {
		// Mark all refunded purchases
		for (const purchaseId of refundedPurchaseIds) {
			await ctx.db.patch(purchaseId, { status: TICKET_STATUS.REFUNDED });
		}

		// Mark event as cancelled
		await ctx.db.patch(eventId, {
			is_cancelled: true,
			active: false,
		});

		// Delete all waiting list entries for this event
		const waitingListEntries = await ctx.db
			.query("waitingList")
			.withIndex("by_event_status", (q) => q.eq("eventId", eventId))
			.collect();

		for (const entry of waitingListEntries) {
			await ctx.db.delete(entry._id);
		}
	},
});
