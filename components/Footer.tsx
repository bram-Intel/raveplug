"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  ChevronUp,
  MapPin,
  ShieldCheck,
  Ticket,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import {
  faSnapchat,
  faTiktok,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";
import { beatEngine } from "@/lib/beat-engine";

const QUICK_ROUTES = [
  { label: "All Events", href: "/events", accent: "#FF0A3C" },
  { label: "My Tickets", href: "/tickets", accent: "#FF2D95" },
  { label: "Saved", href: "/saved", accent: "#00F0FF" },
  { label: "Host Event", href: "/seller", accent: "#FF0A3C" },
  { label: "Services", href: "/services", accent: "#00F0FF" },
];

const CITIES = ["Lagos", "Abuja", "Port Harcourt", "Enugu"];

/**
 * Rave Plug Backstage Floating Bottom Dock Footer
 * - Stays hidden while exploring the journey, glides smoothly up at the bottom
 * - Expands into a perforated VIP Backstage Pass & Nightlife Deck cleanly on both desktop and 360px phones
 */
export function SiteFooter() {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const eqRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    return beatEngine.subscribe(setAudioOn);
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    let rafId = 0;
    const weights = [0.75, 1.0, 0.85, 0.95, 0.7];
    const loop = (now: number) => {
      const e = beatEngine.getBeatEnergy(now);
      eqRefs.current.forEach((el, i) => {
        if (!el) return;
        const src = i < 2 ? e.bass : i < 4 ? e.mid : e.high;
        const h = Math.max(0.22, Math.min(1, src * weights[i] + 0.15));
        el.style.transform = `scaleY(${h.toFixed(2)})`;
      });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isExpanded]);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;

      if (
        documentHeight <= windowHeight + 60 ||
        windowHeight + scrollTop >= documentHeight - 190
      ) {
        setIsAtBottom(true);
      } else {
        setIsAtBottom(false);
        setIsExpanded(false);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(handleScroll);
      }
    };

    handleScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/scanner")) {
    return null;
  }

  const handleBackToTop = () => {
    setIsExpanded(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-40">
      {/* Tap-outside scrim on mobile when dock is expanded */}
      {isExpanded && (
        <div
          aria-hidden="true"
          onClick={() => setIsExpanded(false)}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] md:hidden"
        />
      )}

      <div
        className={`fixed bottom-0 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-out ${
          isAtBottom
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div
          onMouseEnter={() => {
            if (typeof window !== "undefined" && window.innerWidth >= 768) {
              setIsExpanded(true);
            }
          }}
          onMouseLeave={() => {
            if (typeof window !== "undefined" && window.innerWidth >= 768) {
              setIsExpanded(false);
            }
          }}
          className={`relative overflow-hidden bg-[#090912]/96 backdrop-blur-2xl border border-white/15 border-b-0 shadow-[0_-18px_65px_rgba(255,10,60,0.24)] transition-all duration-300 ease-out origin-bottom ${
            isExpanded
              ? "w-[94vw] max-w-5xl rounded-t-[1.75rem] sm:rounded-t-[2rem] p-4 sm:p-7 max-h-[88vh] overflow-y-auto scrollbar-hide"
              : "w-auto max-w-[92vw] rounded-t-2xl px-4 sm:px-5 py-2.5 cursor-pointer"
          }`}
          suppressHydrationWarning
        >
          {/* Top Holographic Neon Edge Strip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF0A3C] via-[#FF2D95] to-[#00F0FF]"
          />

          {/* Subtle Ambient Radial Wash Inside Expanded Pass */}
          {isExpanded && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(45% 80% at 10% 15%, rgba(255,10,60,0.16), transparent 70%), radial-gradient(40% 80% at 92% 85%, rgba(0,240,255,0.12), transparent 70%)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -bottom-6 right-8 font-display text-[7.5rem] font-black uppercase tracking-tighter text-white/[0.025] leading-none hidden md:block"
              >
                RAVE PLUG
              </span>
            </>
          )}

          {/* Collapsed Single-Line VIP Wristband Trigger */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="relative z-10 w-full flex items-center justify-between gap-5 sm:gap-10 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            <div className="flex items-center gap-2 shrink-0">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF0A3C] via-[#FF2D95] to-[#00F0FF] p-[1px]">
                <span className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#080810]">
                  <Ticket className="h-3.5 w-3.5 text-[#FF0A3C]" />
                </span>
              </span>
              <span className="font-display font-black text-[13px] tracking-wider text-white">
                RAVE<span className="text-[#FF0A3C]">PLUG</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#FF0A3C]/15 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#FF2D95]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF0A3C]" />
                BACKSTAGE
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#00F0FF] shrink-0">
              <span className="hidden sm:inline">
                {isExpanded ? "Close Pass" : "Open Backstage"}
              </span>
              <span className="sm:hidden">
                {isExpanded ? "Close" : "Backstage"}
              </span>
              <ChevronUp
                className={`w-4 h-4 transition-transform duration-300 ${
                  isExpanded
                    ? "rotate-180 text-[#FF2D95]"
                    : "text-[#00F0FF]"
                }`}
              />
            </div>
          </button>

          {/* Expanded Bespoke Rave Plug Backstage Pass Layout */}
          {isExpanded && (
            <div className="relative z-10 pt-4 mt-3.5 sm:pt-6 sm:mt-5 border-t border-white/10 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-7 lg:gap-0">
                {/* LEFT MAIN PASS */}
                <div className="lg:col-span-8 lg:pr-8 space-y-4 sm:space-y-6">
                  <div>
                    <p className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.24em] text-[#FF2D95]">
                      NIGERIA&apos;S NO. 1 NIGHTLIFE PLUG
                    </p>
                    <h3 className="mt-1 font-display text-xl sm:text-3xl font-black uppercase tracking-tight text-white">
                      SEE YOU ON THE{" "}
                      <span className="holo-text">FLOOR.</span>
                    </h3>
                  </div>

                  {/* Glowing Channel Pills */}
                  <div className="flex flex-wrap gap-2 sm:gap-2.5">
                    {QUICK_ROUTES.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsExpanded(false)}
                        className="group inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5 sm:px-4 sm:py-2 font-display text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white/90 transition-all hover:bg-white hover:text-[#050508]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full transition-transform group-hover:scale-125"
                          style={{ backgroundColor: item.accent }}
                        />
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 opacity-60 group-hover:opacity-100" />
                      </Link>
                    ))}
                  </div>

                  {/* City Quick-Jump Strip */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-white/45 mr-1">
                      <MapPin className="h-3 w-3 text-[#00F0FF]" />
                      CITIES:
                    </span>
                    {CITIES.map((city) => (
                      <Link
                        key={city}
                        href={`/search?q=${encodeURIComponent(city)}`}
                        onClick={() => setIsExpanded(false)}
                        className="rounded-lg border border-white/10 bg-[#050508]/70 px-2.5 py-1 font-mono text-[10px] sm:text-[11px] text-white/75 transition-all hover:border-[#00F0FF]/60 hover:text-[#00F0FF]"
                      >
                        {city}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* RIGHT PERFORATED STUB */}
                <div className="lg:col-span-4 border-t border-dashed border-[#00F0FF]/25 pt-4 lg:border-t-0 lg:border-l lg:border-dashed lg:border-[#00F0FF]/30 lg:pt-0 lg:pl-8 flex flex-col justify-between gap-3.5 sm:gap-5">
                  {/* Live Afro Pulse Mini Console */}
                  <div className="rounded-2xl bg-white/[0.04] p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">
                        STAGE DECK // 114 BPM
                      </span>
                      <span className="flex h-3 items-end gap-[2px]">
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <span
                            key={idx}
                            ref={(el) => {
                              eqRefs.current[idx] = el;
                            }}
                            className={`h-full w-[2.5px] origin-bottom rounded-full ${
                              audioOn
                                ? idx > 2
                                  ? "bg-[#00F0FF]"
                                  : "bg-[#FF0A3C]"
                                : "bg-white/25"
                            }`}
                            style={{ transform: "scaleY(0.35)" }}
                          />
                        ))}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => void beatEngine.toggleAudio()}
                      className={`w-full flex items-center justify-center gap-2 rounded-xl py-2 sm:py-2.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all ${
                        audioOn
                          ? "bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] text-white shadow-[0_0_22px_rgba(255,10,60,0.45)]"
                          : "bg-white/[0.07] text-white/85 hover:bg-white/[0.14]"
                      }`}
                    >
                      {audioOn ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {audioOn ? "AFRO PULSE LIVE" : "PLAY AFRO PULSE"}
                      </span>
                    </button>
                  </div>

                  {/* Direct Socials + Verified Seal */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {[
                        {
                          href: "https://wa.me/2347054879560",
                          icon: faWhatsapp,
                          label: "WhatsApp",
                        },
                        {
                          href: "https://www.tiktok.com/@theraveplugng",
                          icon: faTiktok,
                          label: "TikTok",
                        },
                        {
                          href: "https://snapchat.com/add/theraveplugng",
                          icon: faSnapchat,
                          label: "Snapchat",
                        },
                        {
                          href: "tel:07041720078",
                          icon: faPhone,
                          label: "Call",
                        },
                      ].map((s) => (
                        <Link
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={s.label}
                          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-white/[0.06] text-white/75 transition-all hover:bg-[#FF0A3C]/25 hover:text-white"
                        >
                          <FontAwesomeIcon
                            icon={s.icon}
                            className="h-3.5 w-3.5"
                          />
                        </Link>
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#00F0FF] shrink-0">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Signed QR</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Legal & Back-to-Top Strip — always visible on mobile without internal scroll */}
              <div className="mt-4 pt-3.5 sm:mt-6 sm:pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] sm:text-xs text-white/50">
                <div className="flex items-center justify-between sm:justify-start gap-4 w-full sm:w-auto">
                  <span className="font-mono text-[10px] sm:text-[11px]">
                    © {new Date().getFullYear()} RAVE PLUG
                  </span>
                  <button
                    type="button"
                    onClick={handleBackToTop}
                    className="sm:hidden inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white/90 hover:bg-[#FF0A3C]"
                  >
                    <span>Top</span>
                    <ArrowUp className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                  <Link
                    href="/about"
                    onClick={() => setIsExpanded(false)}
                    className="hover:text-white transition-colors"
                  >
                    About
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setIsExpanded(false)}
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </Link>
                  <Link
                    href="/privacy"
                    onClick={() => setIsExpanded(false)}
                    className="hover:text-white transition-colors"
                  >
                    Privacy
                  </Link>
                  <Link
                    href="/terms"
                    onClick={() => setIsExpanded(false)}
                    className="hover:text-white transition-colors"
                  >
                    Terms
                  </Link>
                  <button
                    type="button"
                    onClick={handleBackToTop}
                    className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/[0.07] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white/85 hover:bg-[#FF0A3C] hover:text-white transition-colors"
                  >
                    <span>Top</span>
                    <ArrowUp className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
