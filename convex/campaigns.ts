import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./admin";

export const getRecipientEmails = query({
  args: {
    targetType: v.union(v.literal("all_users"), v.literal("event_buyers")),
    eventId: v.optional(v.id("events")),
    ticketId: v.optional(v.id("tickets")),
  },
  handler: async (ctx, { targetType, eventId, ticketId }) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    if (targetType === "all_users") {
      const users = await ctx.db.query("users").collect();
      return users
        .filter((u) => u.email)
        .map((u) => u.email);
    }

    // event_buyers
    if (!eventId) return [];

    let purchases = await ctx.db
      .query("purchases")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .collect();

    // Filter to valid/used purchases
    purchases = purchases.filter(
      (p) => p.status === "valid" || p.status === "used",
    );

    // Optionally filter by ticket type
    if (ticketId) {
      purchases = purchases.filter((p) => p.ticketId === ticketId);
    }

    // Deduplicate by userId
    const uniqueUserIds = [...new Set(purchases.map((p) => p.userId))];

    // Resolve emails
    const emails: string[] = [];
    for (const userId of uniqueUserIds) {
      const user = await ctx.db
        .query("users")
        .withIndex("by_user_id", (q) => q.eq("userId", userId))
        .first();
      if (user?.email) {
        emails.push(user.email);
      }
    }

    return emails;
  },
});

export const getEventsForSelect = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const events = await ctx.db.query("events").collect();
    return events.map((e) => ({ _id: e._id, name: e.name }));
  },
});

export const getTicketsForEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const tickets = await ctx.db
      .query("tickets")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .collect();

    return tickets.map((t) => ({
      _id: t._id,
      name: t.name,
      type: t.type,
      price: t.price,
    }));
  },
});

export const createCampaign = mutation({
  args: {
    subject: v.string(),
    htmlContent: v.string(),
    recipientCount: v.number(),
    targetType: v.union(v.literal("all_users"), v.literal("event_buyers")),
    targetEventId: v.optional(v.id("events")),
    targetTicketId: v.optional(v.id("tickets")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const userId =
      identity!.subject ||
      identity!.email ||
      identity!.tokenIdentifier;

    return await ctx.db.insert("campaigns", {
      ...args,
      status: "sending",
      adminUserId: userId as string,
    });
  },
});

export const updateCampaignStatus = mutation({
  args: {
    campaignId: v.id("campaigns"),
    status: v.union(
      v.literal("draft"),
      v.literal("sending"),
      v.literal("sent"),
      v.literal("failed"),
    ),
    sentAt: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, { campaignId, status, sentAt, errorMessage }) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const update: Record<string, unknown> = { status };
    if (sentAt !== undefined) update.sentAt = sentAt;
    if (errorMessage !== undefined) update.errorMessage = errorMessage;

    await ctx.db.patch(campaignId, update);
  },
});

export const getCampaigns = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const campaigns = await ctx.db
      .query("campaigns")
      .order("desc")
      .collect();

    // Enrich with event names
    const enriched = await Promise.all(
      campaigns.map(async (c) => {
        let eventName: string | undefined;
        if (c.targetEventId) {
          const event = await ctx.db.get(c.targetEventId);
          eventName = event?.name;
        }
        return { ...c, eventName };
      }),
    );

    return enriched;
  },
});
