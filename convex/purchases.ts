import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getUserTicketForEvent = query({
  args: {
    eventId: v.id("events"),
    userId: v.string(),
  },
  handler: async (ctx, { eventId, userId }) => {
    const ticket = await ctx.db
      .query("purchases")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId),
      )
      .first();

    return ticket;
  },
});

export const getTicket = query({
  args: { purchaseId: v.id("purchases") },
  handler: async (ctx, { purchaseId }) => {
    const ticket = await ctx.db.get(purchaseId);
    if (!ticket) return null;

    return ticket;
  },
});

export const getTicketWithDetails = query({
  args: { purchaseId: v.id("purchases") },
  handler: async (ctx, { purchaseId }) => {
    const ticket = await ctx.db.get(purchaseId);
    if (!ticket) return null;

    const event = await ctx.db.get(ticket.eventId);

    return {
      ...ticket,
      event,
    };
  },
});

export const getValidTicketsForEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    return await ctx.db
      .query("purchases")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .filter((q) =>
        q.or(q.eq(q.field("status"), "valid"), q.eq(q.field("status"), "used")),
      )
      .collect();
  },
});

export const updateTicketStatus = mutation({
  args: {
    ticketId: v.id("purchases"),
    status: v.union(
      v.literal("valid"),
      v.literal("used"),
      v.literal("refunded"),
      v.literal("cancelled"),
    ),
  },
  handler: async (ctx, { ticketId, status }) => {
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    const purchase = await ctx.db.get(ticketId);
    if (!purchase) {
      throw new Error("Purchase not found");
    }

    // Get the event to check ownership
    const event = await ctx.db.get(purchase.eventId);
    if (!event) {
      throw new Error("Event not found");
    }

    // Allow if user is event owner (for scanning) or ticket owner
    const isEventOwner = event.userId === identity.subject;
    const isTicketOwner = purchase.userId === identity.subject;

    if (!isEventOwner && !isTicketOwner) {
      throw new Error(
        "Unauthorized: You can only update tickets for your own events or your own purchases",
      );
    }

    await ctx.db.patch(ticketId, { status });
  },
});

// Admin email whitelist
const ADMIN_EMAILS = [
  "elameendaiyabu@gmail.com",
  "abrahamsmoothy41@gmail.com",
  "raveplugng@gmail.com",
  "raveplugcoo@gmail.com",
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

// Admin: Get all purchases with pagination and filters
export const getAllPurchases = query({
  args: {
    limit: v.number(),
    offset: v.number(),
    timeFilter: v.optional(
      v.union(
        v.literal("this_month"),
        v.literal("last_month"),
        v.literal("all_time"),
      ),
    ),
    statusFilter: v.optional(v.string()),
  },
  handler: async (ctx, { limit, offset, timeFilter, statusFilter }) => {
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

      // Get all purchases
      let purchases = await ctx.db.query("purchases").collect();

      // Apply time filter
      if (timeFilter && timeFilter !== "all_time") {
        purchases = purchases.filter(
          (p) => p.purchasedAt >= startTime && p.purchasedAt < endTime,
        );
      }

      // Apply status filter
      if (statusFilter && statusFilter !== "all") {
        purchases = purchases.filter((p) => p.status === statusFilter);
      }

      // Sort by date descending
      purchases.sort((a, b) => b.purchasedAt - a.purchasedAt);

      // Calculate pagination
      const total = purchases.length;
      const paginatedPurchases = purchases.slice(offset, offset + limit);

      // Enrich with event and user details
      const enriched = await Promise.all(
        paginatedPurchases.map(async (purchase) => {
          const event = await ctx.db.get(purchase.eventId);
          const buyer = await ctx.db
            .query("users")
            .withIndex("by_user_id", (q) => q.eq("userId", purchase.userId))
            .first();
          const sellerId = purchase.sellerId;
          const seller = sellerId
            ? await ctx.db
                .query("users")
                .withIndex("by_user_id", (q) => q.eq("userId", sellerId))
                .first()
            : null;

          return {
            ...purchase,
            eventName: event?.name,
            eventDate: event?.eventDate,
            buyerEmail: buyer?.email,
            buyerName: buyer?.name,
            sellerEmail: seller?.email,
            sellerName: seller?.name,
          };
        }),
      );

      return {
        transactions: enriched,
        total,
        hasMore: offset + limit < total,
      };
    } catch (error: any) {
      // Re-throw with more context
      throw new Error(
        `Error in getAllPurchases: ${error.message || String(error)}`,
      );
    }
  },
});

export const getByPaymentIntent = query({
  args: { paymentIntentId: v.string() },
  handler: async (ctx, { paymentIntentId }) => {
    const purchase = await ctx.db
      .query("purchases")
      .withIndex("by_payment_intent", (q) =>
        q.eq("paymentIntentId", paymentIntentId),
      )
      .first();

    return purchase;
  },
});

// Mark email as successfully sent
export const markEmailSent = mutation({
  args: { purchaseId: v.id("purchases") },
  handler: async (ctx, { purchaseId }) => {
    await ctx.db.patch(purchaseId, {
      emailSent: true,
    });
  },
});
