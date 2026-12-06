"use client";

import { ArrowUpRight, Headphones, Radio } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function CTASection() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);

    try {
      const response = await fetch("/api/email/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        toast.success(
          "You're on the guestlist! Watch your inbox for secret drops."
        );
      } else {
        toast.error("Couldn't join right now. Please try again.");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
      setEmail("");
    }
  };

  return (
    <section className="relative bg-transparent pt-24 pb-28">
      {/* Open Stage Spotlight Finale — radiates straight out of the dark void (zero box border) */}
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 -inset-y-12"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255,10,60,0.20) 0%, rgba(255,45,149,0.10) 35%, rgba(0,240,255,0.06) 58%, transparent 76%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-xl">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#FF0A3C]/25 to-[#FF2D95]/10 shadow-[0_0_40px_rgba(255,10,60,0.35)]">
            <Headphones className="h-7 w-7 text-[#FF0A3C]" />
          </div>

          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-[#00F0FF]">
            <Radio className="h-3.5 w-3.5" />
            FINAL CHAPTER — VIP GUESTLIST
          </p>

          <h2 className="mt-3 font-display text-4xl sm:text-6xl font-black uppercase leading-[1.02] tracking-tight text-white">
            NEVER MISS A <span className="holo-text">BEAT</span>
          </h2>

          <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#C0C0D6]">
            First-wave presales, secret warehouse locations, and VIP table
            releases — delivered before the crowd hears about it.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@domain.com"
              aria-label="Email address"
              className="h-13 flex-1 rounded-full bg-white/[0.06] px-6 py-3.5 text-sm text-white placeholder-[#8888A4] backdrop-blur-md focus:bg-[#0D0D18] focus:outline-none focus:ring-2 focus:ring-[#00F0FF]/50"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] px-8 py-3.5 font-display text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_28px_rgba(255,10,60,0.45)] transition-all hover:brightness-110 disabled:opacity-50"
            >
              {isLoading ? (
                <span>Joining...</span>
              ) : (
                <>
                  <span>Join Guestlist</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-white/45">
            1,000+ RAVERS ALREADY INSIDE • ZERO SPAM
          </p>
        </div>
      </div>
    </section>
  );
}
