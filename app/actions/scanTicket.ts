"use server";

import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { Id } from "@/convex/_generated/dataModel";

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
}

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

type Ticket = {
  purchaseId: string;
  ticketOwner: string;
  ticketId: string;
  eventId: string;
  status: string;
};

export default async function ScanTicket(
  ticket: Ticket,
  eventId: string,
): Promise<{ success: boolean; errorMessage: string }> {
  if (eventId !== ticket.eventId) {
    return { success: false, errorMessage: "ticket is not for this event" };
  } else if (ticket.status !== "valid") {
    return {
      success: false,
      errorMessage: "ticket has been used or is invalid",
    };
  } else {
    await convex.mutation(api.tickets.updatePurchaseStatus, {
      userId: ticket.ticketOwner,
      purchaseId: ticket.purchaseId as Id<"purchases">,
      status: "used",
    });

    return { success: true, errorMessage: "" };
  }
}
