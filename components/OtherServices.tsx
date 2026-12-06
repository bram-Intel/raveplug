"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, Car, Megaphone } from "lucide-react";

const services = [
  {
    id: "bookARide",
    num: "01",
    tag: "CONCIERGE",
    name: "VIP Ride Booking",
    description:
      "Pull up in style and get home safe. Pre-scheduled event shuttles and private rides straight to the door.",
    icon: Car,
    accent: "#00F0FF",
  },
  {
    id: "manageEvents",
    num: "02",
    tag: "FOR ORGANIZERS",
    name: "Event Management & Promotion",
    description:
      "Full-stack production, crowd promotion, QR gate staffing, and sell-out nightlife campaigns.",
    icon: Megaphone,
    accent: "#FF0A3C",
  },
];

export default function OtherServices() {
  return (
    <section className="relative bg-transparent py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10 sm:mb-14 max-w-2xl"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#FF2D95]">
            CHAPTER 05 — BEYOND THE GATE
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-5xl font-black uppercase tracking-tight text-white">
            THE RAVE PLUG <span className="text-[#FF0A3C]">ECOSYSTEM</span>
          </h2>
        </motion.div>

        {/* Open Sculpted Editorial Passes — responsive stack on mobile, split-stage on desktop */}
        <div className="space-y-5 sm:space-y-6">
          {services.map((service, idx) => {
            const Icon = service.icon;
            const isSecond = idx === 1;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={isSecond ? "lg:pl-24" : "lg:pr-24"}
              >
                <Link
                  href="/services"
                  className="group relative flex flex-col gap-5 sm:gap-6 overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] bg-gradient-to-r from-white/[0.05] via-white/[0.025] to-transparent p-6 sm:p-10 md:flex-row md:items-center md:justify-between transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Ambient radial wash */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-55 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(55% 120% at ${isSecond ? "88%" : "12%"} 50%, ${service.accent}22, transparent 70%)`,
                    }}
                  />

                  <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5 min-w-0 flex-1">
                    {/* Mobile top row: Icon + ghost numeral side by side; Desktop: inline */}
                    <div className="flex items-center justify-between sm:justify-start sm:gap-5 flex-shrink-0">
                      <span className="hidden sm:inline font-display text-5xl lg:text-6xl font-black tracking-tighter text-white/10 group-hover:text-white/20 transition-colors">
                        {service.num}
                      </span>

                      <span
                        className="flex h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0 items-center justify-center rounded-full bg-[#050508]/85 shadow-lg"
                        style={{ color: service.accent }}
                      >
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                      </span>

                      <span className="sm:hidden font-display text-3xl font-black tracking-tighter text-white/15">
                        {service.num}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span
                        className="block font-mono text-[10px] font-bold uppercase tracking-[0.26em]"
                        style={{ color: service.accent }}
                      >
                        {service.tag}
                      </span>
                      <h3 className="mt-1 font-display text-lg sm:text-2xl font-bold leading-snug text-white break-words">
                        {service.name}
                      </h3>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#A4A4BD]">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <span className="relative z-10 inline-flex w-fit flex-shrink-0 items-center gap-2 rounded-full bg-white/[0.08] px-5 py-2.5 sm:px-6 sm:py-3 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all group-hover:bg-white group-hover:text-[#050508]">
                    <span>Request</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
