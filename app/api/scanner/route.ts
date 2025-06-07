import { NextRequest } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export async function PUT(req: NextRequest) {
    const args = await req.json();
    try {
        await fetchMutation(api.tickets.updatePurchaseStatus, {
            userId: args.userId,
            purchaseId: args.purchaseId as Id<"purchases">,
            status: "used",
        });
        return Response.json({ success: true });
    } catch (e: unknown) {
        return Response.json({ success: false, errorMessage: e});
    }
}
