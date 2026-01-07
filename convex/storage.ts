import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const generateUploadUrl = mutation(async (ctx) => {
  return await ctx.storage.generateUploadUrl();
});

export const updateEventImage = mutation({
  args: {
    eventId: v.id("events"),
    storageId: v.union(v.id("_storage"), v.null()),
  },
  handler: async (ctx, { eventId, storageId }) => {
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    // Get event and verify ownership
    const event = await ctx.db.get(eventId);
    if (!event) {
      throw new Error("Event not found");
    }

    if (event.userId !== identity.subject) {
      throw new Error("Unauthorized: You can only update your own event images");
    }

    await ctx.db.patch(eventId, {
      imageStorageId: storageId ?? undefined,
    });
  },
});

export const getUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    return await ctx.storage.getUrl(storageId);
  },
});

export const deleteImage = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    // Get authenticated user
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required");
    }

    // Find event that uses this image
    const event = await ctx.db
      .query("events")
      .filter((q) => q.eq(q.field("imageStorageId"), storageId))
      .first();

    if (event) {
      // Verify ownership if event exists
      if (event.userId !== identity.subject) {
        throw new Error("Unauthorized: You can only delete your own event images");
      }
    }
    // If no event found, the image is orphaned - allow deletion for cleanup

    await ctx.storage.delete(storageId);
  },
});
