import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createScanLog = mutation({
  args: {
    purchaseId: v.id("purchases"),
    eventId: v.id("events"),
    scannerId: v.string(),
    timestamp: v.number(),
    success: v.boolean(),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("scanLogs", args);
  },
});

export const getScanLogsByEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    return await ctx.db
      .query("scanLogs")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .order("desc")
      .collect();
  },
});

export const getScanLogsByPurchase = query({
  args: { purchaseId: v.id("purchases") },
  handler: async (ctx, { purchaseId }) => {
    return await ctx.db
      .query("scanLogs")
      .withIndex("by_purchase", (q) => q.eq("purchaseId", purchaseId))
      .collect();
  },
});

// Atomic scan operation - checks status and updates in single transaction to prevent race conditions
export const atomicScanTicket = mutation({
  args: {
    purchaseId: v.id("purchases"),
    eventId: v.id("events"),
    scannerId: v.string(),
  },
  handler: async (ctx, { purchaseId, eventId, scannerId }) => {
    const timestamp = Date.now();

    // Get the purchase
    const purchase = await ctx.db.get(purchaseId);
    if (!purchase) {
      // Log failed attempt
      await ctx.db.insert("scanLogs", {
        purchaseId,
        eventId,
        scannerId,
        timestamp,
        success: false,
        errorMessage: "Ticket not found in system",
      });
      return {
        success: false,
        errorMessage: "Ticket not found in system",
      };
    }

    // Verify ticket is for this event
    if (purchase.eventId !== eventId) {
      await ctx.db.insert("scanLogs", {
        purchaseId,
        eventId,
        scannerId,
        timestamp,
        success: false,
        errorMessage: "Ticket not valid for this event",
      });
      return {
        success: false,
        errorMessage: "Ticket not valid for this event",
      };
    }

    // Check status - comprehensive validation
    if (purchase.status === "used") {
      await ctx.db.insert("scanLogs", {
        purchaseId,
        eventId,
        scannerId,
        timestamp,
        success: false,
        errorMessage: "Ticket already used",
      });
      return {
        success: false,
        errorMessage: "Ticket already used",
        alreadyUsed: true,
      };
    }

    if (purchase.status === "refunded") {
      await ctx.db.insert("scanLogs", {
        purchaseId,
        eventId,
        scannerId,
        timestamp,
        success: false,
        errorMessage: "Ticket has been refunded",
      });
      return {
        success: false,
        errorMessage: "Ticket has been refunded and is no longer valid",
      };
    }

    if (purchase.status === "cancelled") {
      await ctx.db.insert("scanLogs", {
        purchaseId,
        eventId,
        scannerId,
        timestamp,
        success: false,
        errorMessage: "Ticket has been cancelled",
      });
      return {
        success: false,
        errorMessage: "Ticket has been cancelled",
      };
    }

    if (purchase.status !== "valid") {
      await ctx.db.insert("scanLogs", {
        purchaseId,
        eventId,
        scannerId,
        timestamp,
        success: false,
        errorMessage: `Invalid ticket status: ${purchase.status}`,
      });
      return {
        success: false,
        errorMessage: "Ticket is not valid",
      };
    }

    // ATOMIC UPDATE: Status is valid, mark as used
    await ctx.db.patch(purchaseId, { status: "used" });

    // Log successful scan
    await ctx.db.insert("scanLogs", {
      purchaseId,
      eventId,
      scannerId,
      timestamp,
      success: true,
    });

    return {
      success: true,
      userId: purchase.userId,
    };
  },
});
