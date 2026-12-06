"use client";

import { Quote, Star } from "lucide-react";

const testimonials = [
  {
    name: "Alex M.",
    text: "Found the most incredible underground events through Rave Plug. Entry scan took literally two seconds.",
    rating: 5,
    location: "Abuja",
    role: "Raver",
  },
  {
    name: "Favour B.",
    text: "The curation is unmatched. Every weekend drop in Lagos hits different when you get early-bird alerts here.",
    rating: 5,
    location: "Lagos",
    role: "VIP Member",
  },
  {
    name: "DJ Mike",
    text: "Sold out our 800-cap warehouse show with zero fake tickets at the gate. Payouts hit cleanly via Paystack.",
    rating: 5,
    location: "Abuja",
    role: "Organizer",
  },
  {
    name: "Kelechi R.",
    text: "Never miss a good night anymore. Instant QR email plus the live waitlist saved me when VIP sold out.",
    rating: 5,
    location: "Port Harcourt",
    role: "Raver",
  },
  {
    name: "Idumas V.",
    text: "Cleanest ticket checkout in Nigeria and real VIP access without shady resellers.",
    rating: 5,
    location: "Enugu",
    role: "Attendee",
  },
];

export default function Reviews() {
  const track = [...testimonials, ...testimonials];

  return (
    <section className="relative bg-transparent py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-14 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#00F0FF]">
          CHAPTER 06 — VOICES FROM THE FLOOR
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
          WHAT <span className="text-[#FF2D95]">RAVERS</span> SAY
        </h2>
      </div>

      {/* Organic Slightly Angled Floating Quote Stream with Seamless Edge Feather */}
      <div
        className="relative w-full overflow-hidden py-6"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        <div className="-mx-12 -rotate-1">
          <div className="group flex">
            <div className="flex w-max animate-marquee-x gap-6 group-hover:[animation-play-state:paused]">
              {track.map((t, index) => (
                <article
                  key={index}
                  className="w-[320px] sm:w-[370px] flex-shrink-0 rounded-[2rem] bg-gradient-to-b from-white/[0.06] to-white/[0.015] p-7 backdrop-blur-md transition-colors hover:from-[#FF0A3C]/12"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 text-[#FF0A3C] fill-[#FF0A3C]"
                        />
                      ))}
                    </div>
                    <Quote className="h-4 w-4 text-white/20" />
                  </div>

                  <p className="text-sm leading-relaxed text-[#D8D8EA] mb-6">
                    &ldquo;{t.text}&rdquo;
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="font-display text-xs font-bold text-white">
                        {t.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#8E8EA8]">
                        {t.location}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#00F0FF]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#00F0FF]">
                      {t.role}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
