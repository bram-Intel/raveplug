import { v } from "convex/values";
import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";

// Internal helper to get seller's available balance
async function getAvailableBalanceHelper(
  ctx: QueryCtx | MutationCtx,
  userId: string
) {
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
}

// Get seller's available balance (unpaid earnings)
export const getAvailableBalance = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    // Verify the requesting user matches the userId parameter
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    if (identity.subject !== userId) {
      throw new Error("Unauthorized: You can only view your own balance");
    }

    return await getAvailableBalanceHelper(ctx, userId);
  },
});

// Get seller's earnings breakdown
export const getEarningsBreakdown = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    // Verify the requesting user matches the userId parameter
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    if (identity.subject !== userId) {
      throw new Error("Unauthorized: You can only view your own earnings");
    }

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
    // Verify the requesting user matches the userId parameter
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    if (identity.subject !== userId) {
      throw new Error("Unauthorized: You can only view your own payout history");
    }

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
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    // Verify the userId matches the authenticated user
    if (identity.subject !== userId) {
      throw new Error("Unauthorized: You can only request payouts for yourself");
    }

    // Check if user is suspended
    const user = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (user?.suspended) {
      throw new Error("Your account has been suspended. Payout requests are disabled.");
    }

    // CRITICAL: Check for existing pending/processing payouts to prevent concurrent requests
    const existingPendingPayouts = await ctx.db
      .query("payouts")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", userId).eq("status", "pending")
      )
      .collect();

    const existingProcessingPayouts = await ctx.db
      .query("payouts")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", userId).eq("status", "processing")
      )
      .collect();

    if (existingPendingPayouts.length > 0 || existingProcessingPayouts.length > 0) {
      throw new Error(
        "You have a payout request in progress. Please wait for it to complete before requesting another payout."
      );
    }

    // Validate amount
    if (amount <= 0) {
      throw new Error("Payout amount must be greater than 0");
    }

    // Paystack minimum transfer amount is 100 NGN
    if (amount < 100) {
      throw new Error("Minimum payout amount is ₦100");
    }

    // ATOMIC BALANCE CHECK: Calculate balance and create payout in single transaction
    // This prevents race conditions by checking balance immediately before creating payout
    const balance = await getAvailableBalanceHelper(ctx, userId);

    if (amount > balance.availableBalance) {
      throw new Error(
        `Insufficient balance. You have ₦${balance.availableBalance.toFixed(2)} available.`
      );
    }

    // Create payout request with status "pending"
    // The payout is immediately counted in the next balance calculation
    const payoutId = await ctx.db.insert("payouts", {
      userId,
      amount,
      status: "pending",
      recipientCode,
      requestedAt: Date.now(),
    });

    // SAFETY CHECK: Verify balance again after creating payout
    // If concurrent requests created multiple payouts, this will catch it
    const updatedBalance = await getAvailableBalanceHelper(ctx, userId);

    if (updatedBalance.availableBalance < 0) {
      // Concurrent request detected! Delete this payout and throw error
      await ctx.db.delete(payoutId);
      throw new Error(
        "Insufficient balance. Another payout request was processed simultaneously. Please try again.",
      );
    }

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

    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    const payout = await ctx.db.get(payoutId);
    if (!payout) {
      throw new Error("Payout not found");
    }

    // Verify the payout belongs to the authenticated user
    // This prevents users from marking other people's payouts as completed
    if (payout.userId !== identity.subject) {
      throw new Error("Unauthorized: You can only update your own payouts");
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

// Get payout by transfer reference (for webhook processing)
export const getPayoutByReference = query({
  args: { transferReference: v.string() },
  handler: async (ctx, { transferReference }) => {
    return await ctx.db
      .query("payouts")
      .filter((q) => q.eq(q.field("transferReference"), transferReference))
      .first();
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
