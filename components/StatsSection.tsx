"use client";

import { motion } from "framer-motion";

const stats = [
  { value: "1K+", label: "Active Ravers", accent: "#FF0A3C", offset: "md:translate-y-0" },
  { value: "15+", label: "Monthly Drops", accent: "#FF2D95", offset: "md:translate-y-8" },
  { value: "36+", label: "Cities Covered", accent: "#00F0FF", offset: "md:-translate-y-3" },
  { value: "24/7", label: "Live Gate Support", accent: "#FF0A3C", offset: "md:translate-y-6" },
];

export default function StatsSection() {
  return (
    <section className="relative bg-transparent py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Open Typographic Stage — no rectangular box cage */}
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-8">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className={`group flex flex-col items-center text-center ${stat.offset}`}
            >
              <span
                aria-hidden="true"
                className="mb-4 h-8 w-[1.5px] rounded-full opacity-70"
                style={{
                  background: `linear-gradient(to bottom, transparent, ${stat.accent})`,
                }}
              />
              <div
                className="font-display text-4xl sm:text-6xl font-black tracking-tight transition-transform duration-300 group-hover:scale-105"
                style={{ color: stat.accent }}
              >
                {stat.value}
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/75">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
