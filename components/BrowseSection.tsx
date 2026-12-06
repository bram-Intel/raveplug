"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock, Flame, Ticket, TrendingUp } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const MARQUEE_TAGS = [
  "LAGOS NIGHTLIFE",
  "ABUJA AFTERHOURS",
  "INSTANT QR ENTRY",
  "PORT HARCOURT RAVES",
  "PAYSTACK VERIFIED",
  "SMART WAITLIST QUEUE",
  "VIP BACKSTAGE ACCESS",
  "ENUGU FESTIVALS",
];

export default function Browse() {
  const counts = useQuery(api.events.getBrowseCategoryCounts);

  const categories = [
    {
      num: "01",
      name: "All Events",
      subtitle: "Full nationwide lineup",
      count: counts?.all ?? 0,
      href: "/events",
      icon: Ticket,
      accent: "#FF0A3C",
      offsetClass: "lg:translate-y-0",
    },
    {
      num: "02",
      name: "Trending",
      subtitle: "Selling out right now",
      count: counts?.trending ?? 0,
      href: "/search?q=trending",
      icon: Flame,
      accent: "#FF2D95",
      offsetClass: "lg:translate-y-10",
    },
    {
      num: "03",
      name: "Happening Soon",
      subtitle: "This week's drops",
      count: counts?.soon ?? 0,
      href: "/search?q=soon",
      icon: Clock,
      accent: "#00F0FF",
      offsetClass: "lg:-translate-y-3",
    },
    {
      num: "04",
      name: "Popular",
      subtitle: "Crowd favorites",
      count: counts?.popular ?? 0,
      href: "/search?q=popular",
      icon: TrendingUp,
      accent: "#FF0A3C",
      offsetClass: "lg:translate-y-7",
    },
  ];

  return (
    <section className="relative bg-transparent pt-6 pb-28">
      {/* Angled Kinetic Neon Ribbon (breaks horizontal monotony cleanly) */}
      <div className="relative -mx-4 my-4 -rotate-1 overflow-hidden bg-gradient-to-r from-[#FF0A3C]/12 via-[#120818]/90 to-[#00F0FF]/12 py-3.5 backdrop-blur-md">
        <div className="flex w-max animate-marquee-x items-center gap-9 whitespace-nowrap">
          {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, idx) => (
            <div key={idx} className="flex items-center gap-9">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-white/80">
                {tag}
              </span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor:
                    idx % 3 === 0
                      ? "#FF0A3C"
                      : idx % 3 === 1
                        ? "#FF2D95"
                        : "#00F0FF",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Organic Staggered Editorial Channels */}
      <div className="relative mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col gap-5 sm:flex-row sm:items-end justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#00F0FF]">
              CHAPTER 01 — CHOOSE YOUR FREQUENCY
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
              CURATED <span className="text-[#FF0A3C]">CHANNELS</span>
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-white/[0.06] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all hover:bg-[#FF0A3C]/20 hover:text-white"
          >
            <span>Explore Full Lineup</span>
            <ArrowUpRight className="h-4 w-4 text-[#FF0A3C]" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={cat.offsetClass}
              >
                <Link
                  href={cat.href}
                  className="group relative flex h-full min-h-[175px] sm:min-h-[220px] flex-col justify-between overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] bg-gradient-to-b from-white/[0.05] to-transparent p-4 sm:p-7 transition-all duration-300 hover:-translate-y-1.5"
                >
                  {/* Soft Radial Aura on Hover (no harsh box borders) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(circle at 18% 18%, ${cat.accent}24, transparent 68%)`,
                    }}
                  />

                  {/* Oversized Ghost Index Numeral */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 top-0 font-display text-5xl sm:text-7xl font-black tracking-tighter text-white/[0.04] transition-transform duration-500 group-hover:scale-110 group-hover:text-white/[0.08]"
                  >
                    {cat.num}
                  </span>

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-[#050508]/75 shadow-lg"
                      style={{ color: cat.accent }}
                    >
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 text-white/35 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </div>

                  <div className="relative z-10 mt-6 sm:mt-10">
                    <h3 className="font-display text-sm sm:text-xl font-bold leading-snug text-white">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-[11px] sm:text-xs text-[#9A9AB4] line-clamp-2">
                      {cat.subtitle}
                    </p>
                    <div className="mt-3.5 sm:mt-5 inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#050508]/65 px-2.5 sm:px-3 py-1 font-mono text-[10px] sm:text-[11px] font-semibold text-white/85">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: cat.accent }}
                      />
                      <span>
                        {counts === undefined
                          ? "..."
                          : `${cat.count} ${cat.count === 1 ? "Event" : "Events"}`}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
