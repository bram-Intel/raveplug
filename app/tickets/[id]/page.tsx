"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useUser } from "@clerk/nextjs";
import { useParams } from "next/navigation";
import Ticket from "@/components/Ticket";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  Mail,
  XCircle,
  Info,
} from "lucide-react";

export default function TicketPage() {
  const params = useParams();
  const { user } = useUser();

  const userPurchase = useQuery(api.tickets.getUserPurchases, {
    userId: user?.id ?? "",
  });

  // Loading state
  if (userPurchase === undefined) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Loading Header */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-6 h-6 bg-gray-800 rounded animate-pulse"></div>
                <div className="w-32 h-4 bg-gray-800 rounded animate-pulse"></div>
              </div>
              <div className="w-64 h-8 bg-gray-800 rounded animate-pulse mb-2"></div>
              <div className="w-48 h-4 bg-gray-800 rounded animate-pulse"></div>
            </div>

            {/* Loading Content */}
            <div className="space-y-6">
              <div className="h-48 bg-gray-900 rounded-lg animate-pulse"></div>
              <div className="h-96 bg-gray-900 rounded-lg animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const ticket = userPurchase?.filter((t) => t._id === params.id);

  // Error states
  if (!ticket || ticket.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h1 className="text-3xl font-bold mb-2">Ticket Not Found</h1>
                <p className="text-gray-400 mb-6">
                  The ticket you&apos;re looking for doesn&apos;t exist or you
                  don&apos;t have access to it.
                </p>
                <Button asChild className="bg-red-600 hover:bg-red-700">
                  <Link href="/tickets">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to My Tickets
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!ticket[0].event) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <AlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                <h1 className="text-3xl font-bold mb-2">
                  Event Information Missing
                </h1>
                <p className="text-gray-400 mb-6">
                  This ticket exists but the event information is not available.
                </p>
                <Button asChild className="bg-red-600 hover:bg-red-700">
                  <Link href="/tickets">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to My Tickets
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const ticketData = ticket[0];
  const event = ticketData.event;
  if (!event) return;
  const isCancelled = event.is_cancelled;
  const isPastEvent = new Date(event.eventDate) < new Date();

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Navigation */}
          <div className="mb-8">
            <Button
              asChild
              variant="ghost"
              className="text-gray-300 hover:text-white hover:bg-gray-800 mb-6"
            >
              <Link href="/tickets">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to My Tickets
              </Link>
            </Button>

            {/* Event Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-gray-900 to-black border border-gray-800">
              <div className="relative p-8">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-2">
                    {isCancelled ? (
                      <Badge className="bg-red-600 text-white">
                        <XCircle className="w-3 h-3 mr-1" />
                        Cancelled
                      </Badge>
                    ) : isPastEvent ? (
                      <Badge className="bg-blue-600 text-white">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Completed
                      </Badge>
                    ) : (
                      <Badge className="bg-green-600 text-white">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Valid
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 text-gray-300">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-semibold">
                        {formatDate(event.eventDate)}
                      </p>
                      <p className="text-sm text-gray-400">
                        {formatTime(event.eventDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-semibold">
                        {event.venue?.name || "Venue"}
                      </p>
                      <p className="text-sm text-gray-400">
                        {event.venue?.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-semibold">Purchased</p>
                      <p className="text-sm text-gray-400">
                        {new Date(ticketData.purchasedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status Alert */}
          {isCancelled && (
            <Card className="mb-8 bg-red-900/20 border-red-500/30">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-400 mb-2">
                      Event Cancelled
                    </h3>
                    <p className="text-gray-300 mb-4">
                      This event has been cancelled by the organizer. A refund
                      will be processed automatically if it hasn&apos;t been
                      already. You should receive your refund within 5-7
                      business days.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Contact Support
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ticket Display */}
          <Card className="mb-8 bg-gray-900 border-gray-800">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Your Ticket</h2>
              </div>
              <Ticket purchaseId={ticketData._id} />
            </CardContent>
          </Card>

          {/* Additional Information */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Ticket Details */}
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="p-6 text-white">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-red-500" />
                  Ticket Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ticket ID:</span>
                    <span className="font-mono text-sm">{ticketData._id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Type:</span>
                    <span>
                      {ticketData.ticket?.type || "General Admission"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Price:</span>
                    <span className="font-semibold">
                      ${ticketData.ticket?.price || "0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status:</span>
                    <span
                      className={`font-semibold ${
                        isCancelled
                          ? "text-red-400"
                          : isPastEvent
                            ? "text-blue-400"
                            : "text-green-400"
                      }`}
                    >
                      {isCancelled
                        ? "Cancelled"
                        : isPastEvent
                          ? "Used"
                          : "Valid"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Support Information */}
            <Card
              className={`${isCancelled ? "bg-red-900/20 border-red-500/30" : "bg-blue-900/20 border-blue-500/30"}`}
            >
              <CardContent className="p-6">
                <h3
                  className={`text-lg font-semibold mb-4 flex items-center gap-2 ${
                    isCancelled ? "text-red-400" : "text-blue-400"
                  }`}
                >
                  <Mail className="w-5 h-5" />
                  Need Help?
                </h3>
                <p className="text-gray-300 mb-4">
                  {isCancelled
                    ? "For questions about refunds or cancellations, our support team is here to help."
                    : "If you have any issues with your ticket or need assistance, don't hesitate to reach out."}
                </p>
                <div className="space-y-2 text-sm text-gray-400 mb-4">
                  <p>📧 raveplugng@gmail.com</p>
                  <p>📱 Available 24/7</p>
                  <p>⚡ Average response time: 2 hours</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Event Guidelines */}
          {!isCancelled && !isPastEvent && (
            <Card className="mt-6 bg-gray-900 border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 text-green-400">
                  Event Guidelines
                </h3>
                <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-300">
                  <div>
                    <h4 className="font-semibold mb-2">What to Bring:</h4>
                    <ul className="space-y-1 text-gray-400">
                      <li>• Valid photo ID</li>
                      <li>• This ticket (digital or printed)</li>
                      <li>• Comfortable dancing shoes</li>
                      <li>• Positive vibes!</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Important Notes:</h4>
                    <ul className="space-y-1 text-gray-400">
                      <li>• Arrive early to avoid queues</li>
                      <li>• No outside food or drinks</li>
                      <li>• Age restrictions may apply</li>
                      <li>• Follow venue safety guidelines</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
