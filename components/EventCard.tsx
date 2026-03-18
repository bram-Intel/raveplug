"use client";

import { motion } from "framer-motion";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import { Calendar, MapPin, Clock, Heart, DollarSign } from "lucide-react";
import { useStorageUrl } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import { toast } from "sonner";

export default function EventCard({ eventId }: { eventId: Id<"events"> }) {
  const event = useQuery(api.events.getById, { eventId });
  const availability = useQuery(api.events.getEventAvailability, { eventId });
  const tickets = useQuery(api.tickets.getEventTickets, { eventId });
  const imageUrl = useStorageUrl(event?.imageStorageId);
  const { user } = useUser();

  const isSaved = useQuery(
    api.saved.checkIfSaved,
    user ? { userId: user.id, eventId } : "skip"
  );

  const saveEvent = useMutation(api.saved.saveEvent);
  const unsaveEvent = useMutation(api.saved.unsaveEvent);

  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  let formattedDate;
  if (event?.eventDate) {
    formattedDate = new Date(event.eventDate).toLocaleDateString("en-NG", {
      timeZone: "Africa/Lagos",
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatWATTime(timeStr: string): string {
    if (!timeStr) return "";
    const [hoursStr, minutesStr] = timeStr.split(":");
    const hours = parseInt(hoursStr);
    const minutes = minutesStr || "00";
    const period = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${period} WAT`;
  }

  // Get lowest ticket price
  const lowestPrice = tickets?.reduce((min, ticket) => {
    if (ticket.available === false) return min;
    const price = ticket.price || 0;
    return price < min ? price : min;
  }, Infinity);

  const priceDisplay = !tickets || tickets.length === 0
    ? null
    : lowestPrice === 0
    ? "Free"
    : lowestPrice === Infinity
    ? null
    : `From ₦${lowestPrice?.toLocaleString()}`;

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Please sign in to save events");
      return;
    }

    setIsTogglingFavorite(true);
    try {
      if (isSaved) {
        await unsaveEvent({ userId: user.id, eventId });
        toast.success("Event removed from saved");
      } else {
        await saveEvent({ userId: user.id, eventId });
        toast.success("Event saved!");
      }
    } catch (error: unknown) {
      // Show specific error message if available
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to update saved status. Please try again.";
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  if (!event || !availability) {
    return null;
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className={`bg-black text-white border-red-400 rounded-xl shadow-soft border overflow-hidden transition-shadow hover:shadow-medium group ${event.featured ? "col-span-2 md:col-span-2" : "col-span-1"}`}
    >
      <Link href={`/events/${event._id}`} className="block h-full">
        <div className="relative">
          <div className="relative overflow-hidden aspect-[16/9]">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={event.name}
                fill
                priority
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <Image
                src="/file.svg"
                alt={event.name}
                fill
                priority
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/70"></div>
          </div>
          {event.featured && (
            <div className="absolute top-3 left-3">
              <span className="bg-red-100 rounded-xl text-black px-3 py-1 text-sm font-semibold">
                Featured
              </span>
            </div>
          )}
          {user && (
            <button
              onClick={handleToggleSave}
              disabled={isTogglingFavorite}
              className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 rounded-full transition-all duration-200 backdrop-blur-sm z-10"
              aria-label={isSaved ? "Unsave event" : "Save event"}
            >
              <Heart
                className={`h-5 w-5 transition-all ${
                  isSaved
                    ? "fill-red-500 text-red-500"
                    : "text-white hover:text-red-500"
                }`}
              />
            </button>
          )}
        </div>
        <div className="p-4">
          <h3 className="text-lg text-red-50 font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {event.name}
          </h3>
          <div className="flex items-center text-sm text-red-100 mb-2">
            <Calendar className="h-4 w-4 mr-1" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center text-sm text-red-100  mb-2">
            <Clock className="h-4 w-4 mr-1" />
            <span>{formatWATTime(event.time)}</span>
          </div>
          <div className="flex items-center text-sm text-red-100 mb-2">
            <MapPin className="h-4 w-4 mr-1" />
            <span>
              {event.venue.name}, {event.venue.location}
            </span>
          </div>
          {priceDisplay && (
            <div className="flex items-center text-sm text-green-400 mb-4 font-semibold">
              <DollarSign className="h-4 w-4 mr-1" />
              <span>{priceDisplay}</span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-red-400 group-hover:text-blue-600 text-sm font-medium group-hover:underline">
              Get Tickets
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
