"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Plus, Ticket, X } from "lucide-react";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import SearchBar from "./SearchBar";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "All Events", link: "/events" },
  { name: "Saved", link: "/saved" },
  { name: "My Tickets", link: "/tickets" },
  { name: "Host Event", link: "/seller" },
];

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Don't double-render over admin sidebar layout if needed, or keep clean
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isAdmin ? "sticky bg-[#050508]/95 border-b border-white/10" : "px-3 sm:px-6 pt-3"
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between transition-all duration-300",
          isAdmin
            ? "px-4 py-3"
            : scrolled
              ? "rave-glass rounded-full px-4 sm:px-6 py-2.5 shadow-[0_8px_40px_rgba(0,0,0,0.65),0_0_24px_rgba(255,10,60,0.12)]"
              : "rounded-full bg-[#050508]/45 backdrop-blur-md border border-white/[0.06] px-4 sm:px-6 py-3"
        )}
      >
        {/* Brand Emblem */}
        <Link
          href="/"
          className="group relative flex items-center gap-2.5 focus:outline-none"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF0A3C] via-[#FF2D95] to-[#00F0FF] p-[1.5px] shadow-[0_0_18px_rgba(255,10,60,0.5)] transition-transform duration-300 group-hover:scale-105">
            <span className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#080810]">
              <Ticket className="h-4 w-4 text-[#FF0A3C] transition-colors group-hover:text-[#00F0FF]" />
            </span>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-black tracking-wider text-white">
              RAVE<span className="text-[#FF0A3C]">PLUG</span>
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.26em] text-white/45">
              NG // LIVE
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              pathname === item.link ||
              (item.link !== "/" && pathname?.startsWith(item.link));
            return (
              <Link
                key={item.link}
                href={item.link}
                className={cn(
                  "relative rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                  active
                    ? "text-white"
                    : "text-[#A7A7C0] hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full border border-[#FF0A3C]/50 bg-[#FF0A3C]/15"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Utilities */}
        <div className="hidden lg:flex items-center gap-3">
          <SearchBar variant="nav" />

          <SignedOut>
            <SignInButton>
              <button
                type="button"
                className="whitespace-nowrap flex-shrink-0 rounded-full bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] px-5 py-2 font-display text-[11px] font-bold uppercase tracking-wider text-white shadow-[0_0_20px_rgba(255,10,60,0.4)] transition-all hover:brightness-110 active:scale-95"
              >
                Sign In
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <div className="flex items-center gap-2.5">
              <Link
                href="/seller/new-event"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/90 transition-colors hover:border-[#00F0FF]/50 hover:text-[#00F0FF]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create</span>
              </Link>
              <div className="rounded-full ring-2 ring-[#FF0A3C]/40 p-0.5">
                <UserButton />
              </div>
            </div>
          </SignedIn>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2.5">
          <SignedIn>
            <UserButton />
          </SignedIn>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-colors hover:border-[#FF0A3C]/60"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5 text-[#FF0A3C]" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2.5 max-w-7xl rounded-2xl border border-white/15 bg-[#07070D]/95 p-5 backdrop-blur-2xl lg:hidden shadow-[0_24px_70px_rgba(0,0,0,0.92)]"
          >
            <div className="mb-4">
              <SearchBar />
            </div>

            <nav className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const active =
                  pathname === item.link ||
                  (item.link !== "/" && pathname?.startsWith(item.link));
                return (
                  <Link
                    key={item.link}
                    href={item.link}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 font-display text-xs font-semibold uppercase tracking-wider transition-colors",
                      active
                        ? "border border-[#FF0A3C]/40 bg-[#FF0A3C]/15 text-white"
                        : "text-[#B8B8D0] hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span>{item.name}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF0A3C]" />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 pt-4 border-t border-white/10">
              <SignedOut>
                <SignInButton>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full rounded-xl bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] py-3 font-display text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,10,60,0.4)]"
                  >
                    Sign In / Join Rave Plug
                  </button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/seller/new-event"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#00F0FF]/40 bg-[#00F0FF]/10 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#00F0FF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create New Event</span>
                </Link>
              </SignedIn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
