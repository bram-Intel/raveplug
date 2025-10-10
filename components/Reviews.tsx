"use client";

import { Star } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { useRef, useState } from "react";

export default function Reviews() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const testimonials = [
    {
      name: "Alex M.",
      text: "Found the most incredible events through Rave Plug!",
      rating: 5,
      location: "Abuja",
    },
    {
      name: "Favour B.",
      text: "The events here are amazing!",
      rating: 5,
      location: "Lagos",
    },
    {
      name: "DJ Mike",
      text: "Perfect platform for promoting my events. Great reach!",
      rating: 5,
      location: "Abuja",
    },
    {
      name: "Kelechi R.",
      text: "Never miss a good event thanks to their notifications!",
      rating: 5,
      location: "Port-Harcourt",
    },
    {
      name: "Idumas V.",
      text: "Best ticket prices and exclusive access to VIP events!",
      rating: 5,
      location: "Enugu",
    },
  ];

  // Duplicate testimonials for seamless infinite scroll
  const duplicatedTestimonials = [...testimonials, ...testimonials];

  // Mouse/Touch handlers for manual dragging
  const handleStart = (clientX: number) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setStartX(clientX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMove = (clientX: number) => {
    if (!isDragging || !scrollRef.current) return;
    const x = clientX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Scroll speed multiplier
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleEnd = () => {
    setIsDragging(false);
  };

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    handleStart(e.pageX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.pageX);
  };

  const handleMouseUp = () => {
    handleEnd();
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      handleEnd();
    }
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  return (
    <section className="py-16 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">What Ravers Say</h2>
          <p className="text-gray-400">Real experiences from our community</p>
        </div>

        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide cursor-grab active:cursor-grabbing select-none"
            style={{
              WebkitOverflowScrolling: "touch",
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {duplicatedTestimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="min-w-[300px] sm:min-w-[350px] flex-shrink-0 bg-neutral-900 border-red-800 hover:border-red-500 transition-colors"
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 text-yellow-500 fill-current"
                      />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-4">
                    &quot;{testimonial.text}&quot;
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">
                        {testimonial.name}
                      </p>
                      <p className="text-sm text-gray-400">
                        {testimonial.location}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Optional: Add scroll indicators for mobile */}
        <div className="text-center mt-6 text-gray-400 text-sm md:hidden">
          <p>← Swipe to see more →</p>
        </div>
      </div>
    </section>
  );
}
