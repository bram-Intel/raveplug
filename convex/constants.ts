import { Doc } from "./_generated/dataModel";

// Time constants in milliseconds
export const DURATIONS = {
  TICKET_OFFER: 30 * 60 * 1000, // 30 minutes (Minimum paystack allows for checkout expiry)
} as const;

// Status types for better type safety
export const WAITING_LIST_STATUS: Record<string, Doc<"waitingList">["status"]> =
  {
    WAITING: "waiting",
    OFFERED: "offered",
    PURCHASED: "purchased",
    EXPIRED: "expired",
  } as const;

export const TICKET_STATUS: Record<string, Doc<"purchases">["status"]> = {
  PENDING_PAYMENT: "pending_payment",
  VALID: "valid",
  USED: "used",
  REFUNDED: "refunded",
  CANCELLED: "cancelled",
  REVOKED: "revoked",
} as const;

// Admin emails for privileged operations
export const ADMIN_EMAILS = [
  "elameendaiyabu@gmail.com",
  "abrahamsmoothy41@gmail.com",
  "raveplugcoo@gmail.com",
  "raveplugng@gmail.com",
  "idumakelechi@gmail.com",
] as const;

// Free ticket configuration
export const FREE_TICKET_LIMITS = {
  PER_EVENT_PER_USER: 1, // Max 1 free ticket per event per user
  REQUIRE_EMAIL_VERIFICATION: true,
} as const;
