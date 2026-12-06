"use client";

import { useEffect, useRef } from "react";

/**
 * Continuous Artistic Neon Journey Spine
 * Weaves organically down the entire homepage behind sections so the page reads
 * as one unbroken nocturnal journey rather than disconnected rectangular blocks.
 * Zero heavy CSS blur filters — pure GPU-friendly SVG path stroke drawing.
 */
export default function JourneySpine() {
  const activePathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const path = activePathRef.current;
    if (!path) return;
    const totalLength = path.getTotalLength();
    path.style.strokeDasharray = `${totalLength}`;
    path.style.strokeDashoffset = `${totalLength}`;

    let ticking = false;
    const update = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      path.style.strokeDashoffset = `${totalLength * (1 - progress)}`;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Flowing S-curve nocturnal path weaving left -> right -> center -> left -> right -> center
  const d =
    "M 500 0 C 820 140, 880 280, 500 440 C 120 600, 140 780, 520 960 C 880 1140, 840 1320, 480 1500 C 140 1680, 180 1860, 500 2000";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Lightweight ambient stage color washes (pure radial gradients — zero GPU blur passes) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(65% 18% at 15% 16%, rgba(255,10,60,0.09), transparent 70%), radial-gradient(60% 18% at 88% 36%, rgba(0,240,255,0.07), transparent 70%), radial-gradient(65% 20% at 20% 64%, rgba(255,45,149,0.08), transparent 70%), radial-gradient(70% 20% at 50% 92%, rgba(255,10,60,0.11), transparent 72%)",
        }}
      />

      {/* Continuous Scroll-Drawn Neon Ribbon */}
      <svg
        viewBox="0 0 1000 2000"
        preserveAspectRatio="none"
        className="h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="journeyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF0A3C" />
            <stop offset="35%" stopColor="#FF2D95" />
            <stop offset="70%" stopColor="#00F0FF" />
            <stop offset="100%" stopColor="#FF0A3C" />
          </linearGradient>
        </defs>

        {/* Faint guide rail */}
        <path
          d={d}
          fill="none"
          stroke="rgba(255,255,255,0.045)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />

        {/* Active illuminated neon trail drawn by scroll */}
        <path
          ref={activePathRef}
          d={d}
          fill="none"
          stroke="url(#journeyGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
