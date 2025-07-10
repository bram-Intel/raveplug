import { type NextRequest, NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import { sendTicketQRCode } from "@/lib/email-service";

export async function POST(req: NextRequest) {
  try {
    const { email, eventId, userId, ticketId } = await req.json();

    const convex = getConvexClient();

    // Get user tickets
    const tickets = await convex.query(api.events.getUserTickets, { userId });
    const latestTicket = tickets[tickets.length - 1];

    if (!latestTicket) {
      return NextResponse.json(
        { error: "No ticket found for user" },
        { status: 404 },
      );
    }

    // Get event details
    const event = await convex.query(api.events.getById, { eventId });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Format event date
    const eventDate = new Date(event.eventDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    // Send QR code email
    const result = await sendTicketQRCode({
      email,
      eventId,
      userId,
      ticketId,
      eventName: event.name,
      eventDate,
      eventVenue: event.venue?.name || "TBD",
      purchaseId: latestTicket._id,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: "Failed to send QR code email" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "QR code email sent successfully",
    });
  } catch (error) {
    console.error("Error in send-ticket-qr route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
