"use client";

import { motion } from "framer-motion";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import { Calendar, MapPin, Clock } from "lucide-react";
import { useStorageUrl } from "@/lib/utils";
import Image from "next/image";
import { formatValue } from "@/lib/helper";
import Link from "next/link";
import { format } from "date-fns";

export default function EventCard({
  eventId,
  featured = true,
}: {
  eventId: Id<"events">;
  featured?: boolean;
}) {
  const event = useQuery(api.events.getById, { eventId });
  const availability = useQuery(api.events.getEventAvailability, { eventId });
  const imageUrl = useStorageUrl(event?.imageStorageId);
  let formattedDate;
  if (event?.eventDate) {
    formattedDate = format(new Date(event?.eventDate), "EEE, MMM d, yyyy");
  }

  if (!event || !availability) {
    return null;
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className={`bg-white rounded-xl shadow-soft overflow-hidden transition-shadow hover:shadow-medium group ${featured ? "col-span-2 md:col-span-2" : "col-span-1"}`}
    >
      <Link href={`/events/${event._id}`} className="block h-full">
        <div className="relative">
          <div className="relative overflow-hidden aspect-[16/9]">
            {imageUrl && (
              <Image
                src={imageUrl}
                alt={event.name}
                fill
                priority
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/70"></div>
          </div>
          {featured && (
            <div className="absolute top-3 left-3">
              <span className="badge badge-primary bg-primary rounded-xl text-white px-3 py-1">
                Featured
              </span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="text-lg font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {event.name}
          </h3>
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <Calendar className="h-4 w-4 mr-1" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <Clock className="h-4 w-4 mr-1" />
            <span>Times</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 mb-4">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{event.location}</span>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <div className="">
                <span className="px-4 rounded-lg bg-green-200/90 text-black backdrop-blur-sm">
                  ₦{formatValue(event.price)}
                </span>
              </div>
            </div>
            <span className="text-blue-600 text-sm font-medium group-hover:underline">
              Get Tickets
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
