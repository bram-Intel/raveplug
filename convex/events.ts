import { query, mutation, internalMutation, internalQuery, QueryCtx, MutationCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { DURATIONS, WAITING_LIST_STATUS, TICKET_STATUS, FREE_TICKET_LIMITS } from "./constants";
import { components, internal } from "./_generated/api";
import { MINUTE, RateLimiter } from "@convex-dev/rate-limiter";
import { Id } from "./_generated/dataModel";
import { requireAdmin } from "./admin";

export type Metrics = {
  soldTickets: number;
  refundedTickets: number;
  cancelledTickets: number;
};

// Initialize rate limiter
const rateLimiter = new RateLimiter(components.rateLimiter, {
  queueJoin: {
    kind: "fixed window",
    rate: 3, // 3 joins allowed
    period: 30 * MINUTE, // in 30 minutes
  },
  freeTicketClaim: {
    kind: "fixed window",
    rate: 5, // 5 free ticket claims allowed
    period: 60 * MINUTE, // in 60 minutes
  },
});

export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("events")
      .filter((q) => q.eq(q.field("is_cancelled"), undefined))
      .filter((q) => q.eq(q.field("active"), true))
      .collect();
  },
});

export const getById = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    return await ctx.db.get(eventId);
  },
});


export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    eventDate: v.number(), // Store as timestamp
    userId: v.string(),
    category: v.string(),
    time: v.string(),
    active: v.boolean(),
    showTicketCount: v.optional(v.boolean()),
    venue: v.object({
      name: v.string(),
      location: v.string(),
      address: v.string(),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    // Verify the userId matches the authenticated user
    if (identity.subject !== args.userId) {
      throw new Error("Unauthorized: You can only create events for yourself");
    }

    // Check if user is suspended
    const user = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", args.userId))
      .first();

    if (user?.suspended) {
      throw new Error("Your account has been suspended. Please contact support.");
    }

    // Server-side validation
    if (!args.name || args.name.trim().length === 0) {
      throw new Error("Event name is required");
    }

    if (!args.description || args.description.trim().length === 0) {
      throw new Error("Event description is required");
    }

    if (args.eventDate < Date.now()) {
      throw new Error("Event date cannot be in the past");
    }

    if (!args.venue.name || args.venue.name.trim().length === 0) {
      throw new Error("Venue name is required");
    }

    if (!args.venue.city || args.venue.city.trim().length === 0) {
      throw new Error("Venue city is required");
    }

    if (!args.venue.state || args.venue.state.trim().length === 0) {
      throw new Error("Venue state is required");
    }

    const eventId = await ctx.db.insert("events", { ...args, active: false });
    return eventId;
  },
});

// Internal helper to check ticket availability
async function checkAvailabilityHelper(
  ctx: QueryCtx | MutationCtx,
  eventId: Id<"events">,
) {
  const event = await ctx.db.get(eventId);
  if (!event) throw new Error("Event not found");

  // Count total purchased tickets
  const purchasedCount = await ctx.db
    .query("purchases")
    .withIndex("by_event", (q) => q.eq("eventId", eventId))
    .collect()
    .then(
      (tickets) =>
        tickets.filter(
          (t) =>
            t.status === TICKET_STATUS.VALID || t.status === TICKET_STATUS.USED,
        ).length,
    );

  // Count current valid offers
  const now = Date.now();
  const activeOffers = await ctx.db
    .query("waitingList")
    .withIndex("by_event_status", (q) =>
      q.eq("eventId", eventId).eq("status", WAITING_LIST_STATUS.OFFERED),
    )
    .collect()
    .then(
      (entries) => entries.filter((e) => (e.offerExpiresAt ?? 0) > now).length,
    );

  if (event.totalTickets) {
    const availableSpots = event.totalTickets - (purchasedCount + activeOffers);
    return {
      available: availableSpots > 0,
      availableSpots,
      totalTickets: event.totalTickets,
      purchasedCount,
      activeOffers,
    };
  }
  return {
    available: false,
    availableSpots: 0,
    totalTickets: event.totalTickets,
    purchasedCount,
    activeOffers,
  };
}

// Helper function to check ticket availability for an event
export const checkAvailability = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    return await checkAvailabilityHelper(ctx, eventId);
  },
});

// Join waiting list for an event
export const joinWaitingList = mutation({
  // Function takes an event ID and user ID as arguments
  args: { eventId: v.id("events"), userId: v.string() },
  handler: async (ctx, { eventId, userId }) => {
    // Rate limit check
    const status = await rateLimiter.limit(ctx, "queueJoin", { key: userId });
    if (!status.ok) {
      throw new ConvexError(
        `You've joined the waiting list too many times. Please wait ${Math.ceil(
          status.retryAfter / (60 * 1000),
        )} minutes before trying again.`,
      );
    }

    // First check if user already has an active entry in waiting list for this event
    // Active means any status except EXPIRED
    const existingEntry = await ctx.db
      .query("waitingList")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId),
      )
      .filter((q) => q.neq(q.field("status"), WAITING_LIST_STATUS.EXPIRED))
      .first();

    // Don't allow duplicate entries
    if (existingEntry) {
      throw new Error("Already in waiting list for this event");
    }

    // Verify the event exists
    const event = await ctx.db.get(eventId);
    if (!event) throw new Error("Event not found");

    // Check if there are any available tickets right now
    const { available } = await checkAvailabilityHelper(ctx, eventId);

    const now = Date.now();

    if (available) {
      // If tickets are available, create an offer entry
      const waitingListId = await ctx.db.insert("waitingList", {
        eventId,
        userId,
        status: WAITING_LIST_STATUS.OFFERED, // Mark as offered
        offerExpiresAt: now + DURATIONS.TICKET_OFFER, // Set expiration time
      });

      // Schedule a job to expire this offer after the offer duration
      await ctx.scheduler.runAfter(
        DURATIONS.TICKET_OFFER,
        internal.waitingList.expireOffer,
        {
          waitingListId,
          eventId,
        },
      );
    } else {
      // If no tickets available, add to waiting list
      await ctx.db.insert("waitingList", {
        eventId,
        userId,
        status: WAITING_LIST_STATUS.WAITING, // Mark as waiting
      });
    }

    // Return appropriate status message
    return {
      success: true,
      status: available
        ? WAITING_LIST_STATUS.OFFERED // If available, status is offered
        : WAITING_LIST_STATUS.WAITING, // If not available, status is waiting
      message: available
        ? "Ticket offered - you have 30 minutes to purchase"
        : "Added to waiting list - you'll be notified when a ticket becomes available",
    };
  },
});

// Purchase ticket
export const purchaseTicket = mutation({
  args: {
    eventId: v.id("events"),
    ticketId: v.id("tickets"),
    userId: v.string(),
    paymentInfo: v.object({
      paymentIntentId: v.string(),
      amount: v.number(),
    }),
  },
  handler: async (ctx, { eventId, userId, ticketId, paymentInfo }) => {
    console.log("Starting purchaseTicket handler", {
      eventId,
      userId,
    });

    // Verify event exists and is active
    const event = await ctx.db.get(eventId);
    console.log("Event details:", event);

    if (!event) {
      console.error("Event not found", { eventId });
      throw new Error("Event not found");
    }

    if (event.is_cancelled) {
      console.error("Attempted purchase of cancelled event", { eventId });
      throw new Error("Event is no longer active");
    }
    // Disallow event owners from purchasing their own tickets
    if (event.userId === userId) {
      throw new Error("Event owners cannot purchase their own event tickets");
    }

    try {
      console.log("Creating ticket with payment info", paymentInfo);
      // Create ticket with payment info
      // Validate capacity before completing purchase
      const ticket = await ctx.db.get(ticketId);
      if (!ticket) {
        throw new Error("Ticket not found");
      }
      if (ticket.eventId !== eventId) {
        throw new Error("Ticket does not belong to this event");
      }
      if (ticket.available === false) {
        throw new Error("This ticket type is not available for purchase");
      }

      // ATOMIC: Check and reserve ticket capacity
      // Re-read ticket to get latest soldQuantity (prevents race condition)
      const currentTicket = await ctx.db.get(ticketId);
      if (!currentTicket) {
        throw new Error("Ticket not found");
      }
      
      const currentSoldQuantity = currentTicket.soldQuantity || 0;
      const totalQuantity = currentTicket.totalQuantity || 0;
      
      // Check ticket-level capacity
      if (totalQuantity > 0 && currentSoldQuantity >= totalQuantity) {
        throw new Error("This ticket type is sold out");
      }

      // Check event-level capacity
      if (event.totalTickets !== undefined) {
        const purchasedCount = await ctx.db
          .query("purchases")
          .withIndex("by_event", (q) => q.eq("eventId", eventId))
          .collect()
          .then(
            (tickets) =>
              tickets.filter(
                (t) =>
                  t.status === TICKET_STATUS.VALID ||
                  t.status === TICKET_STATUS.USED,
              ).length,
          );
        if (purchasedCount >= (event.totalTickets || 0)) {
          throw new Error("Event is sold out");
        }
      }

      // ATOMIC: Reserve ticket by incrementing soldQuantity first
      // This prevents race conditions - if two purchases try simultaneously,
      // only one will succeed in incrementing
      await ctx.db.patch(ticketId, {
        soldQuantity: currentSoldQuantity + 1,
      });

      // Calculate seller earnings (90%) and platform fee (10%)
      // Round platform fee to nearest kobo, then derive seller earnings
      const platformFee = Math.round(paymentInfo.amount * 0.1);
      const sellerEarnings = paymentInfo.amount - platformFee;

      // Create purchase with payment info and earnings breakdown
      await ctx.db.insert("purchases", {
        eventId,
        userId,
        ticketId,
        purchasedAt: Date.now(),
        status: TICKET_STATUS.VALID,
        paymentIntentId: paymentInfo.paymentIntentId,
        amount: paymentInfo.amount,
        sellerEarnings,
        platformFee,
        sellerId: event.userId,
      });

      console.log("Purchase ticket completed successfully");
    } catch (error) {
      console.error("Failed to complete ticket purchase:", error);
      // If purchase creation failed after reserving ticket, rollback reservation
      try {
        const ticket = await ctx.db.get(ticketId);
        if (ticket) {
          await ctx.db.patch(ticketId, {
            soldQuantity: Math.max(0, (ticket.soldQuantity || 0) - 1),
          });
        }
      } catch (rollbackError) {
        console.error("Failed to rollback ticket reservation:", rollbackError);
      }
      throw new Error(`Failed to complete ticket purchase: ${error}`);
    }
  },
});

// Get user's tickets with event information
export const getUserTickets = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const tickets = await ctx.db
      .query("purchases")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const ticketsWithEvents = await Promise.all(
      tickets.map(async (ticket) => {
        const event = await ctx.db.get(ticket.eventId);
        return {
          ...ticket,
          event,
        };
      }),
    );

    return ticketsWithEvents;
  },
});


// Get user's waiting list entries with event information
export const getUserWaitingList = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const entries = await ctx.db
      .query("waitingList")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const entriesWithEvents = await Promise.all(
      entries.map(async (entry) => {
        const event = await ctx.db.get(entry.eventId);
        return {
          ...entry,
          event,
        };
      }),
    );

    return entriesWithEvents;
  },
});

export const getBrowseCategoryCounts = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysFromNow = now + 30 * 24 * 60 * 60 * 1000;

    // Get all active events
    const allEvents = await ctx.db
      .query("events")
      .filter((q) => q.eq(q.field("is_cancelled"), undefined))
      .filter((q) => q.eq(q.field("active"), true))
      .collect();

    // Count popular events (events with purchases)
    let popularCount = 0;
    for (const event of allEvents) {
      const purchases = await ctx.db
        .query("purchases")
        .withIndex("by_event", (q) => q.eq("eventId", event._id))
        .collect();
      
      const validPurchases = purchases.filter(
        (p) => p.status === TICKET_STATUS.VALID || p.status === TICKET_STATUS.USED
      );
      
      if (validPurchases.length > 0) {
        popularCount++;
      }
    }

    // Count trending events (upcoming events in next 30 days with purchases)
    const upcomingEvents = allEvents.filter(
      (e) => e.eventDate >= now && e.eventDate <= thirtyDaysFromNow
    );
    let trendingCount = 0;
    for (const event of upcomingEvents) {
      const purchases = await ctx.db
        .query("purchases")
        .withIndex("by_event", (q) => q.eq("eventId", event._id))
        .collect();
      
      const validPurchases = purchases.filter(
        (p) => p.status === TICKET_STATUS.VALID || p.status === TICKET_STATUS.USED
      );
      
      if (validPurchases.length > 0) {
        trendingCount++;
      }
    }

    // Count events happening soon (next 7 days)
    const soonCount = allEvents.filter(
      (e) => e.eventDate >= now && e.eventDate <= sevenDaysFromNow
    ).length;

    // Count all events
    const allCount = allEvents.length;

    return {
      popular: popularCount,
      trending: trendingCount,
      soon: soonCount,
      all: allCount,
    };
  },
});

export const getEventAvailability = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const event = await ctx.db.get(eventId);
    if (!event) throw new Error("Event not found");

    // Count total purchased tickets
    const purchasedCount = await ctx.db
      .query("purchases")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .collect()
      .then(
        (tickets) =>
          tickets.filter(
            (t) =>
              t.status === TICKET_STATUS.VALID ||
              t.status === TICKET_STATUS.USED,
          ).length,
      );

    // Count current valid offers
    const now = Date.now();
    const activeOffers = await ctx.db
      .query("waitingList")
      .withIndex("by_event_status", (q) =>
        q.eq("eventId", eventId).eq("status", WAITING_LIST_STATUS.OFFERED),
      )
      .collect()
      .then(
        (entries) =>
          entries.filter((e) => (e.offerExpiresAt ?? 0) > now).length,
      );

    const totalReserved = purchasedCount + activeOffers;
    if (event.totalTickets) {
      return {
        isSoldOut: totalReserved >= event.totalTickets,
        totalTickets: event.totalTickets,
        purchasedCount,
        activeOffers,
        remainingTickets: Math.max(0, event.totalTickets - totalReserved),
      };
    }

    return {
      isSoldOut: false,
      totalTickets: 0,
      purchasedCount,
      activeOffers,
      remainingTickets: 0,
    };
  },
});

export const search = query({
  args: {
    searchTerm: v.string(),
    category: v.optional(v.string()),
    city: v.optional(v.string()),
  },
  handler: async (ctx, { searchTerm, category, city }) => {
    const now = Date.now();
    const searchTermLower = searchTerm.toLowerCase().trim();
    
    // Handle special search keywords
    if (searchTermLower === "popular") {
      // Get events sorted by purchase count (most popular)
      const allEvents = await ctx.db
        .query("events")
        .filter((q) => q.eq(q.field("is_cancelled"), undefined))
        .filter((q) => q.eq(q.field("active"), true))
        .collect();

      // Get purchase counts for each event
      const eventsWithCounts = await Promise.all(
        allEvents.map(async (event) => {
          const purchases = await ctx.db
            .query("purchases")
            .withIndex("by_event", (q) => q.eq("eventId", event._id))
            .collect();
          
          const validPurchases = purchases.filter(
            (p) => p.status === TICKET_STATUS.VALID || p.status === TICKET_STATUS.USED
          );
          
          return {
            ...event,
            purchaseCount: validPurchases.length,
          };
        })
      );

      // Sort by purchase count descending and return top events
      return eventsWithCounts
        .filter((e) => e.purchaseCount > 0)
        .sort((a, b) => b.purchaseCount - a.purchaseCount);
    } else if (searchTermLower === "trending") {
      // Get events happening soon (within next 30 days) sorted by purchase count
      const thirtyDaysFromNow = now + 30 * 24 * 60 * 60 * 1000;
      const upcomingEvents = await ctx.db
        .query("events")
        .withIndex("by_date", (q) => q.gte("eventDate", now))
        .filter((q) => q.lte(q.field("eventDate"), thirtyDaysFromNow))
        .filter((q) => q.eq(q.field("is_cancelled"), undefined))
        .filter((q) => q.eq(q.field("active"), true))
        .collect();

      // Get purchase counts for each event
      const eventsWithCounts = await Promise.all(
        upcomingEvents.map(async (event) => {
          const purchases = await ctx.db
            .query("purchases")
            .withIndex("by_event", (q) => q.eq("eventId", event._id))
            .collect();
          
          const validPurchases = purchases.filter(
            (p) => p.status === TICKET_STATUS.VALID || p.status === TICKET_STATUS.USED
          );
          
          return {
            ...event,
            purchaseCount: validPurchases.length,
          };
        })
      );

      // Sort by purchase count descending
      return eventsWithCounts.sort((a, b) => b.purchaseCount - a.purchaseCount);
    } else if (searchTermLower === "soon") {
      // Get events happening in the next 7 days
      const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000;
      return await ctx.db
        .query("events")
        .withIndex("by_date", (q) => q.gte("eventDate", now))
        .filter((q) => q.lte(q.field("eventDate"), sevenDaysFromNow))
        .filter((q) => q.eq(q.field("is_cancelled"), undefined))
        .filter((q) => q.eq(q.field("active"), true))
        .collect();
    }

    // Regular search using search index
    const searchResults = await ctx.db
      .query("events")
      .withSearchIndex("search_events", (q) => {
        let query = q.search("name", searchTerm);

        // Apply filters if provided
        if (category) {
          query = query.eq("category", category);
        }
        if (city) {
          query = query.eq("venue.city", city);
        }

        return query;
      })
      .collect();

    // Filter out cancelled events
    return searchResults.filter((event) => !event.is_cancelled);
  },
});

export const getSellerEvents = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    // Verify the requesting user matches the userId parameter
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    if (identity.subject !== userId) {
      throw new Error("Unauthorized: You can only view your own events");
    }

    const events = await ctx.db
      .query("events")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();

    // For each event, get ticket sales data
    const eventsWithMetrics = await Promise.all(
      events.map(async (event) => {
        const tickets = await ctx.db
          .query("purchases")
          .withIndex("by_event", (q) => q.eq("eventId", event._id))
          .collect();

        const validTickets = tickets.filter(
          (t) => t.status === "valid" || t.status === "used",
        );
        const refundedTickets = tickets.filter((t) => t.status === "refunded");
        const cancelledTickets = tickets.filter(
          (t) => t.status === "cancelled",
        );

        const metrics: Metrics = {
          soldTickets: validTickets.length,
          refundedTickets: refundedTickets.length,
          cancelledTickets: cancelledTickets.length,
        };

        return {
          ...event,
          metrics,
        };
      }),
    );

    return eventsWithMetrics;
  },
});

export const updateEvent = mutation({
  args: {
    eventId: v.id("events"),
    name: v.string(),
    description: v.string(),
    eventDate: v.number(),
    userId: v.string(),
    category: v.string(),
    time: v.string(),
    active: v.boolean(),
    showTicketCount: v.optional(v.boolean()),
    venue: v.object({
      name: v.string(),
      location: v.string(),
      address: v.string(),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
    }),
    totalTickets: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { eventId, totalTickets, ...updates } = args;

    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    const event = await ctx.db.get(eventId);
    if (!event) throw new Error("Event not found");

    // Verify ownership
    if (event.userId !== identity.subject) {
      throw new Error("Unauthorized: You can only update your own events");
    }

    // CRITICAL: Validate capacity reduction doesn't go below sold tickets
    if (totalTickets !== undefined) {
      const purchasedCount = await ctx.db
        .query("purchases")
        .withIndex("by_event", (q) => q.eq("eventId", eventId))
        .collect()
        .then(
          (tickets) =>
            tickets.filter(
              (t) =>
                t.status === TICKET_STATUS.VALID ||
                t.status === TICKET_STATUS.USED,
            ).length,
        );

      if (totalTickets < purchasedCount) {
        throw new ConvexError({
          message: `Cannot reduce capacity to ${totalTickets}. Already sold ${purchasedCount} tickets.`,
          soldCount: purchasedCount,
          requestedCapacity: totalTickets,
        });
      }

      // Include totalTickets in updates
      await ctx.db.patch(eventId, { ...updates, totalTickets });
    } else {
      await ctx.db.patch(eventId, updates);
    }

    return eventId;
  },
});

export const cancelEvent = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    const event = await ctx.db.get(eventId);
    if (!event) throw new Error("Event not found");

    // Verify ownership
    if (event.userId !== identity.subject) {
      throw new Error("Unauthorized: You can only cancel your own events");
    }

    // Get all valid tickets for this event
    const tickets = await ctx.db
      .query("purchases")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .filter((q) =>
        q.or(q.eq(q.field("status"), "valid"), q.eq(q.field("status"), "used")),
      )
      .collect();

    if (tickets.length > 0) {
      // Provide detailed error message with guidance
      const totalAmount = tickets.reduce((sum, t) => sum + (t.amount || 0), 0);
      throw new ConvexError({
        message: `Cannot cancel event: ${tickets.length} active ticket(s) sold`,
        ticketCount: tickets.length,
        totalAmount: totalAmount,
        guidance: `You have ${tickets.length} active ticket(s) worth ₦${totalAmount.toLocaleString()}. To cancel this event, please contact support at raveplugng@gmail.com. They will assist you with processing refunds for all ticket holders before cancelling the event.`,
      });
    }

    // Mark event as cancelled
    await ctx.db.patch(eventId, {
      is_cancelled: true,
    });

    // Delete any waiting list entries
    const waitingListEntries = await ctx.db
      .query("waitingList")
      .withIndex("by_event_status", (q) => q.eq("eventId", eventId))
      .collect();

    for (const entry of waitingListEntries) {
      await ctx.db.delete(entry._id);
    }

    return { success: true };
  },
});

// Admin: Toggle event featured status
export const toggleFeatured = mutation({
  args: { eventId: v.id("events"), featured: v.boolean() },
  handler: async (ctx, { eventId, featured }) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    await ctx.db.patch(eventId, { featured });
    return { success: true };
  },
});


// Get recent activity for admin dashboard (last 50 activities)
export const getRecentActivity = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit = 50 }) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    // Get recent purchases
    const recentPurchases = await ctx.db
      .query("purchases")
      .order("desc")
      .take(30);

    // Get recent payouts
    const recentPayouts = await ctx.db.query("payouts").order("desc").take(20);

    const activities: any[] = [];

    // Add purchases as activities
    for (const purchase of recentPurchases) {
      const event = await ctx.db.get(purchase.eventId);
      const buyer = await ctx.db
        .query("users")
        .withIndex("by_user_id", (q) => q.eq("userId", purchase.userId))
        .first();

      activities.push({
        type: purchase.status === "refunded" ? "refund" : "purchase",
        timestamp: purchase.purchasedAt,
        description: `${buyer?.name || "User"} ${purchase.status === "refunded" ? "refunded" : "purchased"} ticket for ${event?.name || "event"}`,
        amount: purchase.amount,
        metadata: {
          buyerEmail: buyer?.email,
          eventName: event?.name,
          status: purchase.status,
        },
      });
    }

    // Add payouts as activities
    for (const payout of recentPayouts) {
      const seller = await ctx.db
        .query("users")
        .withIndex("by_user_id", (q) => q.eq("userId", payout.userId))
        .first();

      activities.push({
        type: "payout_requested",
        timestamp: payout.requestedAt,
        description: `${seller?.name || "Seller"} requested payout of ₦${payout.amount.toLocaleString()}`,
        amount: payout.amount,
        metadata: {
          sellerEmail: seller?.email,
          status: payout.status,
        },
      });
    }

    // Sort by timestamp descending
    activities.sort((a, b) => b.timestamp - a.timestamp);

    return activities.slice(0, limit);
  },
});

// CRITICAL: Create purchase from webhook after payment verification
export const createPurchaseFromWebhook = mutation({
  args: {
    eventId: v.id("events"),
    userId: v.string(),
    ticketId: v.id("tickets"),
    paymentIntentId: v.string(),
    amount: v.number(),
    verifiedAmount: v.number(),
    idempotencyKey: v.string(),
  },
  handler: async (ctx, args) => {
    // Check idempotency - prevent duplicate purchases
    const existing = await ctx.db
      .query("purchases")
      .withIndex("by_idempotency_key", (q) =>
        q.eq("idempotencyKey", args.idempotencyKey)
      )
      .first();

    if (existing) {
      console.log("Purchase already exists with this idempotency key");
      return existing._id;
    }

    // Get event details
    const event = await ctx.db.get(args.eventId);
    if (!event) {
      throw new ConvexError("Event not found");
    }

    if (event.is_cancelled) {
      throw new ConvexError("Event has been cancelled");
    }

    // ATOMIC: Check and reserve ticket capacity
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) {
      throw new ConvexError("Ticket not found");
    }

    const currentSoldQuantity = ticket.soldQuantity || 0;
    const totalQuantity = ticket.totalQuantity || 0;

    // Check ticket-level capacity
    if (totalQuantity > 0 && currentSoldQuantity >= totalQuantity) {
      throw new ConvexError("This ticket type is sold out");
    }

    // Check event-level capacity
    if (event.totalTickets !== undefined) {
      const purchasedCount = await ctx.db
        .query("purchases")
        .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
        .collect()
        .then(
          (tickets) =>
            tickets.filter(
              (t) =>
                t.status === TICKET_STATUS.VALID ||
                t.status === TICKET_STATUS.USED,
            ).length,
        );
      if (purchasedCount >= (event.totalTickets || 0)) {
        throw new ConvexError("Event is sold out");
      }
    }

    // ATOMIC: Reserve ticket by incrementing soldQuantity first
    await ctx.db.patch(args.ticketId, {
      soldQuantity: currentSoldQuantity + 1,
    });

    // Create purchase record
    const purchaseId = await ctx.db.insert("purchases", {
      eventId: args.eventId,
      userId: args.userId,
      ticketId: args.ticketId,
      purchasedAt: Date.now(),
      status: TICKET_STATUS.VALID,
      paymentIntentId: args.paymentIntentId,
      amount: args.amount,
      verifiedAmount: args.verifiedAmount,
      sellerEarnings: args.amount * 0.9,
      platformFee: args.amount * 0.1,
      sellerId: event.userId,
      idempotencyKey: args.idempotencyKey,
      emailSent: false,
    });

    // CRITICAL: Update waiting list status to PURCHASED
    const waitingEntry = await ctx.db
      .query("waitingList")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", args.userId).eq("eventId", args.eventId)
      )
      .filter((q) => q.eq(q.field("status"), WAITING_LIST_STATUS.OFFERED))
      .first();

    if (waitingEntry) {
      await ctx.db.patch(waitingEntry._id, {
        status: WAITING_LIST_STATUS.PURCHASED,
      });
    }

    return purchaseId;
  },
});

// Claim a free ticket (requires email verification and queue offer)
export const claimFreeTicket = mutation({
  args: {
    eventId: v.id("events"),
    ticketId: v.id("tickets"),
    userId: v.string(),
  },
  handler: async (ctx, { eventId, ticketId, userId }) => {
    // 1. Verify user exists and email is verified
    const user = await ctx.db
      .query("users")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (!user) throw new Error("User not found");

    if (!user.emailVerified && FREE_TICKET_LIMITS.REQUIRE_EMAIL_VERIFICATION) {
      throw new ConvexError({
        message: "Email verification required to claim free tickets",
        code: "EMAIL_NOT_VERIFIED",
      });
    }

    // 2. Rate limiting check
    const status = await rateLimiter.limit(ctx, "freeTicketClaim", { key: userId });
    if (!status.ok) {
      throw new ConvexError(
        `You've claimed free tickets too many times. Please wait ${Math.ceil(
          status.retryAfter / (60 * 1000),
        )} minutes before trying again.`,
      );
    }

    // 3. Verify ticket exists and is free
    const ticket = await ctx.db.get(ticketId);
    if (!ticket) throw new Error("Ticket not found");
    if (ticket.eventId !== eventId) {
      throw new Error("Ticket does not belong to this event");
    }
    if ((ticket.price ?? 0) > 0) {
      throw new Error("This ticket is not free - please use regular purchase flow");
    }

    // 4. Check per-user free ticket limit for this event
    const existingFreeTickets = await ctx.db
      .query("purchases")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId))
      .filter((q) => q.eq(q.field("isFreeTicket"), true))
      .collect();

    if (existingFreeTickets.length >= FREE_TICKET_LIMITS.PER_EVENT_PER_USER) {
      throw new ConvexError({
        message: `You can only claim ${FREE_TICKET_LIMITS.PER_EVENT_PER_USER} free tickets per event`,
        code: "FREE_TICKET_LIMIT_REACHED",
      });
    }

    // 5. Verify event exists and is active
    const event = await ctx.db.get(eventId);
    if (!event) throw new Error("Event not found");
    if (event.is_cancelled) {
      throw new Error("This event has been cancelled");
    }

    // 6. Check for existing waiting list offer, or create one if available
    let waitingEntry = await ctx.db
      .query("waitingList")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId))
      .filter((q) => q.eq(q.field("status"), WAITING_LIST_STATUS.OFFERED))
      .first();

    const now = Date.now();

    // If no offer exists or offer expired, try to create a new one
    if (!waitingEntry || (waitingEntry.offerExpiresAt ?? 0) <= now) {
      // Check if tickets are available
      const ticket = await ctx.db.get(ticketId);
      if (!ticket) throw new Error("Ticket not found");

      const currentSoldQuantity = ticket.soldQuantity || 0;
      const totalQuantity = ticket.totalQuantity || 0;

      // Check if there are available tickets
      if (totalQuantity > 0 && currentSoldQuantity >= totalQuantity) {
        throw new Error("This ticket type is sold out. Please join the waiting list for notifications.");
      }

      // Check event-level capacity
      if (event.totalTickets !== undefined) {
        const purchasedCount = await ctx.db
          .query("purchases")
          .withIndex("by_event", (q) => q.eq("eventId", eventId))
          .collect()
          .then(
            (tickets) =>
              tickets.filter(
                (t) =>
                  t.status === TICKET_STATUS.VALID ||
                  t.status === TICKET_STATUS.USED,
              ).length,
          );
        if (purchasedCount >= (event.totalTickets || 0)) {
          throw new Error("Event is sold out. Please join the waiting list for notifications.");
        }
      }

      // Create a new waiting list offer
      const waitingListId = await ctx.db.insert("waitingList", {
        eventId,
        userId,
        status: WAITING_LIST_STATUS.OFFERED,
        offerExpiresAt: now + DURATIONS.TICKET_OFFER,
      });

      // Schedule expiration job
      await ctx.scheduler.runAfter(
        DURATIONS.TICKET_OFFER,
        internal.waitingList.expireOffer,
        {
          waitingListId,
          eventId,
        },
      );

      // Get the newly created entry
      waitingEntry = await ctx.db.get(waitingListId);
      if (!waitingEntry) {
        throw new Error("Failed to create waiting list offer");
      }
    }

    // 7. ATOMIC: Check and reserve ticket availability
    // Re-read ticket to get latest soldQuantity (prevents race condition)
    const currentTicket = await ctx.db.get(ticketId);
    if (!currentTicket) {
      throw new Error("Ticket not found");
    }

    const currentSoldQuantity = currentTicket.soldQuantity || 0;
    const totalQuantity = currentTicket.totalQuantity || 0;

    // Check ticket-level capacity
    if (totalQuantity > 0 && currentSoldQuantity >= totalQuantity) {
      throw new Error("This ticket type is sold out");
    }

    // Check event-level capacity
    if (event.totalTickets !== undefined) {
      const purchasedCount = await ctx.db
        .query("purchases")
        .withIndex("by_event", (q) => q.eq("eventId", eventId))
        .collect()
        .then(
          (tickets) =>
            tickets.filter(
              (t) =>
                t.status === TICKET_STATUS.VALID ||
                t.status === TICKET_STATUS.USED,
            ).length,
        );
      if (purchasedCount >= (event.totalTickets || 0)) {
        throw new Error("Event is sold out");
      }
    }

    // ATOMIC: Reserve ticket by incrementing soldQuantity first
    await ctx.db.patch(ticketId, {
      soldQuantity: currentSoldQuantity + 1,
    });

    // 8. Create free ticket purchase
    const purchaseId = await ctx.db.insert("purchases", {
      eventId,
      userId,
      ticketId,
      purchasedAt: Date.now(),
      status: TICKET_STATUS.VALID,
      isFreeTicket: true,
      sellerId: event.userId,
      // Payment fields are intentionally undefined
      amount: undefined,
      sellerEarnings: undefined,
      platformFee: undefined,
      paymentIntentId: undefined,
      emailSent: false,
    });

    // 10. Update waiting list status to PURCHASED
    await ctx.db.patch(waitingEntry._id, {
      status: WAITING_LIST_STATUS.PURCHASED,
    });

    console.log("Free ticket claimed successfully:", purchaseId);

    return purchaseId;
  },
});

// Query to get user's free ticket count for an event
export const getUserFreeTicketCount = query({
  args: {
    userId: v.string(),
    eventId: v.id("events"),
  },
  handler: async (ctx, { userId, eventId }) => {
    if (!userId) {
      return {
        claimed: 0,
        remaining: FREE_TICKET_LIMITS.PER_EVENT_PER_USER,
        limit: FREE_TICKET_LIMITS.PER_EVENT_PER_USER,
      };
    }

    const freeTickets = await ctx.db
      .query("purchases")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId))
      .filter((q) => q.eq(q.field("isFreeTicket"), true))
      .collect();

    const claimed = freeTickets.length;

    return {
      claimed,
      remaining: Math.max(0, FREE_TICKET_LIMITS.PER_EVENT_PER_USER - claimed),
      limit: FREE_TICKET_LIMITS.PER_EVENT_PER_USER,
    };
  },
});

