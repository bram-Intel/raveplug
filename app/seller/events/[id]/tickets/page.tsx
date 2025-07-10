"use client";

import { useParams } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import TicketManagement from "@/components/ManageTicketsForm";

export default function EditEventTicketsPage() {
  const params = useParams();
  const event = useQuery(api.events.getById, {
    eventId: params.id as Id<"events">,
  });

  if (!event) {
    console.log("no");
  }

  return (
    <div className="max-w-6xl pt-40 md:pt-24  mx-auto ">
      {event ? (
        <TicketManagement event={event} />
      ) : (
        <div className="bg-neutral-900 rounded-lg shadow-sm border p-12 text-center">
          <div className="text-6xl mb-4">🎫</div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No ticket types created yet
          </h3>
          <p className="text-white">
            Add ticket types to start selling for this event
          </p>
        </div>
      )}
    </div>
  );
}
