"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";

export default function VideoSection() {
  const { saveData, prefersReducedMotion } = useDeviceCapabilities();
  const shouldPlayVideo = !saveData && !prefersReducedMotion;

  return (
    <section className="relative my-6 sm:my-8 w-full overflow-hidden py-24 sm:py-40">
      {/* Full-Bleed Atmospheric Crowd Video — dissolves organically top & bottom into #050508 */}
      <div className="absolute inset-0">
        {shouldPlayVideo ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          >
            <source src="/rave-video.mp4" type="video/mp4" />
          </video>
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(ellipse at 30% 35%, rgba(255,10,60,0.34), transparent 58%), radial-gradient(ellipse at 75% 65%, rgba(0,240,255,0.22), transparent 58%), #050508",
            }}
          />
        )}

        {/* Deep feathered melts so there is ZERO boxy cutoff edge */}
        <div className="absolute inset-0 bg-[#050508]/62" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, rgba(255,10,60,0.24) 0%, transparent 45%, rgba(0,240,255,0.18) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-44"
          style={{
            background:
              "linear-gradient(to bottom, #050508 0%, rgba(5,5,8,0.8) 45%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(to top, #050508 0%, rgba(5,5,8,0.8) 45%, transparent 100%)",
          }}
        />
      </div>

      {/* Main Stage Copy */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.65 }}
        className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.34em] text-[#FF2D95]">
          CHAPTER 03 — INSIDE THE CROWD
        </p>
        <h2 className="mx-auto mt-4 max-w-4xl font-display text-4xl font-black uppercase leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl">
          RAVE THROUGH THE{" "}
          <span className="holo-text animate-shimmer-foil">NIGHT</span>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base text-[#D8D8EA] sm:text-lg">
          From warehouse basslines to rooftop sunsets — lock in verified passes
          in seconds and walk straight through the gate.
        </p>

        <div className="mt-9 flex justify-center">
          <Link
            href="/events"
            className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-display text-xs font-bold uppercase tracking-wider text-[#050508] transition-all hover:bg-[#00F0FF] hover:shadow-[0_0_32px_rgba(0,240,255,0.55)]"
          >
            <span>Grab Your Pass</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Floating Open Telemetry (zero dividing lines) */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-6 sm:gap-10">
          <div>
            <div className="font-display text-2xl sm:text-4xl font-black text-[#FF0A3C]">
              24/7
            </div>
            <div className="mt-1 font-mono text-[10px] sm:text-xs uppercase tracking-widest text-white/70">
              Live Ticketing
            </div>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-4xl font-black text-[#FF2D95]">
              &lt; 2s
            </div>
            <div className="mt-1 font-mono text-[10px] sm:text-xs uppercase tracking-widest text-white/70">
              QR Gate Scan
            </div>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-4xl font-black text-[#00F0FF]">
              100%
            </div>
            <div className="mt-1 font-mono text-[10px] sm:text-xs uppercase tracking-widest text-white/70">
              Verified Access
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
