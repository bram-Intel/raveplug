"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowUpRight, Mail } from "lucide-react";
import { toast } from "sonner";

export default function NewsletterPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const lastShown = localStorage.getItem("newsletter_popup_last_shown");
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    if (!lastShown || now - parseInt(lastShown, 10) > oneDay) {
      let triggered = false;
      const onScroll = () => {
        if (triggered) return;
        const scrolledPastHero = window.scrollY > window.innerHeight * 2.2;
        if (scrolledPastHero) {
          triggered = true;
          setIsOpen(true);
          window.removeEventListener("scroll", onScroll);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }
  }, []);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      localStorage.setItem("newsletter_popup_last_shown", Date.now().toString());
    }
  };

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
        toast.success("Welcome to the guestlist!");
        handleOpenChange(false);
      } else {
        toast.error("Couldn't subscribe right now. Please try again.");
      }
    } catch {
      toast.error("Couldn't join email list. Try again.");
    } finally {
      setIsLoading(false);
      setEmail("");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[430px] border border-white/15 bg-[#0A0A12]/95 text-white backdrop-blur-2xl shadow-[0_24px_80px_rgba(255,10,60,0.28)]">
        <DialogHeader>
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FF0A3C]/40 bg-[#FF0A3C]/15">
            <Mail className="h-5 w-5 text-[#FF0A3C]" />
          </div>
          <DialogTitle className="text-center font-display text-2xl font-black uppercase tracking-tight">
            JOIN THE <span className="text-[#FF0A3C]">GUESTLIST</span>
          </DialogTitle>
          <DialogDescription className="text-center text-sm text-[#A5A5BE]">
            Presale codes, secret underground raves, and first-wave drops before
            they sell out.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
          <input
            placeholder="Enter your email"
            className="h-12 w-full rounded-xl border border-white/15 bg-[#050508] px-4 text-sm text-white placeholder-[#7F7F9B] focus:border-[#00F0FF] focus:outline-none"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] font-display text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,10,60,0.4)] transition-all hover:brightness-110 disabled:opacity-50"
          >
            {isLoading ? "Subscribing..." : "Unlock Presale Access"}
            {!isLoading && <ArrowUpRight className="h-4 w-4" />}
          </button>
        </form>
        <p className="text-center font-mono text-[10px] uppercase tracking-widest text-white/40 mt-2">
          No spam. Only verified vibes.
        </p>
      </DialogContent>
    </Dialog>
  );
}
