"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import EventCard from "./EventCard";
import Spinner from "./Spinner";
import { ArrowUpRight, CalendarClock, Ticket } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function UpcomingEvents() {
  const events = useQuery(api.events.get);

  if (!events) {
    return (
      <section className="relative bg-transparent py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-[300px] flex items-center justify-center">
          <Spinner />
        </div>
      </section>
    );
  }

  const upcomingEvents = events
    .filter((event) => event.eventDate > Date.now())
    .sort((a, b) => a.eventDate - b.eventDate)
    .slice(0, 6);

  return (
    <section className="relative bg-transparent pt-16 pb-28">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#00F0FF]">
              <CalendarClock className="h-3.5 w-3.5" />
              CHAPTER 04 — ON DECK
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
              UPCOMING <span className="text-[#FF0A3C]">LINEUP</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link
              href="/events"
              className="group inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all hover:bg-[#00F0FF]/15"
            >
              <span>See Full Calendar</span>
              <ArrowUpRight className="h-4 w-4 text-[#00F0FF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </motion.div>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((event, idx) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.48, delay: idx * 0.06 }}
                className={idx % 3 === 1 ? "lg:translate-y-8" : ""}
              >
                <EventCard eventId={event._id} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-white/[0.04] via-[#00F0FF]/[0.05] to-transparent p-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#00F0FF]/15">
              <Ticket className="h-7 w-7 text-[#00F0FF]" />
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              No Upcoming Events Yet
            </h3>
            <p className="mt-2 text-sm text-[#9A9AB4] max-w-md mx-auto">
              Fresh drops across Nigeria are loading up — or step behind the
              decks and launch your own event today.
            </p>
            <div className="mt-6">
              <Link
                href="/seller"
                className="inline-flex items-center gap-2 rounded-full bg-[#00F0FF]/15 px-7 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#00F0FF] hover:bg-[#00F0FF]/25"
              >
                Host an Event
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
