"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import EventCard from "./EventCard";
import Spinner from "./Spinner";
import { ArrowUpRight, Flame, Ticket } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function FeaturedEvents() {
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
    .sort((a, b) => a.eventDate - b.eventDate);

  const featuredEvents = upcomingEvents
    .filter((event) => event.featured === true)
    .sort((a, b) => a.eventDate - b.eventDate);

  return (
    <section className="relative bg-transparent py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#FF2D95]">
              <Flame className="h-3.5 w-3.5" />
              CHAPTER 02 — MAIN STAGE HEADLINERS
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
              FEATURED <span className="holo-text">DROPS</span>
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
              className="group inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all hover:bg-[#FF2D95]/20"
            >
              <span>View All</span>
              <ArrowUpRight className="h-4 w-4 text-[#FF2D95] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </motion.div>
        </div>

        {featuredEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event, idx) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={idx % 3 === 1 ? "lg:translate-y-8" : ""}
              >
                <EventCard eventId={event._id} spotlight={idx === 0} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-white/[0.04] via-[#FF0A3C]/[0.05] to-transparent p-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FF0A3C]/15">
              <Ticket className="h-7 w-7 text-[#FF0A3C]" />
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              New Headliners Dropping Soon
            </h3>
            <p className="mt-2 text-sm text-[#9A9AB4] max-w-md mx-auto">
              Our featured stage lineup is refreshing. Explore all live nights
              or launch your own rave now.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/events"
                className="rounded-full bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] px-7 py-3 font-display text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,10,60,0.4)]"
              >
                Browse Events
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
