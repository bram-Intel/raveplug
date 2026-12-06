"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  variant?: "default" | "hero" | "nav";
  className?: string;
}

export default function SearchBar({
  variant = "default",
  className,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  if (variant === "hero") {
    return (
      <form
        onSubmit={handleSearch}
        className={cn("group relative w-full", className)}
      >
        <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-[#FF0A3C]/50 via-[#FF2D95]/30 to-[#00F0FF]/50 opacity-60 blur-[2px] transition-opacity duration-300 group-focus-within:opacity-100" />
        <div className="relative flex items-center rounded-2xl bg-[#0B0B14]/90 backdrop-blur-xl border border-white/10 px-2 py-1.5 shadow-2xl">
          <Search className="ml-3 h-5 w-5 flex-shrink-0 text-[#FF2D95] transition-colors group-focus-within:text-[#00F0FF]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search raves, concerts, cities (Lagos, Abuja)..."
            aria-label="Search for events"
            className="w-full bg-transparent px-3.5 py-2.5 text-sm sm:text-base text-white placeholder-[#8585A0] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF0A3C] to-[#FF2D95] px-4 py-2.5 font-display text-[11px] font-bold uppercase tracking-wider text-white transition-all hover:brightness-110 active:scale-95"
          >
            <span className="hidden sm:inline">Find</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      className={cn(
        "w-full",
        variant === "nav" ? "max-w-[230px] xl:max-w-[260px]" : "max-w-4xl mx-auto",
        className
      )}
    >
      <form onSubmit={handleSearch} className="relative group">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events..."
          aria-label="Search events"
          className={cn(
            "w-full rounded-full border border-white/10 bg-white/[0.05] text-white placeholder-[#8A8AA6] backdrop-blur-md transition-all duration-200 focus:border-[#FF0A3C]/70 focus:bg-[#0D0D18] focus:outline-none focus:ring-2 focus:ring-[#FF0A3C]/25",
            variant === "nav"
              ? "py-2 pl-9 pr-4 text-xs"
              : "py-3 pl-11 pr-4 text-sm"
          )}
        />
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#8A8AA6] transition-colors group-focus-within:text-[#FF0A3C]",
            variant === "nav" ? "left-3 h-3.5 w-3.5" : "left-4 h-4 w-4"
          )}
        />
      </form>
    </div>
  );
}
