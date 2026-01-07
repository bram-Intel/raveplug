import { query, mutation, MutationCtx, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// Helper function to sync event totalTickets from ticket quantities
async function syncEventTotalTickets(
  ctx: MutationCtx,
  eventId: Id<"events">,
) {
  const tickets = await ctx.db
    .query("tickets")
    .withIndex("by_event", (q) => q.eq("eventId", eventId))
    .collect();

  const totalTickets = tickets.reduce((sum, ticket) => sum + (ticket.totalQuantity || 0), 0);

  await ctx.db.patch(eventId, { totalTickets });

  return totalTickets;
}

// Get all tickets for an event (public view)
export const getEventTickets = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tickets")
      .filter((q) => q.eq(q.field("eventId"), args.eventId))
      .collect();
  },
});

// Get tickets by type for an event
export const getEventTicketsByType = query({
  args: {
    eventId: v.id("events"),
    type: v.union(
      v.literal("standard"),
      v.literal("vip"),
      v.literal("premium"),
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tickets")
      .filter((q) =>
        q.and(
          q.eq(q.field("eventId"), args.eventId),
          q.eq(q.field("type"), args.type),
        ),
      )
      .collect();
  },
});

// Get available tickets for an event
export const getAvailableTickets = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const tickets = await ctx.db
      .query("tickets")
      .filter((q) => q.eq(q.field("eventId"), args.eventId))
      .collect();

    return tickets.filter((ticket) => {
      const available =
        (ticket.totalQuantity || 0) - (ticket.soldQuantity || 0);
      return available > 0 && ticket.available !== false;
    });
  },
});

// Get tickets by user
export const getUserTickets = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tickets")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();
  },
});

// Get ticket statistics for an event
export const getTicketStats = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const tickets = await ctx.db
      .query("tickets")
      .filter((q) => q.eq(q.field("eventId"), args.eventId))
      .collect();

    const stats = {
      total: 0,
      sold: 0,
      available: 0,
      revenue: 0,
      byType: {
        standard: { total: 0, sold: 0, available: 0, revenue: 0 },
        vip: { total: 0, sold: 0, available: 0, revenue: 0 },
        premium: { total: 0, sold: 0, available: 0, revenue: 0 },
      },
    };

    tickets.forEach((ticket) => {
      const total = ticket.totalQuantity || 0;
      const sold = ticket.soldQuantity || 0;
      const available = total - sold;
      const revenue = sold * (ticket.price || 0);

      stats.total += total;
      stats.sold += sold;
      stats.available += available;
      stats.revenue += revenue;

      if (ticket.type) {
        stats.byType[ticket.type].total += total;
        stats.byType[ticket.type].sold += sold;
        stats.byType[ticket.type].available += available;
        stats.byType[ticket.type].revenue += revenue;
      }
    });

    return stats;
  },
});

// Create a new ticket type
export const createTicket = mutation({
  args: {
    eventId: v.id("events"),
    userId: v.string(),
    name: v.optional(v.string()),
    price: v.number(),
    totalQuantity: v.number(),
    type: v.union(
      v.literal("standard"),
      v.literal("vip"),
      v.literal("premium"),
    ),
  },
  handler: async (ctx, args) => {
    // Verify the event exists
    const event = await ctx.db.get(args.eventId);
    if (!event) {
      throw new Error("Event not found");
    }

    // Check if user owns the event
    if (event.userId !== args.userId) {
      throw new Error("You can only create tickets for your own events");
    }
    await ctx.db.patch(event._id, { active: true });

    const ticketId = await ctx.db.insert("tickets", {
      eventId: args.eventId,
      userId: args.userId,
      name: args.name,
      price: args.price,
      totalQuantity: args.totalQuantity,
      soldQuantity: 0,
      type: args.type,
      available: true,
    });

    // Sync event totalTickets
    await syncEventTotalTickets(ctx, args.eventId);

    return ticketId;
  },
});

// Update ticket information
export const updateTicket = mutation({
  args: {
    ticketId: v.id("tickets"),
    userId: v.string(),
    name: v.optional(v.string()),
    price: v.optional(v.number()),
    totalQuantity: v.optional(v.number()),
    available: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      throw new Error("Ticket not found");
    }

    // Verify ownership
    if (ticket.userId !== args.userId) {
      throw new Error("You can only update your own tickets");
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updates: any = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.price !== undefined) updates.price = args.price;
    if (args.available !== undefined) updates.available = args.available;

    if (args.totalQuantity !== undefined) {
      // Ensure we don't set total quantity below sold quantity
      if (args.totalQuantity < (ticket.soldQuantity || 0)) {
        throw new Error("Cannot set total quantity below sold quantity");
      }
      updates.totalQuantity = args.totalQuantity;
    }

    // CRITICAL: If price changes, invalidate all active offers for this event
    // This prevents users from being charged the wrong amount
    if (args.price !== undefined && args.price !== ticket.price) {
      console.log(`Price changed for ticket ${args.ticketId}, invalidating active offers`);

      const activeOffers = await ctx.db
        .query("waitingList")
        .withIndex("by_event_status", (q) =>
          q.eq("eventId", ticket.eventId).eq("status", "offered")
        )
        .collect();

      // Mark all active offers as expired
      for (const offer of activeOffers) {
        await ctx.db.patch(offer._id, {
          status: "expired",
        });
      }

      console.log(`Invalidated ${activeOffers.length} active offers due to price change`);
    }

    await ctx.db.patch(args.ticketId, updates);

    // Sync event totalTickets if quantity changed
    if (args.totalQuantity !== undefined) {
      await syncEventTotalTickets(ctx, ticket.eventId);
    }

    return args.ticketId;
  },
});

// Delete a ticket type
export const deleteTicket = mutation({
  args: {
    ticketId: v.id("tickets"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      throw new Error("Ticket not found");
    }

    // Verify ownership
    if (ticket.userId !== args.userId) {
      throw new Error("You can only delete your own tickets");
    }

    // CRITICAL: Check if any tickets have been sold (dual verification)
    const soldQuantity = ticket.soldQuantity || 0;
    if (soldQuantity > 0) {
      throw new Error(
        `Cannot delete ticket type with ${soldQuantity} tickets already sold. Please make tickets unavailable instead.`
      );
    }

    // Additional safety check: Verify no active purchases exist
    const existingPurchases = await ctx.db
      .query("purchases")
      .filter((q) =>
        q.and(
          q.eq(q.field("ticketId"), args.ticketId),
          q.or(
            q.eq(q.field("status"), "valid"),
            q.eq(q.field("status"), "used")
          )
        )
      )
      .collect();

    if (existingPurchases.length > 0) {
      throw new Error(
        `Cannot delete ticket type with ${existingPurchases.length} active purchases. Data integrity check failed.`
      );
    }

    const eventId = ticket.eventId;
    await ctx.db.delete(args.ticketId);

    // Sync event totalTickets after deletion
    await syncEventTotalTickets(ctx, eventId);

    return args.ticketId;
  },
});

// Purchase tickets
export const purchaseTickets = mutation({
  args: {
    ticketId: v.id("tickets"),
    userId: v.string(),
    quantity: v.number(),
    paymentIntentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      throw new Error("Ticket not found");
    }

    if (ticket.available === false) {
      throw new Error("This ticket type is not available for purchase");
    }

    const availableQuantity =
      (ticket.totalQuantity || 0) - (ticket.soldQuantity || 0);
    if (args.quantity > availableQuantity) {
      throw new Error(`Only ${availableQuantity} tickets available`);
    }

    if (args.quantity <= 0) {
      throw new Error("Quantity must be greater than 0");
    }

    // Update ticket sold quantity
    await ctx.db.patch(args.ticketId, {
      soldQuantity: (ticket.soldQuantity || 0) + args.quantity,
    });

    // Create purchase record
    const purchaseId = await ctx.db.insert("purchases", {
      eventId: ticket.eventId,
      userId: args.userId,
      purchasedAt: Date.now(),
      ticketId: args.ticketId,
      status: "valid",
      amount: (ticket.price || 0) * args.quantity,
      paymentIntentId: args.paymentIntentId,
    });

    return purchaseId;
  },
});

// Bulk operations
export const bulkCreateTickets = mutation({
  args: {
    eventId: v.id("events"),
    userId: v.string(),
    tickets: v.array(
      v.object({
        name: v.optional(v.string()),
        price: v.number(),
        totalQuantity: v.number(),
        type: v.union(
          v.literal("standard"),
          v.literal("vip"),
          v.literal("premium"),
        ),
      }),
    ),
  },
  handler: async (ctx, args) => {
    // Verify the event exists and user owns it
    const event = await ctx.db.get(args.eventId);
    if (!event) {
      throw new Error("Event not found");
    }

    if (event.userId !== args.userId) {
      throw new Error("You can only create tickets for your own events");
    }

    const ticketIds = [];
    for (const ticketData of args.tickets) {
      const ticketId = await ctx.db.insert("tickets", {
        eventId: args.eventId,
        userId: args.userId,
        name: ticketData.name,
        price: ticketData.price,
        totalQuantity: ticketData.totalQuantity,
        soldQuantity: 0,
        type: ticketData.type,
        available: true,
      });
      ticketIds.push(ticketId);
    }

    return ticketIds;
  },
});

export const bulkDeleteTickets = mutation({
  args: {
    eventId: v.id("events"),
    userId: v.string(),
    type: v.optional(
      v.union(v.literal("standard"), v.literal("vip"), v.literal("premium")),
    ),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.eventId);
    if (!event || event.userId !== args.userId) {
      throw new Error("You can only delete tickets for your own events");
    }

    let tickets = await ctx.db
      .query("tickets")
      .filter((q) => q.eq(q.field("eventId"), args.eventId))
      .collect();

    // Filter by type if provided
    if (args.type) {
      tickets = tickets.filter((t) => t.type === args.type);
    }

    // Check if any tickets have been sold
    const soldTickets = tickets.filter((t) => (t.soldQuantity || 0) > 0);
    if (soldTickets.length > 0) {
      throw new Error("Cannot delete ticket types that have already been sold");
    }

    const deletedIds = [];
    for (const ticket of tickets) {
      await ctx.db.delete(ticket._id);
      deletedIds.push(ticket._id);
    }

    return deletedIds;
  },
});

// Set ticket availability
export const setTicketAvailability = mutation({
  args: {
    ticketId: v.id("tickets"),
    userId: v.string(),
    available: v.boolean(),
  },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      throw new Error("Ticket not found");
    }

    // Verify ownership
    if (ticket.userId !== args.userId) {
      throw new Error("You can only update your own tickets");
    }

    await ctx.db.patch(args.ticketId, {
      available: args.available,
    });

    return args.ticketId;
  },
});

// Get ticket by ID with event details
export const getTicketWithEvent = query({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      return null;
    }

    const event = await ctx.db.get(ticket.eventId);
    return {
      ...ticket,
      event,
    };
  },
});

// Check if user can purchase specific ticket
export const canPurchaseTicket = query({
  args: {
    ticketId: v.id("tickets"),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      return { canPurchase: false, reason: "Ticket not found" };
    }

    if (ticket.available === false) {
      return { canPurchase: false, reason: "Ticket not available" };
    }

    const availableQuantity =
      (ticket.totalQuantity || 0) - (ticket.soldQuantity || 0);
    if (args.quantity > availableQuantity) {
      return {
        canPurchase: false,
        reason: `Only ${availableQuantity} tickets available`,
      };
    }

    if (args.quantity <= 0) {
      return { canPurchase: false, reason: "Invalid quantity" };
    }

    return { canPurchase: true, reason: null };
  },
});

// Get user's purchase history
export const getUserPurchases = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const purchases = await ctx.db
      .query("purchases")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .order("desc")
      .collect();

    const purchasesWithDetails = await Promise.all(
      purchases.map(async (purchase) => {
        const event = await ctx.db.get(purchase.eventId);
        const ticket =
          purchase.ticketId && (await ctx.db.get(purchase?.ticketId));
        return {
          ...purchase,
          event,
          ticket,
        };
      }),
    );

    return purchasesWithDetails;
  },
});

// Update purchase status
export const updatePurchaseStatus = mutation({
  args: {
    purchaseId: v.id("purchases"),
    userId: v.string(),
    status: v.union(
      v.literal("valid"),
      v.literal("used"),
      v.literal("refunded"),
      v.literal("cancelled"),
    ),
  },
  handler: async (ctx, args) => {
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    const purchase = await ctx.db.get(args.purchaseId);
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
      throw new Error("Unauthorized: You can only update tickets for your own events or your own purchases");
    }

    await ctx.db.patch(args.purchaseId, {
      status: args.status,
    });

    return args.purchaseId;
  },
});

// Refund tickets (admin function)
export const refundTickets = mutation({
  args: {
    purchaseId: v.id("purchases"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const purchase = await ctx.db.get(args.purchaseId);
    if (!purchase) {
      throw new Error("Purchase not found");
    }

    // Verify ownership
    if (purchase.userId !== args.userId) {
      throw new Error("You can only refund your own purchases");
    }

    if (purchase.status === "refunded") {
      throw new Error("Purchase already refunded");
    }

    // Update purchase status
    await ctx.db.patch(args.purchaseId, {
      status: "refunded",
    });

    // Note: In a real implementation, you would also:
    // 1. Process the actual refund through payment processor
    // 2. Update ticket quantities if needed
    // 3. Send confirmation emails

    return args.purchaseId;
  },
});

// Get event revenue statistics
export const getEventRevenue = query({
  args: {
    eventId: v.id("events"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    // Verify event ownership
    const event = await ctx.db.get(args.eventId);
    if (!event || event.userId !== args.userId) {
      throw new Error("You can only view revenue for your own events");
    }

    const purchases = await ctx.db
      .query("purchases")
      .filter((q) =>
        q.and(
          q.eq(q.field("eventId"), args.eventId),
          q.neq(q.field("status"), "refunded"),
        ),
      )
      .collect();

    const revenue = {
      total: 0,
      validPurchases: 0,
      usedTickets: 0,
      refundedAmount: 0,
    };

    const refundedPurchases = await ctx.db
      .query("purchases")
      .filter((q) =>
        q.and(
          q.eq(q.field("eventId"), args.eventId),
          q.eq(q.field("status"), "refunded"),
        ),
      )
      .collect();

    purchases.forEach((purchase) => {
      revenue.total += purchase.amount || 0;
      if (purchase.status === "valid") {
        revenue.validPurchases += purchase.amount || 0;
      } else if (purchase.status === "used") {
        revenue.usedTickets += purchase.amount || 0;
      }
    });

    refundedPurchases.forEach((purchase) => {
      revenue.refundedAmount += purchase.amount || 0;
    });

    return revenue;
  },
});

// Get ticket by ID (for webhook verification)
export const getTicketById = query({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, { ticketId }) => {
    return await ctx.db.get(ticketId);
  },
});
