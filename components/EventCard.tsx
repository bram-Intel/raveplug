"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Flame,
  Heart,
  MapPin,
  Ticket as TicketIcon,
} from "lucide-react";
import { useStorageUrl } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";

export default function EventCard({
  eventId,
  spotlight = false,
}: {
  eventId: Id<"events">;
  spotlight?: boolean;
}) {
  const event = useQuery(api.events.getById, { eventId });
  const availability = useQuery(api.events.getEventAvailability, { eventId });
  const tickets = useQuery(api.tickets.getEventTickets, { eventId });
  const imageUrl = useStorageUrl(event?.imageStorageId);
  const { user } = useUser();
  const { prefersReducedMotion, isTouch } = useDeviceCapabilities();

  const isSaved = useQuery(
    api.saved.checkIfSaved,
    user ? { userId: user.id, eventId } : "skip"
  );

  const saveEvent = useMutation(api.saved.saveEvent);
  const unsaveEvent = useMutation(api.saved.unsaveEvent);

  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  // 3D Tilt & Holographic Glare Tracking
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || isTouch || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 11,
      ry: (x - 0.5) * 11,
      gx: x * 100,
      gy: y * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  let formattedDate = "";
  let dayNum = "";
  let monthShort = "";
  if (event?.eventDate) {
    const d = new Date(event.eventDate);
    formattedDate = d.toLocaleDateString("en-NG", {
      timeZone: "Africa/Lagos",
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    dayNum = d.toLocaleDateString("en-NG", {
      timeZone: "Africa/Lagos",
      day: "2-digit",
    });
    monthShort = d
      .toLocaleDateString("en-NG", {
        timeZone: "Africa/Lagos",
        month: "short",
      })
      .toUpperCase();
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

  // Get lowest available ticket price
  const lowestPrice = tickets?.reduce((min, ticket) => {
    if (ticket.available === false) return min;
    const price = ticket.price || 0;
    return price < min ? price : min;
  }, Infinity);

  const priceDisplay =
    !tickets || tickets.length === 0
      ? null
      : lowestPrice === 0
        ? "FREE PASS"
        : lowestPrice === Infinity
          ? null
          : `₦${lowestPrice?.toLocaleString()}`;

  const isSoldOut = availability?.isSoldOut;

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
      const errorMessage =
        error instanceof Error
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
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.active
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : "perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: tilt.active
          ? "transform 80ms ease-out"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="group relative h-full rounded-2xl border border-white/10 bg-[#0B0B14] overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.6)] hover:border-[#FF0A3C]/50 hover:shadow-[0_20px_55px_rgba(255,10,60,0.22)]"
    >
      {/* Dynamic Holographic Glare Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(0, 240, 255, 0.16), rgba(255, 45, 149, 0.1) 35%, transparent 65%)`,
        }}
      />

      <Link href={`/events/${event._id}`} className="flex h-full flex-col">
        {/* Visual Flyer Stage */}
        <div className="relative">
          <div
            className={`relative overflow-hidden bg-[#0E0E18] ${
              spotlight ? "aspect-[16/10]" : "aspect-[16/10]"
            }`}
          >
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={event.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover w-full h-full transition-transform duration-700 ease-out group-hover:scale-110"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#19091A] via-[#0B0B14] to-[#081520]">
                <TicketIcon className="h-12 w-12 text-[#FF0A3C]/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/25 to-transparent" />
          </div>

          {/* Floating Date Ticket Stamp */}
          {dayNum && (
            <div className="absolute top-3 left-3 z-10 flex flex-col items-center rounded-xl border border-white/15 bg-[#050508]/85 px-3 py-1.5 backdrop-blur-md">
              <span className="font-mono text-[10px] font-bold tracking-widest text-[#FF0A3C]">
                {monthShort}
              </span>
              <span className="font-display text-lg font-black leading-none text-white">
                {dayNum}
              </span>
            </div>
          )}

          {/* Featured / Status Pill */}
          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
            {event.featured && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FF2D95]/60 bg-[#FF0A3C]/85 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md shadow-[0_0_16px_rgba(255,10,60,0.5)]">
                <Flame className="h-3 w-3" />
                Featured
              </span>
            )}
            {event.category && (
              <span className="rounded-full border border-white/15 bg-[#050508]/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white/85 backdrop-blur-md">
                {event.category}
              </span>
            )}
          </div>

          {/* Save Heart */}
          {user && (
            <button
              type="button"
              onClick={handleToggleSave}
              disabled={isTogglingFavorite}
              className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#050508]/70 backdrop-blur-md transition-all hover:border-[#FF0A3C]/60 hover:bg-[#050508]"
              aria-label={isSaved ? "Unsave event" : "Save event"}
            >
              <Heart
                className={`h-4 w-4 transition-all ${
                  isSaved
                    ? "fill-[#FF0A3C] text-[#FF0A3C] scale-110"
                    : "text-white/85 hover:text-[#FF0A3C]"
                }`}
              />
            </button>
          )}
        </div>

        {/* Ticket Body */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold leading-snug text-white line-clamp-2 transition-colors group-hover:text-[#FF2D95]">
              {event.name}
            </h3>

            <div className="mt-3.5 space-y-1.5 text-xs text-[#A5A5BE]">
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 flex-shrink-0 text-[#FF0A3C]" />
                <span>{formattedDate}</span>
                {event.time && (
                  <>
                    <span className="text-white/20">•</span>
                    <Clock className="h-3.5 w-3.5 flex-shrink-0 text-[#00F0FF]" />
                    <span>{formatWATTime(event.time)}</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-[#FF2D95]" />
                <span className="truncate">
                  {event.venue.name}, {event.venue.city || event.venue.location}
                </span>
              </div>
            </div>
          </div>

          {/* Perforated Ticket Stub Divider with Side Cutouts */}
          <div className="relative my-4 flex items-center">
            <span
              aria-hidden="true"
              className="absolute -left-7 h-5 w-5 rounded-full bg-[#050508] border border-white/10"
            />
            <div className="h-[2px] w-full ticket-perforation" />
            <span
              aria-hidden="true"
              className="absolute -right-7 h-5 w-5 rounded-full bg-[#050508] border border-white/10"
            />
          </div>

          {/* Stub Footer: Price & Action */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/45">
                {isSoldOut ? "STATUS" : "PASS FROM"}
              </p>
              {isSoldOut ? (
                <p className="font-mono text-sm font-bold text-[#FF0A3C]">
                  JOIN QUEUE
                </p>
              ) : priceDisplay ? (
                <p className="font-mono text-base font-bold text-[#00F0FF]">
                  {priceDisplay}
                </p>
              ) : (
                <p className="font-mono text-xs font-semibold text-white/75">
                  VIEW TIERS
                </p>
              )}
            </div>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-white transition-all duration-200 group-hover:border-[#FF0A3C] group-hover:bg-gradient-to-r group-hover:from-[#FF0A3C] group-hover:to-[#FF2D95] group-hover:shadow-[0_0_20px_rgba(255,10,60,0.45)]">
              <span>{isSoldOut ? "Waitlist" : "Get Pass"}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
