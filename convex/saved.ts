import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("saved").collect();
  },
});

export const getUserSavedEvents = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const savedEntries = await ctx.db
      .query("saved")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const eventsWithDetails = await Promise.all(
      savedEntries.map(async (entry) => {
        const event = await ctx.db.get(entry.eventId);
        return {
          ...entry,
          event,
        };
      })
    );

    return eventsWithDetails.filter((e) => e.event !== null);
  },
});

export const checkIfSaved = query({
  args: {
    userId: v.string(),
    eventId: v.id("events"),
  },
  handler: async (ctx, { userId, eventId }) => {
    const saved = await ctx.db
      .query("saved")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId)
      )
      .first();
    return saved !== null;
  },
});

export const saveEvent = mutation({
  args: {
    userId: v.string(),
    eventId: v.id("events"),
  },
  handler: async (ctx, { userId, eventId }) => {
    // Check if already saved
    const existing = await ctx.db
      .query("saved")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId)
      )
      .first();

    if (existing) {
      throw new Error("Event already saved");
    }

    const savedId = await ctx.db.insert("saved", {
      userId,
      eventId,
    });
    return savedId;
  },
});

export const unsaveEvent = mutation({
  args: {
    userId: v.string(),
    eventId: v.id("events"),
  },
  handler: async (ctx, { userId, eventId }) => {
    const saved = await ctx.db
      .query("saved")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", userId).eq("eventId", eventId)
      )
      .first();

    if (!saved) {
      throw new Error("Event not saved");
    }

    await ctx.db.delete(saved._id);
    return saved._id;
  },
});

export const create = mutation({
  args: {
    userId: v.string(),
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const eventId = await ctx.db.insert("saved", {
      userId: args.userId,
      eventId: args.eventId,
    });
    return eventId;
  },
});
