import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  events: defineTable({
    name: v.string(),
    description: v.string(),
    eventDate: v.number(),
    userId: v.string(),
    imageStorageId: v.optional(v.id("_storage")),
    is_cancelled: v.optional(v.boolean()),
    totalTickets: v.optional(v.number()),
    category: v.string(),
    active: v.optional(v.boolean()),
    time: v.string(),
    venue: v.object({
      name: v.string(),
      location: v.string(),
      address: v.string(),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
    }),
    featured: v.optional(v.boolean()),
  })
    .index("by_category", ["category"])
    .index("by_date", ["eventDate"])
    .index("by_featured", ["featured"])
    .index("by_seller", ["userId"])
    .searchIndex("search_events", {
      searchField: "name",
      filterFields: ["category", "venue.city"],
    }),

  tickets: defineTable({
    eventId: v.id("events"),
    userId: v.string(),
    name: v.optional(v.string()),
    price: v.optional(v.number()),
    available: v.optional(v.boolean()),
    totalQuantity: v.optional(v.number()),
    soldQuantity: v.optional(v.number()),
    type: v.union(
      v.literal("standard"),
      v.literal("vip"),
      v.literal("premium"),
    ),
  })
    .index("by_event", ["eventId"])
    .index("by_event_and_type", ["eventId", "type"]),

  purchases: defineTable({
    eventId: v.id("events"),
    userId: v.string(),
    purchasedAt: v.number(),
    ticketId: v.optional(v.id("tickets")),
    status: v.union(
      v.literal("valid"),
      v.literal("used"),
      v.literal("refunded"),
      v.literal("cancelled"),
    ),
    paymentIntentId: v.optional(v.string()),
    amount: v.optional(v.number()),
  })
    .index("by_event", ["eventId"])
    .index("by_user", ["userId"])
    .index("by_user_event", ["userId", "eventId"])
    .index("by_payment_intent", ["paymentIntentId"]),

  waitingList: defineTable({
    eventId: v.id("events"),
    userId: v.string(),
    status: v.union(
      v.literal("waiting"),
      v.literal("offered"),
      v.literal("purchased"),
      v.literal("expired"),
    ),
    offerExpiresAt: v.optional(v.number()),
  })
    .index("by_event_status", ["eventId", "status"])
    .index("by_user_event", ["userId", "eventId"])
    .index("by_user", ["userId"]),

  users: defineTable({
    name: v.string(),
    email: v.string(),
    userId: v.string(),
    paySubAccountCode: v.optional(v.string()),
  })
    .index("by_user_id", ["userId"])
    .index("by_email", ["email"]),

  saved: defineTable({
    userId: v.string(),
    eventId: v.id("events"),
  })
    .index("by_user_event", ["userId", "eventId"])
    .index("by_user", ["userId"]),
});
