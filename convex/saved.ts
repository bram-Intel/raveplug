import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("saved").collect();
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
