"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import {  SignInButton, useUser } from "@clerk/nextjs";
import TicketCard from "@/components/TicketCard";
import { Ticket } from "lucide-react";

export default function MyTicketsPage() {
  const { user } = useUser();
  const userPurchase = useQuery(api.tickets.getUserPurchases, {
    userId: user?.id ?? "",
  });

  if (!userPurchase) return null;

  const validTickets = userPurchase.filter((t) => t.status === "valid");
  const otherTickets = userPurchase.filter((t) => t.status !== "valid");

  const upcomingTickets = validTickets.filter(
    (t) => t.event && t.event.eventDate > Date.now(),
  );
  const pastTickets = validTickets.filter(
    (t) => t.event && t.event.eventDate <= Date.now(),
  );

  return (
    <div className="min-h-screen pt-40 md:pt-24 pb-16 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Tickets</h1>
            <p className="mt-2 text-gray-600">
              Manage and view all your tickets in one place
            </p>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-gray-600">
              <Ticket className="w-5 h-5" />
              <span className="font-medium">
                {userPurchase.length} Total Tickets
              </span>
            </div>
          </div>
        </div>

        {upcomingTickets.length > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Upcoming Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingTickets.map((ticket) => (
                <TicketCard
                  key={ticket._id}
                  event={ticket.event}
                  ticket={ticket.ticket ?? undefined}
                  status={ticket.status}
                  purchasedAt={ticket.purchasedAt}
                  purchaseId={ticket._id}
                />
              ))}
            </div>
          </div>
        )}

        {pastTickets.length > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Past Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastTickets.map((ticket) => (
                <TicketCard
                  key={ticket._id}
                  event={ticket.event}
                  ticket={ticket.ticket ?? undefined}
                  status={ticket.status}
                  purchasedAt={ticket.purchasedAt}
                  purchaseId={ticket._id}
                />
              ))}
            </div>
          </div>
        )}

        {otherTickets.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Other Tickets
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherTickets.map((ticket) => (
                <TicketCard
                  key={ticket._id}
                  event={ticket.event}
                  ticket={ticket.ticket ?? undefined}
                  status={ticket.status}
                  purchasedAt={ticket.purchasedAt}
                  purchaseId={ticket._id}
                />
              ))}
            </div>
          </div>
        )}

        {userPurchase.length === 0 && (
          <div className="text-center py-12">
            {!user?.id ? (
              <div className="space-y-4">
                <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">
                  Sign in to view you tickets
                </h3>
                <p className="text-gray-600 mt-1">
                  When you purchase tickets, they&apos;ll appear here
                </p>
                <div className="p-2 px-4 bg-primary text-primary-foreground shadow hover:bg-primary/90 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 ">
                  <SignInButton />
                </div>
              </div>
            ) : (
              <div>
                <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">
                  No tickets yet
                </h3>
                <p className="text-gray-600 mt-1">
                  When you purchase tickets, they&apos;ll appear here
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
