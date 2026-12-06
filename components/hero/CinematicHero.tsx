"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Plus,
  Radio,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import SearchBar from "@/components/SearchBar";
import HeroFallbackLite from "@/components/hero/HeroFallbackLite";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";
import { beatEngine } from "@/lib/beat-engine";

const RaveScene3D = dynamic(() => import("@/components/hero/RaveScene3D"), {
  ssr: false,
  loading: () => <HeroFallbackLite scrollProgress={0} />,
});

export default function CinematicHero() {
  const { tier, prefersReducedMotion, ready } = useDeviceCapabilities();

  const events = useQuery(api.events.get);
  const featuredTitles = useMemo(() => {
    if (!events) return [];
    return events
      .filter((e) => e.eventDate > Date.now())
      .slice(0, 4)
      .map((e) => e.name);
  }, [events]);

  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const smoothUiScrollRef = useRef(0);
  const gyroRef = useRef({ x: 0, y: 0 });

  // Zero-re-render DOM refs for buttery 60fps scroll & EQ animations
  const introHeadlineRef = useRef<HTMLDivElement>(null);
  const tunnelHeadlineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollStatusRef = useRef<HTMLSpanElement>(null);
  const eqBarsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const lastPhaseLabelRef = useRef("");

  const [audioOn, setAudioOn] = useState(false);
  const [webglCrashed, setWebglCrashed] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const isHeroVisibleRef = useRef(true);
  // Only used if WebGL is unavailable (fallback component)
  const [fallbackScroll, setFallbackScroll] = useState(0);

  const handleContextLost = useCallback(() => setWebglCrashed(true), []);

  // Pause WebGL + hero RAF completely when scrolled past the hero (eliminates zoom/scroll GPU lag!)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        isHeroVisibleRef.current = visible;
        setIsHeroVisible(visible);
      },
      { rootMargin: "120px 0px 120px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return beatEngine.subscribe(setAudioOn);
  }, []);

  // Track raw scroll target cleanly (passive listener, ZERO React setState!)
  useEffect(() => {
    const updateTarget = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const maxTravel = Math.max(
        1,
        sectionRef.current.offsetHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.max(0, Math.min(1, -rect.top / maxTravel));
    };

    updateTarget();
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
    };
  }, []);

  // Single 60fps requestAnimationFrame loop — automatically idles when hero is off-screen
  useEffect(() => {
    if (!isHeroVisible) return;
    const weights = [0.75, 1.0, 0.88, 0.94, 0.68];
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Exponential damping matching Three.js scene (zero glitch, silky on half-scroll)
      const alpha = 1 - Math.exp(-8.5 * dt);
      smoothUiScrollRef.current +=
        (scrollProgressRef.current - smoothUiScrollRef.current) * alpha;
      const p = prefersReducedMotion ? 0 : smoothUiScrollRef.current;

      // 1. Intro headline smoothly fades up & out while Search + CTAs remain anchored!
      if (introHeadlineRef.current) {
        const introOpacity = Math.max(0, Math.min(1, 1 - (p - 0.1) / 0.34));
        const introY = -p * 34;
        introHeadlineRef.current.style.opacity = introOpacity.toFixed(3);
        introHeadlineRef.current.style.transform = `translate3d(0, ${introY.toFixed(1)}px, 0)`;
        introHeadlineRef.current.style.pointerEvents =
          introOpacity < 0.1 ? "none" : "auto";
      }

      // 2. Tunnel headline glides cleanly into the exact upper headline slot (never overlaps CTAs!)
      if (tunnelHeadlineRef.current) {
        const tunnelOpacity = Math.max(0, Math.min(1, (p - 0.44) / 0.32));
        const tunnelY = (1 - tunnelOpacity) * 26;
        tunnelHeadlineRef.current.style.opacity = tunnelOpacity.toFixed(3);
        tunnelHeadlineRef.current.style.transform = `translate3d(0, ${tunnelY.toFixed(1)}px, 0)`;
      }

      // 3. GPU-composited progress bar scaleX
      if (progressBarRef.current) {
        const scale = Math.max(0.08, p);
        progressBarRef.current.style.transform = `scaleX(${scale.toFixed(3)})`;
      }

      // 4. Phase status text (only touches DOM when phase label changes)
      if (scrollStatusRef.current) {
        const nextLabel =
          p < 0.14
            ? "SCROLL TO TEAR PASS & ENTER"
            : p < 0.82
              ? "ENTERING CLUB TUNNEL"
              : "LINEUP UNLOCKED";
        if (nextLabel !== lastPhaseLabelRef.current) {
          lastPhaseLabelRef.current = nextLabel;
          scrollStatusRef.current.textContent = nextLabel;
        }
      }

      // 5. Real-time 5-bar Afrobeats EQ visualizer
      if (!prefersReducedMotion) {
        const energy = beatEngine.getBeatEnergy(now);
        for (let i = 0; i < eqBarsRef.current.length; i++) {
          const el = eqBarsRef.current[i];
          if (!el) continue;
          const src =
            i === 0 || i === 1
              ? energy.bass
              : i === 2 || i === 3
                ? energy.mid
                : energy.high;
          const h = Math.max(0.22, Math.min(1, src * weights[i] + 0.15));
          el.style.transform = `scaleY(${h.toFixed(2)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, isHeroVisible]);

  // Fallback scroll state only if WebGL is unavailable
  const useWebGL = ready && tier !== "lite" && !webglCrashed;
  useEffect(() => {
    if (useWebGL) return;
    const onScroll = () => setFallbackScroll(scrollProgressRef.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [useWebGL]);

  // Mobile gyroscope tilt for the holographic 3D ticket
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      gyroRef.current.x = Math.max(-1, Math.min(1, e.gamma / 30));
      gyroRef.current.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    };
    window.addEventListener("deviceorientation", handleOrientation, true);
    return () =>
      window.removeEventListener("deviceorientation", handleOrientation, true);
  }, []);

  const handleToggleAudio = async () => {
    await beatEngine.toggleAudio();
  };

  return (
    <section
      ref={sectionRef}
      className={
        prefersReducedMotion
          ? "relative min-h-screen w-full bg-[#050508]"
          : "relative h-[155vh] w-full bg-[#050508]"
      }
    >
      {/* Sticky Full-Viewport 3D Cinematic Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background 3D WebGL Stage (with silent hardware fallback if WebGL unsupported) */}
        <div className="absolute inset-0 z-0">
          {useWebGL ? (
            <RaveScene3D
              scrollProgressRef={scrollProgressRef}
              gyroRef={gyroRef}
              tier={tier}
              isVisible={isHeroVisible}
              featuredTitles={featuredTitles}
              onContextLost={handleContextLost}
            />
          ) : (
            <HeroFallbackLite scrollProgress={fallbackScroll} />
          )}
        </div>

        {/* Contrast Scrims for Crisp Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[#050508]/55 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#050508]/90 lg:via-[#050508]/45 lg:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#050508] via-[#050508]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#050508]/85 to-transparent"
        />

        {/* Foreground Editorial Hero Content */}
        <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-end sm:justify-center px-4 pt-24 pb-24 sm:pt-20 sm:pb-20 sm:px-6 lg:px-8">
          <div className="max-w-xl lg:max-w-[560px]">
            {/* Upper Headline Stack: Cross-fades cleanly between Arrival & Tunnel Flight */}
            <div className="relative">
              {/* Arrival Copy (fades out cleanly on scroll) */}
              <div
                ref={introHeadlineRef}
                className="will-change-[transform,opacity]"
              >
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#FF0A3C]/45 bg-[#0B0B14]/85 px-4 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(255,10,60,0.18)]"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF0A3C] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF0A3C]" />
                  </span>
                  <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                    NIGERIA&apos;S NO. 1 NIGHTLIFE PLUG
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.08 }}
                  className="font-display text-3xl font-black uppercase leading-[1.03] tracking-tight text-white sm:text-5xl xl:text-[3.8rem]"
                >
                  OWN THE{" "}
                  <span className="holo-text animate-shimmer-foil">NIGHT.</span>
                  <span className="mt-1.5 block text-lg font-bold tracking-normal text-white/85 sm:text-2xl xl:text-[1.85rem]">
                    INSTANT RAVE PASSES.
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.16 }}
                  className="mt-4 max-w-lg text-sm leading-relaxed text-[#B8B8CE] sm:text-base"
                >
                  Underground raves, sold-out concerts, and after-hours
                  festivals across Nigeria. Paystack-secured checkout with
                  cryptographic QR tickets straight to your inbox.
                </motion.p>
              </div>

              {/* Tunnel-Flight Copy (glides into the same upper slot as the 3D pass tears open) */}
              {!prefersReducedMotion && (
                <div
                  ref={tunnelHeadlineRef}
                  style={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 flex flex-col justify-end pb-2 will-change-[transform,opacity]"
                >
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#00F0FF]/45 bg-[#00F0FF]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#00F0FF] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00F0FF]" />
                    PASS VALIDATED // ENTERING STAGE
                  </span>
                  <p className="mt-3 font-display text-3xl font-black uppercase leading-[1.05] tracking-tight text-white sm:text-5xl">
                    STEP INTO THE{" "}
                    <span className="holo-text">LINEUP.</span>
                  </p>
                  <p className="mt-3 max-w-md text-sm text-[#C4C4DA] sm:text-base">
                    Search tonight&apos;s drops or jump straight into live
                    events below.
                  </p>
                </div>
              )}
            </div>

            {/* PERSISTENT Search Bar + Primary/Secondary CTAs (stays visible & clickable throughout tear animation!) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-5 max-w-lg"
            >
              <SearchBar variant="hero" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="mt-4 sm:mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
            >
              <Link
                href="/events"
                className="group relative inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-hidden rounded-full bg-gradient-to-r from-[#FF0A3C] via-[#FF2D95] to-[#FF0A3C] bg-[length:200%_auto] px-3.5 py-2.5 sm:px-6 sm:py-3 font-display text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-white shadow-[0_0_30px_rgba(255,10,60,0.45)] transition-all duration-300 hover:bg-right hover:shadow-[0_0_45px_rgba(255,45,149,0.65)]"
              >
                <span>Explore Events</span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href="/seller"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3.5 py-2.5 sm:px-5 sm:py-3 font-display text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-white/90 backdrop-blur-md transition-all duration-200 hover:border-[#00F0FF]/60 hover:bg-[#00F0FF]/10 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" />
                <span>Host Event</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Bottom Interactive Stage HUD Bar (Clean: Afro Pulse + Scroll Progress only) */}
        <div className="absolute inset-x-0 bottom-4 z-30 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rave-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
            {/* Left: Original 114 BPM Afrobeats Pulse Toggle */}
            <button
              type="button"
              onClick={handleToggleAudio}
              className={`group inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
                audioOn
                  ? "border-[#FF0A3C]/70 bg-[#FF0A3C]/20 text-white shadow-[0_0_20px_rgba(255,10,60,0.4)]"
                  : "border-white/10 bg-white/5 text-white/80 hover:border-white/25 hover:text-white"
              }`}
              aria-label={
                audioOn
                  ? "Mute Afrobeats stage pulse"
                  : "Play original Afrobeats stage pulse"
              }
            >
              {audioOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#FF0A3C]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-white/60" />
              )}
              <span>{audioOn ? "AFRO PULSE • LIVE" : "AFRO PULSE"}</span>
              {/* Real-time 5-bar EQ */}
              <span className="ml-1 flex h-3.5 items-end gap-[2px]">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      eqBarsRef.current[idx] = el;
                    }}
                    className={`h-full w-[2.5px] origin-bottom rounded-full transition-colors ${
                      audioOn
                        ? idx > 2
                          ? "bg-[#00F0FF]"
                          : "bg-[#FF0A3C]"
                        : "bg-white/40"
                    }`}
                    style={{ transform: "scaleY(0.35)" }}
                  />
                ))}
              </span>
            </button>

            {/* Right: Scroll-to-Tear Tunnel Progress */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/65">
                <Radio className="h-3.5 w-3.5 text-[#FF2D95]" />
                <span ref={scrollStatusRef}>SCROLL TO TEAR PASS &amp; ENTER</span>
              </div>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FF0A3C] via-[#FF2D95] to-[#00F0FF] will-change-transform"
                  style={{ transform: "scaleX(0.08)" }}
                />
              </div>
              <ChevronDown className="h-4 w-4 animate-bounce text-white/60" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
