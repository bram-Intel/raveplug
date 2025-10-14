import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get seller's available balance (unpaid earnings)
export const getAvailableBalance = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    // Get all purchases where this user is the seller
    const purchases = await ctx.db
      .query("purchases")
      .withIndex("by_seller", (q) => q.eq("sellerId", userId))
      .filter((q) =>
        q.or(q.eq(q.field("status"), "valid"), q.eq(q.field("status"), "used")),
      )
      .collect();

    // Calculate total earnings from sales
    const totalEarnings = purchases.reduce((sum, purchase) => {
      return sum + (purchase.sellerEarnings || 0);
    }, 0);

    // Get total amount already paid out (completed payouts)
    const completedPayouts = await ctx.db
      .query("payouts")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", userId).eq("status", "completed"),
      )
      .collect();

    const totalPaidOut = completedPayouts.reduce((sum, payout) => {
      return sum + payout.amount;
    }, 0);

    // Get pending payouts
    const pendingPayouts = await ctx.db
      .query("payouts")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", userId).eq("status", "pending"),
      )
      .collect();

    const pendingAmount = pendingPayouts.reduce((sum, payout) => {
      return sum + payout.amount;
    }, 0);

    // Get processing payouts
    const processingPayouts = await ctx.db
      .query("payouts")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", userId).eq("status", "processing"),
      )
      .collect();

    const processingAmount = processingPayouts.reduce((sum, payout) => {
      return sum + payout.amount;
    }, 0);

    // Available balance = total earnings - total paid out - pending - processing
    const availableBalance =
      totalEarnings - totalPaidOut - pendingAmount - processingAmount;

    return {
      totalEarnings,
      totalPaidOut,
      pendingAmount,
      processingAmount,
      availableBalance: Math.max(0, availableBalance),
    };
  },
});

// Get seller's earnings breakdown
export const getEarningsBreakdown = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const purchases = await ctx.db
      .query("purchases")
      .withIndex("by_seller", (q) => q.eq("sellerId", userId))
      .filter((q) =>
        q.or(q.eq(q.field("status"), "valid"), q.eq(q.field("status"), "used")),
      )
      .collect();

    // Get event details for each purchase
    const earningsWithEvents = await Promise.all(
      purchases.map(async (purchase) => {
        const event = await ctx.db.get(purchase.eventId);
        return {
          purchaseId: purchase._id,
          eventName: event?.name || "Unknown Event",
          amount: purchase.amount || 0,
          sellerEarnings: purchase.sellerEarnings || 0,
          platformFee: purchase.platformFee || 0,
          purchasedAt: purchase.purchasedAt,
          status: purchase.status,
        };
      }),
    );

    return earningsWithEvents;
  },
});

// Get seller's payout history
export const getPayoutHistory = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const payouts = await ctx.db
      .query("payouts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return payouts;
  },
});

// Request a payout
export const requestPayout = mutation({
  args: {
    userId: v.string(),
    amount: v.number(),
    recipientCode: v.string(),
  },
  handler: async (ctx, { userId, amount, recipientCode }) => {
    // Validate amount
    if (amount <= 0) {
      throw new Error("Payout amount must be greater than 0");
    }

    // Check available balance
    const balance = await getAvailableBalance(ctx, { userId });

    if (amount > balance.availableBalance) {
      throw new Error(
        `Insufficient balance. Available: ₦${balance.availableBalance.toFixed(2)}, Requested: ₦${amount.toFixed(2)}`,
      );
    }

    // Paystack minimum transfer amount is 100 NGN
    if (amount < 100) {
      throw new Error("Minimum payout amount is ₦100");
    }

    // Create payout request
    const payoutId = await ctx.db.insert("payouts", {
      userId,
      amount,
      status: "pending",
      recipientCode,
      requestedAt: Date.now(),
    });

    return { payoutId, success: true };
  },
});

// Update payout status (called by server action after Paystack transfer)
export const updatePayoutStatus = mutation({
  args: {
    payoutId: v.id("payouts"),
    status: v.union(
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed"),
    ),
    transferCode: v.optional(v.string()),
    transferReference: v.optional(v.string()),
    failureReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { payoutId, status, ...updates } = args;

    const payout = await ctx.db.get(payoutId);
    if (!payout) {
      throw new Error("Payout not found");
    }

    const updateData: {
      status: "processing" | "completed" | "failed";
      transferCode?: string;
      transferReference?: string;
      failureReason?: string;
      completedAt?: number;
    } = {
      status,
      ...updates,
    };

    // If completed, set completedAt timestamp
    if (status === "completed") {
      updateData.completedAt = Date.now();
    }

    await ctx.db.patch(payoutId, updateData);

    return { success: true };
  },
});

// Get a single payout by ID
export const getPayoutById = query({
  args: { payoutId: v.id("payouts") },
  handler: async (ctx, { payoutId }) => {
    return await ctx.db.get(payoutId);
  },
});

// Cancel a pending payout
export const cancelPayout = mutation({
  args: { payoutId: v.id("payouts"), userId: v.string() },
  handler: async (ctx, { payoutId, userId }) => {
    const payout = await ctx.db.get(payoutId);

    if (!payout) {
      throw new Error("Payout not found");
    }

    if (payout.userId !== userId) {
      throw new Error("Unauthorized to cancel this payout");
    }

    if (payout.status !== "pending") {
      throw new Error(
        "Can only cancel pending payouts. This payout is already being processed or completed.",
      );
    }

    await ctx.db.patch(payoutId, {
      status: "failed",
      failureReason: "Cancelled by user",
      completedAt: Date.now(),
    });

    return { success: true };
  },
});
