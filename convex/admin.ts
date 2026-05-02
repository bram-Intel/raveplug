import { query } from "./_generated/server";
import { v } from "convex/values";

// Admin email whitelist for server-side validation
const ADMIN_EMAILS = [
	"elameendaiyabu@gmail.com",
	"raveplugcoo@gmail.com",
  "abrahamsmoothy41@gmail.com",
	"raveplugng@gmail.com",
	"idumakelechi@gmail.com",
];

// Helper to verify admin access (exported for use in other files)
export function requireAdmin(identity: any) {
	if (!identity) {
		throw new Error("Authentication required");
	}

	// Clerk identity might have email in different locations
	const email =
		identity.email ||
		identity.emailAddress ||
		identity.primaryEmailAddress?.emailAddress;
	if (!email || !ADMIN_EMAILS.includes(email.toLowerCase())) {
		throw new Error(`Admin access required. Email: ${email || "not found"}`);
	}
}

// Get platform earnings and stats with time filters
export const getPlatformStats = query({
	args: {
		timeFilter: v.union(
			v.literal("this_month"),
			v.literal("last_month"),
			v.literal("all_time"),
		),
	},
	handler: async (ctx, { timeFilter }) => {
		const identity = await ctx.auth.getUserIdentity();
		requireAdmin(identity);

		const now = Date.now();
		let startTime = 0;
		let endTime = now;

		// Calculate time range
		if (timeFilter === "this_month") {
			const date = new Date();
			startTime = new Date(date.getFullYear(), date.getMonth(), 1).getTime();
		} else if (timeFilter === "last_month") {
			const date = new Date();
			const lastMonth = new Date(date.getFullYear(), date.getMonth() - 1, 1);
			startTime = lastMonth.getTime();
			endTime = new Date(date.getFullYear(), date.getMonth(), 1).getTime();
		}

		// Get purchases in time range
		const allPurchases = await ctx.db.query("purchases").collect();
		const purchases = allPurchases.filter((p) => {
			if (timeFilter === "all_time") return true;
			return p.purchasedAt >= startTime && p.purchasedAt < endTime;
		});

		// Calculate earnings
		const validPurchases = purchases.filter(
			(p) => p.status === "valid" || p.status === "used",
		);
		const totalRevenue = validPurchases.reduce(
			(sum, p) => sum + (p.amount || 0),
			0,
		);
		const platformFees = validPurchases.reduce(
			(sum, p) => sum + (p.platformFee || 0),
			0,
		);
		const sellerEarnings = validPurchases.reduce(
			(sum, p) => sum + (p.sellerEarnings || 0),
			0,
		);

		// Get overall metrics
		const allEvents = await ctx.db.query("events").collect();
		const allUsers = await ctx.db.query("users").collect();
		const allPayouts = await ctx.db.query("payouts").collect();

		const activeEvents = allEvents.filter(
			(e) => e.active && !e.is_cancelled,
		).length;
		const totalSellers = allUsers.filter((u) => u.paySubAccountCode).length;
		const suspendedSellers = allUsers.filter((u) => u.suspended).length;
		const refundedPurchases = purchases.filter((p) => p.status === "refunded");

		return {
			// Earnings data
			totalRevenue,
			platformFees,
			sellerEarnings,
			transactionCount: validPurchases.length,
			averageTicketPrice:
				validPurchases.length > 0 ? totalRevenue / validPurchases.length : 0,

			// Platform metrics
			totalEvents: allEvents.length,
			activeEvents,
			cancelledEvents: allEvents.filter((e) => e.is_cancelled).length,
			featuredEvents: allEvents.filter((e) => e.featured).length,

			totalUsers: allUsers.length,
			totalSellers,
			suspendedSellers,

			totalTicketsSold: validPurchases.length,
			totalRefunds: refundedPurchases.length,

			pendingPayouts: allPayouts.filter((p) => p.status === "pending").length,
			completedPayouts: allPayouts.filter((p) => p.status === "completed")
				.length,
		};
	},
});
