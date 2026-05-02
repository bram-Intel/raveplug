import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getUsersPaystackAccountCode = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .filter((q) => q.neq(q.field("paySubAccountCode"), undefined))
      .first();
    return user?.paySubAccountCode;
  },
});

export const getUserEmail = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("userId"), userId))
      .filter((q) => q.neq(q.field("email"), undefined))
      .first();

    return user?.email;
  },
});

export const updateOrCreateUserPaystackAccountCode = mutation({
  args: { userId: v.string(), paySubAccountCode: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", args.userId))
      .first();

    if (!user) {
      const newId = await ctx.db.insert("users", {
        userId: args.userId,
        name: "",
        email: "",
        paySubAccountCode: args.paySubAccountCode,
      });
      return newId;
    }

    await ctx.db.patch(user._id, { paySubAccountCode: args.paySubAccountCode });
    return user._id;
  },
});

export const updateUser = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    email: v.string(),
    emailVerified: v.optional(v.boolean()),
  },
  handler: async (ctx, { userId, name, email, emailVerified }) => {
    // Check if user exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (existingUser) {
      // Update existing user
      await ctx.db.patch(existingUser._id, {
        name,
        email,
        emailVerified,
      });
      return existingUser._id;
    }

    // Create new user
    const newUserId = await ctx.db.insert("users", {
      userId,
      name,
      email,
      emailVerified,
      paySubAccountCode: undefined,
    });

    return newUserId;
  },
});

export const getUserById = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    return user;
  },
});

// Admin email whitelist
const ADMIN_EMAILS = [
  "elameendaiyabu@gmail.com",
  "raveplugcoo@gmail.com",
  "abrahamsmoothy41@gmail.com",
  "raveplugng@gmail.com",
  "idumakelechi@gmail.com",
];

// Helper to verify admin access
function requireAdmin(identity: any) {
  if (!identity) {
    throw new Error("Authentication required");
  }

  // Clerk identity might have email in different locations
  // Try multiple possible locations for the email
  let email: string | undefined;

  try {
    email =
      identity.email ||
      identity.emailAddress ||
      (identity.primaryEmailAddress &&
        (identity.primaryEmailAddress.emailAddress ||
          identity.primaryEmailAddress.email)) ||
      (Array.isArray(identity.emailAddresses) &&
        identity.emailAddresses.length > 0 &&
        (identity.emailAddresses[0].emailAddress ||
          identity.emailAddresses[0].email));
  } catch (e) {
    // If accessing properties fails, email will remain undefined
  }

  if (!email || typeof email !== "string") {
    throw new Error(
      "Admin access required. Could not find email in identity object.",
    );
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (!ADMIN_EMAILS.includes(normalizedEmail)) {
    throw new Error(
      `Admin access required. Email '${email}' is not authorized.`,
    );
  }
}

// Admin: Get seller leaderboard with stats
export const getSellerLeaderboard = query({
  args: {
    limit: v.number(),
    timeFilter: v.union(
      v.literal("this_month"),
      v.literal("last_month"),
      v.literal("all_time"),
    ),
  },
  handler: async (ctx, { limit, timeFilter }) => {
    try {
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

      // Get all purchases in time range
      const allPurchases = await ctx.db.query("purchases").collect();
      const purchases =
        timeFilter === "all_time"
          ? allPurchases.filter(
              (p) => p.status === "valid" || p.status === "used",
            )
          : allPurchases.filter(
              (p) =>
                (p.status === "valid" || p.status === "used") &&
                p.purchasedAt >= startTime &&
                p.purchasedAt < endTime,
            );

      // Group by seller
      const sellerStats = new Map<
        string,
        { earnings: number; sales: number }
      >();

      purchases.forEach((p) => {
        if (p.sellerId) {
          const current = sellerStats.get(p.sellerId) || {
            earnings: 0,
            sales: 0,
          };
          sellerStats.set(p.sellerId, {
            earnings: current.earnings + (p.sellerEarnings || 0),
            sales: current.sales + 1,
          });
        }
      });

      // Get all sellers (users who have created events)
      const allEvents = await ctx.db.query("events").collect();
      const allSellerIds = new Set(allEvents.map((e) => e.userId));

      // Add sellers with zero sales
      for (const sellerId of allSellerIds) {
        if (!sellerStats.has(sellerId)) {
          sellerStats.set(sellerId, { earnings: 0, sales: 0 });
        }
      }

      // Enrich with seller details
      const leaderboard = await Promise.all(
        Array.from(sellerStats.entries()).map(async ([sellerId, stats]) => {
          const seller = await ctx.db
            .query("users")
            .withIndex("by_user_id", (q) => q.eq("userId", sellerId))
            .first();

          const events = await ctx.db
            .query("events")
            .withIndex("by_seller", (q) => q.eq("userId", sellerId))
            .collect();

          return {
            sellerId,
            sellerName: seller?.name || "Unknown",
            sellerEmail: seller?.email || "",
            suspended: seller?.suspended || false,
            totalEarnings: stats.earnings,
            totalSales: stats.sales,
            activeEvents: events.filter((e) => e.active && !e.is_cancelled)
              .length,
            totalEvents: events.length,
          };
        }),
      );

      // Sort by earnings descending
      leaderboard.sort((a, b) => b.totalEarnings - a.totalEarnings);

      return leaderboard.slice(0, limit);
    } catch (error: any) {
      // Re-throw with more context
      throw new Error(
        `Error in getSellerLeaderboard: ${error.message || String(error)}`,
      );
    }
  },
});

// Admin: Toggle seller suspension status
export const toggleSellerSuspension = mutation({
  args: {
    sellerId: v.string(),
    suspend: v.boolean(),
  },
  handler: async (ctx, { sellerId, suspend }) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const seller = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", sellerId))
      .first();

    if (!seller) {
      throw new Error("Seller not found");
    }

    await ctx.db.patch(seller._id, {
      suspended: suspend,
    });

    // If suspending, deactivate all seller's events
    if (suspend) {
      const events = await ctx.db
        .query("events")
        .withIndex("by_seller", (q) => q.eq("userId", sellerId))
        .collect();

      await Promise.all(
        events.map((event) => ctx.db.patch(event._id, { active: false })),
      );
    }

    return { success: true };
  },
});
