"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useUser } from "@clerk/nextjs";
import TicketCard from "@/components/TicketCard";
import { RefreshCw,  TicketIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MyTicketsPage() {
  const { user } = useUser();
  const userPurchase = useQuery(api.tickets.getUserPurchases, {
    userId: user?.id ?? "",
  });

  if (!userPurchase) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 text-red-500 mx-auto mb-4 animate-spin" />
              <h2 className="text-2xl font-bold mb-2">
                Loading your tickets...
              </h2>
              <p className="text-gray-400">
                Please wait while we fetch your ticket information
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (userPurchase.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">My Tickets</h1>
              <p className="text-gray-400">
                Manage your event tickets and access codes
              </p>
            </div>
          </div>

          {/* Empty State */}
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="relative mb-8">
                <div className="w-32 h-32 bg-gray-900 rounded-full mx-auto flex items-center justify-center">
                  <TicketIcon className="h-16 w-16 text-gray-600" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">0</span>
                </div>
              </div>
              <h2 className="text-3xl font-bold mb-4">No Tickets Yet</h2>
              <p className="text-gray-400 mb-8">
                You haven&apos;t purchased any tickets yet. Discover amazing
                events and get your first ticket!
              </p>
              <div className="space-y-4">
                <Button
                  asChild
                  size="lg"
                  className="bg-red-600 hover:bg-red-700 w-full"
                >
                  <Link href="/events">Browse Events</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-gray-600 text-gray-300 w-full bg-transparent"
                >
                  <Link href="/search?q=trending">Trending Events</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const validTickets = userPurchase.filter((t) => t.status === "valid");
  const otherTickets = userPurchase.filter((t) => t.status !== "valid");

  const upcomingTickets = validTickets.filter(
    (t) => t.event && t.event.eventDate > Date.now(),
  );
  const pastTickets = validTickets.filter(
    (t) => t.event && t.event.eventDate <= Date.now(),
  );

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl md:text-4xl font-bold mb-2">My Tickets</h1>
            <p className="text-gray-400 text-sm">
              Manage your event tickets and access codes
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-500 mb-1">
                {upcomingTickets.length}
              </div>
              <div className="text-sm text-gray-400">Upcoming</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-500 mb-1">
                {pastTickets.length}
              </div>
              <div className="text-sm text-gray-400">Past Events</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-500 mb-1">
                {otherTickets.length}
              </div>
              <div className="text-sm text-gray-400">Other Status</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {userPurchase.length}
              </div>
              <div className="text-sm text-gray-400">Total Tickets</div>
            </CardContent>
          </Card>
        </div>

        {/* Tickets Tabs */}
        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gray-900 border-gray-800">
            <TabsTrigger
              value="upcoming"
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white"
            >
              Upcoming ({upcomingTickets.length})
            </TabsTrigger>
            <TabsTrigger
              value="past"
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white"
            >
              Past Events ({pastTickets.length})
            </TabsTrigger>
            <TabsTrigger
              value="other"
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white"
            >
              Other ({otherTickets.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-6">
            {upcomingTickets.length === 0 ? (
              <EmptySection
                title="No Upcoming Events"
                description="You don't have any tickets for upcoming events. Browse events to find your next rave!"
                actionText="Browse Events"
                actionHref="/events"
              />
            ) : (
              <div className="space-y-4">
                {upcomingTickets.map((ticket) => (
                  <TicketCard
                    key={ticket._id}
                    ticket={ticket.ticket ?? undefined}
                    event={ticket.event}
                    status={ticket.status as "valid" | "used" | "refunded" | "cancelled"}
                    purchaseId={ticket._id}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="mt-6">
            {pastTickets.length === 0 ? (
              <EmptySection
                title="No Past Events"
                description="You haven't attended any events yet. Your past tickets will appear here."
                actionText="Find Events"
                actionHref="/"
              />
            ) : (
              <div className="space-y-4">
                {pastTickets.map((ticket) => (
                  <TicketCard
                    key={ticket._id}
                    ticket={ticket.ticket ?? undefined}
                    event={ticket.event}
                    status={ticket.status as "valid" | "used" | "refunded" | "cancelled"}
                    purchaseId={ticket._id}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="other" className="mt-6">
            {otherTickets.length === 0 ? (
              <EmptySection
                title="No Other Tickets"
                description="You don't have any cancelled, refunded, or expired tickets."
                actionText="View All Tickets"
                actionHref="/tickets"
              />
            ) : (
              <div className="space-y-4">
                {otherTickets.map((ticket) => (
                  <TicketCard
                    key={ticket._id}
                    ticket={ticket.ticket ?? undefined}
                    event={ticket.event}
                    status={ticket.status as "valid" | "used" | "refunded" | "cancelled"}
                    purchaseId={ticket._id}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
const EmptySection = ({
  title,
  description,
  actionText,
  actionHref,
}: {
  title: string;
  description: string;
  actionText: string;
  actionHref: string;
}) => (
  <div className="text-center py-12">
    <div className="w-20 h-20 bg-gray-800 rounded-full mx-auto mb-4 flex items-center justify-center">
      <TicketIcon className="h-10 w-10 text-gray-600" />
    </div>
    <h3 className="text-xl font-bold mb-2 text-gray-300">{title}</h3>
    <p className="text-gray-500 mb-6">{description}</p>
    <Button
      asChild
      variant="outline"
      className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white bg-transparent"
    >
      <Link href={actionHref}>{actionText}</Link>
    </Button>
  </div>
);
