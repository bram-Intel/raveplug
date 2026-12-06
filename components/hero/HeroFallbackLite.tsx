"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { QrCode } from "lucide-react";

interface HeroFallbackLiteProps {
  scrollProgress: number;
}

/**
 * Adaptive Lightweight / Mobile / Reduced-Motion Fallback
 * Zero WebGL: delivers a tactile CSS 3D holographic ticket with mouse/touch tilt,
 * scroll-driven ticket tear, neon tunnel grid, and sweeping CSS stage lasers.
 */
export default function HeroFallbackLite({
  scrollProgress,
}: HeroFallbackLiteProps) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), {
    stiffness: 160,
    damping: 20,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), {
    stiffness: 160,
    damping: 20,
  });

  const [isPointerEnabled, setIsPointerEnabled] = useState(false);

  useEffect(() => {
    setIsPointerEnabled(true);
    const handleMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [mx, my]);

  const tear = Math.max(0, Math.min(1, (scrollProgress - 0.15) / 0.55));

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050508]">
      {/* Animated Neon Tunnel Perspective Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at 70% 45%, rgba(255,10,60,0.22) 0%, rgba(255,45,149,0.12) 32%, rgba(0,240,255,0.08) 58%, #050508 82%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rave-grid-bg opacity-50"
        style={{
          transform: `perspective(700px) rotateX(55deg) translateY(${scrollProgress * 80}px) scale(1.4)`,
          transformOrigin: "center 65%",
        }}
      />

      {/* Sweeping CSS Stage Laser Cones */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-[12%] h-[120vh] w-[28vw] origin-top animate-laser-sweep opacity-50 blur-2xl"
        style={{
          background:
            "conic-gradient(from 170deg at 50% 0%, transparent 0deg, rgba(255,10,60,0.35) 12deg, transparent 26deg)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-[14%] h-[120vh] w-[28vw] origin-top animate-laser-sweep opacity-45 blur-2xl"
        style={{
          animationDelay: "-3.2s",
          background:
            "conic-gradient(from 170deg at 50% 0%, transparent 0deg, rgba(0,240,255,0.32) 12deg, transparent 26deg)",
        }}
      />

      {/* Holographic CSS 3D Ticket (positioned right on desktop, softly behind on mobile) */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-[7vw]">
        <motion.div
          style={{
            perspective: 1100,
            rotateX: isPointerEnabled ? rotateX : 0,
            rotateY: isPointerEnabled ? rotateY : 0,
          }}
          className="relative flex items-stretch scale-[0.72] sm:scale-90 lg:scale-100 opacity-50 lg:opacity-95"
        >
          {/* Main Pass */}
          <div
            style={{
              transform: `translateX(${-tear * 65}px) rotate(${-tear * 6}deg)`,
              transition: "transform 120ms linear",
            }}
            className="relative w-[300px] sm:w-[340px] rounded-l-2xl border border-white/15 bg-gradient-to-br from-[#120A19] via-[#0B0B14] to-[#08101C] p-6 shadow-[0_0_50px_rgba(255,10,60,0.28)] overflow-hidden"
          >
            <div className="absolute inset-0 holo-foil-bg animate-shimmer-foil opacity-40 mix-blend-screen" />
            <div className="relative z-10 flex flex-col justify-between h-[196px]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded border border-[#FF0A3C]/60 bg-[#FF0A3C]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF0A3C]" />
                  VIP ALL-ACCESS
                </span>
                <span className="font-mono text-[10px] tracking-widest text-[#00F0FF]">
                  INSTANT QR
                </span>
              </div>

              <div>
                <p className="font-display text-2xl font-black tracking-tight text-white">
                  RAVE PLUG
                </p>
                <p className="mt-1 font-mono text-[11px] tracking-[0.2em] text-[#FF2D95]">
                  LAGOS • ABUJA • PH
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-white/70">
                <span>GATE: BACKSTAGE</span>
                <span className="text-white">#RP-0094-NG</span>
              </div>
            </div>
          </div>

          {/* Perforation seam */}
          <div className="relative w-[2px] border-l-2 border-dashed border-[#00F0FF]/60" />

          {/* Detachable Stub */}
          <div
            style={{
              transform: `translateX(${tear * 72}px) translateY(${tear * 24}px) rotate(${tear * 14}deg)`,
              transition: "transform 120ms linear",
            }}
            className="relative flex w-[112px] flex-col items-center justify-between rounded-r-2xl border border-l-0 border-white/15 bg-gradient-to-b from-[#150B1F] to-[#070B14] p-4 shadow-[0_0_40px_rgba(0,240,255,0.2)]"
          >
            <span className="font-mono text-[9px] font-bold tracking-widest text-[#FF0A3C]">
              ADMIT ONE
            </span>
            <div className="rounded-lg bg-white p-2 text-black">
              <QrCode className="h-14 w-14" />
            </div>
            <span className="font-mono text-[9px] tracking-widest text-[#00F0FF]">
              SCAN GATE
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
