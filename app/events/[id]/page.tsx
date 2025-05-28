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
  Ticket,
  CircleArrowRight,
  LoaderCircle,
  PencilIcon,
  Check,
  XCircle,
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import { useStorageUrl } from "@/lib/utils";
import Spinner from "@/components/Spinner";
import Link from "next/link";
import Image from "next/image";
import { SignInButton, useUser } from "@clerk/nextjs";
import JoinQueue from "@/components/JoinQueue";
import { Button } from "@/components/ui/button";
import PurchaseTicket from "@/components/PurchaseTicket";
import { formatValue } from "@/lib/helper";

export default function EventDetailPage() {
  const [showAll, setShowAll] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const params = useParams();
  const { user } = useUser();
  const router = useRouter();
  const userTicket = useQuery(api.tickets.getUserTicketForEvent, {
    eventId: params.id as Id<"events">,
    userId: user?.id ?? "",
  });
  const event = useQuery(api.events.getById, {
    eventId: params.id as Id<"events">,
  });
  const availability = useQuery(api.events.getEventAvailability, {
    eventId: params.id as Id<"events">,
  });
  const imageUrl = useStorageUrl(event?.imageStorageId);
  const queuePosition = useQuery(api.waitingList.getQueuePosition, {
    eventId: params.id as Id<"events">,
    userId: user?.id ?? "",
  });

  if (!event || !availability) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-40 md:pt-24 pb-16 text-center">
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

  const renderQueuePosition = () => {
    if (!queuePosition || queuePosition.status !== "waiting") return null;

    if (availability.purchasedCount >= availability.totalTickets) {
      return (
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <Ticket className="w-5 h-5 text-gray-400 mr-2" />
            <span className="text-gray-600">Event is sold out</span>
          </div>
        </div>
      );
    }

    if (queuePosition.position === 2) {
      return (
        <div className="flex flex-col lg:flex-row items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
          <div className="flex items-center">
            <CircleArrowRight className="w-5 h-5 text-amber-500 mr-2" />
            <span className="text-amber-700 font-medium">
              You&apos;re next in line! (Queue position:{" "}
              {queuePosition.position})
            </span>
          </div>
          <div className="flex items-center">
            <LoaderCircle className="w-4 h-4 mr-1 animate-spin text-amber-500" />
            <span className="text-amber-600 text-sm">Waiting for ticket</span>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
        <div className="flex items-center">
          <LoaderCircle className="w-4 h-4 mr-2 animate-spin text-blue-500" />
          <span className="text-blue-700">Queue position</span>
        </div>
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
          #{queuePosition.position}
        </span>
      </div>
    );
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

    if (queuePosition) {
      return (
        <div className="mt-4">
          {queuePosition.status === "offered" && (
            <PurchaseTicket eventId={event._id} />
          )}
          {renderQueuePosition()}
          {queuePosition.status === "expired" && (
            <div className="p-3 bg-red-50 rounded-lg border border-red-100">
              <span className="text-red-700 font-medium flex items-center">
                <XCircle className="w-5 h-5 mr-2" />
                Offer expired
              </span>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="pt-40 md:pt-24 pb-16">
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
              className="bg-white rounded-xl shadow-soft p-6 mb-8"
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
                  <MapPin className="h-5 w-5 text-primary-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Venue</p>
                    <p className="font-medium">{event.location}</p>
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
                    <h3 className="font-medium text-lg">{event.location}</h3>
                    <p className="text-gray-600">
                      {event.location}, {event.location}
                    </p>
                  </div>
                  <Link
                    href={`https://maps.google.com/?q=${event.location},${event.location},${event.location}`}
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
              className="bg-white rounded-xl shadow-soft p-6 sticky top-24"
            >
              <h2 className="text-xl font-semibold mb-6">Tickets</h2>
              <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-lg">
                    ₦{formatValue(event.price)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    {availability.isSoldOut ? "Sold Out" : "Available"}
                  </span>
                </div>
              </div>
              <div className="mb-6 mt-2">
                {user ? (
                  <div>
                    <JoinQueue
                      eventId={params.id as Id<"events">}
                      userId={user.id}
                    />
                    <div onClick={(e) => e.stopPropagation()}>
                      {!isPastEvent && renderTicketStatus()}
                    </div>
                  </div>
                ) : (
                  <SignInButton>
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg">
                      Sign in to buy tickets
                    </Button>
                  </SignInButton>
                )}
              </div>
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
    question: "What's the refund policy?",
    answer:
      "Tickets can be refunded up to 14 days before the event date. After that, tickets are non-refundable but can be resold through our official resale platform.",
  },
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
  {
    question: "Can I transfer my tickets to someone else?",
    answer:
      "Yes, tickets can be transferred to another person through your account up to 24 hours before the event.",
  },
];
