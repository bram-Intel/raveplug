"use client";

import { useState } from "react";
import {
  Calendar,
  MapPin,
  Info,
  CreditCard,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  PencilIcon,
  Check,
  Clock,
  OctagonXIcon,
  RefreshCw,
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import { useStorageUrl } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import { SignInButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { formatValue } from "@/lib/helper";
import { toast } from "sonner";
import { getConvexClient } from "@/lib/convex";
import Paystack from "@paystack/inline-js";

export default function EventDetailPage() {
  const [showAll, setShowAll] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const params = useParams();
  const { user } = useUser();
  const router = useRouter();
  const [selectedTicket, setSelectedTicket] = useState<Doc<"tickets"> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const userTicket = useQuery(api.purchases.getUserTicketForEvent, {
    eventId: params.id as Id<"events">,
    userId: user?.id ?? "",
  });
  const event = useQuery(api.events.getById, {
    eventId: params.id as Id<"events">,
  });
  const tickets = useQuery(api.tickets.getEventTickets, {
    eventId: event?._id as Id<"events">,
  });
  const availability = useQuery(api.events.getEventAvailability, {
    eventId: params.id as Id<"events">,
  });
  const imageUrl = useStorageUrl(event?.imageStorageId);

  if (!event || !availability) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 text-red-500 mx-auto mb-4 animate-spin" />
              <h2 className="text-2xl font-bold mb-2">Loading...</h2>
              <p className="text-gray-400">
                Please wait while we fetch the correct information.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pb-16 text-center">
        <div className="container-custom">
          <h2 className="text-2xl font-bold mb-4">Event Not Found</h2>
          <p className="mb-6">
            Sorry, the event you&apos;re looking for doesn&apos;t exist or has
            been removed.
          </p>
          <Link href="/events" className="btn btn-primary">
            Browse All Events
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = format(new Date(event.eventDate), "EEEE, MMMM d, yyyy");

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };
  const isPastEvent = event.eventDate < Date.now();

  const isEventOwner = user?.id === event?.userId;
  const eventID = event._id;

  const pubKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!;

  const handlePurchase = async (
    price: number | undefined,
    ticketId: Id<"tickets">,
  ) => {
    if (!user) return;
    if (!selectedTicket) {
      toast.error("Please select a ticket type");
      return;
    }

    const convex = getConvexClient();

    const event = await convex.query(api.events.getById, { eventId: eventID });
    if (!event) throw new Error("Event not found");

    if (price) {
      const email = await convex.query(api.users.getUserEmail, {
        userId: user.id,
      });

      const subAccountCode = await convex.query(
        api.users.getUsersPaystackAccountCode,
        {
          userId: event.userId, // Assuming this is the organizer or seller
        },
      );

      try {
        setIsLoading(true);
        const popup = new Paystack();
        popup.newTransaction({
          key: pubKey ?? "",
          email: email ?? "",
          transactionCharge: 50000,
          amount: price * 100,
          subaccountCode: subAccountCode ?? "",
          onSuccess: async (transaction) => {
            try {
              await convex.mutation(api.events.purchaseTicket, {
                eventId: eventID,
                userId: user.id,
                ticketId: ticketId,
                paymentInfo: {
                  paymentIntentId: transaction.reference as string,
                  amount: price ?? 0,
                },
              });

              await fetch("/api/email/", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  eventId: eventID,
                  userId: user.id,
                  ticketId: ticketId,
                  email: email
                }),
              });

              toast.success("Ticket purchase successful");
            } catch (error) {
              console.error("Error processing ticket purchase:", error);
              toast.error("Error processing ticket purchase:");
            }
          },
          onCancel: () => {
            toast.error("Transaction cancelled.");
          },
          onError: (error) => {
            console.log("error", error);
            toast.error("Error during transaction");
          },
        });
      } catch (error) {
        console.error("Error creating checkout session:", error);
        toast.error("Error creating transaction");
      } finally {
        setIsLoading(false);
      }
    } else {
      toast.error("Price is invalid");
    }
  };

  const renderTicketStatus = () => {
    if (!user) return null;

    if (isEventOwner) {
      return (
        <div className="mt-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/seller/events/${event._id}/edit`);
            }}
            className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200 shadow-sm flex items-center justify-center gap-2"
          >
            <PencilIcon className="w-5 h-5" />
            Edit Event
          </button>
        </div>
      );
    }

    if (userTicket) {
      return (
        <div className="mt-4 flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
          <div className="flex items-center">
            <Check className="w-5 h-5 text-green-600 mr-2" />
            <span className="text-green-700 font-medium">
              You have a ticket!
            </span>
          </div>
          <button
            onClick={() => router.push(`/tickets/${userTicket._id}`)}
            className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-full font-medium shadow-sm transition-colors duration-200 flex items-center gap-1"
          >
            View your ticket
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="pb-16">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-transparent h-80"></div>
        <div className="h-80 w-full overflow-hidden">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={event.name}
              fill
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </div>

      <div className="container-custom -mt-40 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-black border border-red-300 text-white rounded-xl shadow-soft p-6 mb-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">
                    {event.name}
                  </h1>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-primary-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{formattedDate}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-primary-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Time</p>
                    <p className="font-medium">{event.time}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-primary-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Venue</p>
                    <p className="font-medium">{event.venue.name}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">About This Event</h2>
                <div className={`text-gray-700 ${!showAll && "line-clamp-4"}`}>
                  <p>{event.description}</p>
                </div>
                {event.description.length > 200 && (
                  <button
                    onClick={() => setShowAll(!showAll)}
                    className="text-primary-600 font-medium mt-2 hover:underline flex items-center"
                  >
                    {showAll ? (
                      <>
                        <span>Show Less</span>
                        <ChevronUp className="ml-1 h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <span>Read More</span>
                        <ChevronDown className="ml-1 h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">
                  Venue Information
                </h2>
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div>
                    <h3 className="font-medium text-lg">{event.venue.name}</h3>
                    <p className="text-gray-600">
                      {event.venue.address}, {event.venue.city},{" "}
                      {event.venue.state} {event.venue.zipCode}
                    </p>
                  </div>
                  <Link
                    href={`https://maps.google.com/?q=${event.venue.address},${event.venue.city},${event.venue.state}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 md:mt-0 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 bg-secondary text-secondary-foreground hover:bg-secondary/85 focus:ring-gray-500;"
                  >
                    Get Directions
                  </Link>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-3">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-lg overflow-hidden"
                    >
                      <button
                        className="w-full flex justify-between items-center p-4 text-left font-medium hover:bg-gray-50 transition-colors"
                        onClick={() => toggleFaq(index)}
                      >
                        <span>{faq.question}</span>
                        {activeFaq === index ? (
                          <ChevronUp className="h-5 w-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-500" />
                        )}
                      </button>
                      <AnimatePresence>
                        {activeFaq === index && (
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            exit={{ height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 pt-0 text-gray-600 border-t border-gray-200">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-neutral-900 border border-red-300 text-white rounded-xl shadow-soft p-6 sticky top-24"
            >
              <h2 className="text-xl font-semibold mb-3">Tickets</h2>
              <h3 className="font-semibold mb-6">Select ticket to purchase</h3>

              <div className="space-y-4">
                {tickets?.map((ticket) => {
                  const available =
                    (ticket.totalQuantity || 0) - (ticket.soldQuantity || 0);
                  const isSelected = selectedTicket?._id === ticket._id;

                  return (
                    <div
                      key={ticket._id}
                      className={`border-red-300 border rounded-lg p-6 cursor-pointer transition-all ${
                        available === 0
                          ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
                          : isSelected
                            ? "border-secondary bg-primary/5"
                            : "border-gray-200 hover:border-primary/50"
                      }`}
                      onClick={() => available > 0 && setSelectedTicket(ticket)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-white">
                              {ticket.name}
                            </h3>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                ticket.type === "vip"
                                  ? "bg-purple-100 text-purple-800"
                                  : ticket.type === "premium"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-green-100 text-green-800"
                              }`}
                            >
                              {ticket.type}
                            </span>
                          </div>
                          <div className="text-sm text-white">
                            {available > 0 ? (
                              <span className="text-green-600">
                                Tickets available
                              </span>
                            ) : (
                              <span className="text-red-600">Sold out</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">
                            {`₦${formatValue((ticket.price ?? 0).toFixed(2))}`}
                          </div>
                          <div className="text-sm text-white">per ticket</div>
                        </div>
                      </div>

                      {isSelected && available > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-600">
                              Total:{" "}
                              {`₦${formatValue((ticket.price ?? 0).toFixed(2))}`}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {user ? (
                  <div>
                    {isEventOwner ? (
                      <div className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-neutral-700 text-white rounded-lg">
                        <OctagonXIcon className="w-5 h-5" />
                        <span>You cannot buy a ticket for your own event</span>
                      </div>
                    ) : isPastEvent ? (
                      <div className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-neutral-700 text-muted rounded-lg cursor-not-allowed">
                        <Clock className="w-5 h-5" />
                        <span>Event has ended</span>
                      </div>
                    ) : (
                      selectedTicket && (
                        <div className="pt-6 border-t">
                          <button
                            onClick={() =>
                              handlePurchase(
                                selectedTicket.price,
                                selectedTicket._id,
                              )
                            }
                            className="w-full bg-red-400 text-white py-4 rounded-lg font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isLoading
                              ? "Processing..."
                              : `Purchase Ticket - ₦${formatValue((selectedTicket.price ?? 0).toFixed(2))}`}
                          </button>
                        </div>
                      )
                    )}
                    <div onClick={(e) => e.stopPropagation()}>
                      {!isPastEvent && renderTicketStatus()}
                    </div>
                  </div>
                ) : (
                  <SignInButton>
                    <Button className="w-full bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg">
                      Sign in to buy tickets
                    </Button>
                  </SignInButton>
                )}
              </div>
              <div className="mb-6 mt-2"></div>
              <div className="text-sm text-gray-600">
                <div className="flex items-start mb-2">
                  <CreditCard className="h-4 w-4 mr-2 mt-0.5 text-gray-500" />
                  <span>
                    Secure checkout with all major credit cards and digital
                    payment methods.
                  </span>
                </div>
                <div className="flex items-start">
                  <Info className="h-4 w-4 mr-2 mt-0.5 text-gray-500" />
                  <span>
                    All ticket prices include service and facility fees.
                    Additional delivery fees may apply.
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-start text-sm text-gray-600">
                  <AlertCircle className="h-4 w-4 mr-2 mt-0.5 text-accent-500" />
                  <span>
                    Only purchase tickets from authorized platforms to ensure
                    validity.
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

const faqs = [
  {
    question: "Are there age restrictions for this event?",
    answer:
      "This event is open to all ages. However, attendees under 16 years must be accompanied by an adult (18+).",
  },
  {
    question: "What items are prohibited?",
    answer:
      "Prohibited items include: outside food and beverages, professional cameras, selfie sticks, large bags, and any dangerous items. Small purses and clear bags are allowed.",
  },
  {
    question: "Is there parking available at the venue?",
    answer:
      "Yes, the venue offers paid parking facilities. We recommend arriving early or using public transportation as parking spaces are limited.",
  },
];
