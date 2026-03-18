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
    showTicketCount: v.optional(v.boolean()),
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
      v.literal("pending_payment"),
      v.literal("valid"),
      v.literal("used"),
      v.literal("refunded"),
      v.literal("cancelled"),
      v.literal("revoked"),
    ),
    paymentIntentId: v.optional(v.string()),
    amount: v.optional(v.number()),
    sellerEarnings: v.optional(v.number()),
    platformFee: v.optional(v.number()),
    sellerId: v.optional(v.string()),
    idempotencyKey: v.optional(v.string()),
    emailSent: v.optional(v.boolean()),
    verifiedAmount: v.optional(v.number()),
    isFreeTicket: v.optional(v.boolean()),
  })
    .index("by_event", ["eventId"])
    .index("by_user", ["userId"])
    .index("by_user_event", ["userId", "eventId"])
    .index("by_payment_intent", ["paymentIntentId"])
    .index("by_seller", ["sellerId"])
    .index("by_idempotency_key", ["idempotencyKey"]),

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
    suspended: v.optional(v.boolean()),
    emailVerified: v.optional(v.boolean()),
  })
    .index("by_user_id", ["userId"])
    .index("by_email", ["email"]),

  saved: defineTable({
    userId: v.string(),
    eventId: v.id("events"),
  })
    .index("by_user_event", ["userId", "eventId"])
    .index("by_user", ["userId"]),

  payouts: defineTable({
    userId: v.string(),
    amount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed"),
    ),
    recipientCode: v.string(),
    transferCode: v.optional(v.string()),
    transferReference: v.optional(v.string()),
    requestedAt: v.number(),
    completedAt: v.optional(v.number()),
    failureReason: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_user_status", ["userId", "status"]),

  campaigns: defineTable({
    subject: v.string(),
    htmlContent: v.string(),
    recipientCount: v.number(),
    status: v.union(
      v.literal("draft"),
      v.literal("sending"),
      v.literal("sent"),
      v.literal("failed"),
    ),
    sentAt: v.optional(v.number()),
    adminUserId: v.string(),
    targetType: v.union(
      v.literal("all_users"),
      v.literal("event_buyers"),
    ),
    targetEventId: v.optional(v.id("events")),
    targetTicketId: v.optional(v.id("tickets")),
    errorMessage: v.optional(v.string()),
  })
    .index("by_admin", ["adminUserId"])
    .index("by_status", ["status"])
    .index("by_sent_at", ["sentAt"]),

  scanLogs: defineTable({
    purchaseId: v.id("purchases"),
    eventId: v.id("events"),
    scannerId: v.string(),
    timestamp: v.number(),
    success: v.boolean(),
    errorMessage: v.optional(v.string()), // For failed scan attempts
  })
    .index("by_purchase", ["purchaseId"])
    .index("by_event", ["eventId"])
    .index("by_scanner", ["scannerId"])
    .index("by_timestamp", ["timestamp"]),
});
