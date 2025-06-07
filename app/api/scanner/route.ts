import { NextRequest } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export async function PUT(req: NextRequest) {
    const args = await req.json();
    try {
        if (args.currentEventId !== args.ticketData.eventId) {
            return Response.json({
                success: false,
                errorMessage: `Ticket not for this event, ${args.currentEventId} != ${args.ticketData.eventId} ${args.ticketData.status} ${args.ticketData} `,
            });
        } else if (args.ticketData.status === "used") {
            return Response.json({
                success: false,
                errorMessage: "Ticket has been used",
            });
        } else {
            await fetchMutation(api.tickets.updatePurchaseStatus, {
                userId: args.ticketData.userId,
                purchaseId: args.ticketData.purchaseId as Id<"purchases">,
                status: "used",
            });
            return Response.json({ success: true });
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_e) {
        return Response.json({
            success: false,
            errorMessage: "Error scanning ticket. Try again.",
        });
    }
}
