"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Calendar, MapPin } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import Spinner from "./Spinner";
import { useStorageUrl } from "@/lib/utils";
import Link from "next/link";
import { format } from "date-fns";

interface CarouselSlideProps {
  eventId: Id<"events">;
  isActive: boolean;
}

interface CarouselIndicatorsProps {
  total: number;
  current: number;
  onChange: (index: number) => void;
}

interface CarouselControlsProps {
  onPrevClick: () => void;
  onNextClick: () => void;
}

export const EventCarousel: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const events = useQuery(api.events.get);

  const totalSlides = 1;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  }, [totalSlides]);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
  }, []);

  // Auto-play functionality
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (!isPaused) {
      interval = setInterval(() => {
        nextSlide();
      }, 5000); // Change slide every 5 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPaused, nextSlide]);

  if (!events) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  const carouselEvents = events
    .filter((event) => event.eventDate > Date.now())
    .sort((a, b) => a.eventDate - b.eventDate)
    .slice(0, 3);

  return (
    <div
      className="relative w-full overflow-hidden h-[200px] md:h-[250px] lg:h-[300px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {carouselEvents.map((event, index) => (
          <CarouselSlide
            key={event._id}
            eventId={event._id}
            isActive={index === currentSlide}
          />
        ))}
      </div>

      <CarouselControls onPrevClick={prevSlide} onNextClick={nextSlide} />

      <CarouselIndicators
        total={totalSlides}
        current={currentSlide}
        onChange={goToSlide}
      />
    </div>
  );
};

const CarouselControls: React.FC<CarouselControlsProps> = ({
  onPrevClick,
  onNextClick,
}) => {
  const buttonClasses = `
    absolute top-1/2 -translate-y-1/2 z-10 
    flex items-center justify-center 
    w-6 h-6 md:w-8 md:h-8 
    bg-white bg-opacity-80 hover:bg-opacity-100
    rounded-full shadow-md
    transition-all duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-blue-400
  `;

  return (
    <>
      <button
        type="button"
        className={`${buttonClasses} left-4`}
        onClick={onPrevClick}
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6 text-gray-800" />
      </button>

      <button
        type="button"
        className={`${buttonClasses} right-4`}
        onClick={onNextClick}
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6 text-gray-800" />
      </button>
    </>
  );
};

const CarouselIndicators: React.FC<CarouselIndicatorsProps> = ({
  total,
  current,
  onChange,
}) => {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex space-x-2">
      {Array.from({ length: total }).map((_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Go to slide ${index + 1}`}
          className={`
            w-2.5 h-2.5 md:w-3 md:h-3 rounded-full 
            transition-all duration-300 ease-in-out
            focus:outline-none focus:ring-2 focus:ring-blue-400
            ${
              current === index
                ? "bg-white scale-110 shadow-md"
                : "bg-white bg-opacity-50 hover:bg-opacity-75"
            }
          `}
          onClick={() => onChange(index)}
        />
      ))}
    </div>
  );
};

const CarouselSlide: React.FC<CarouselSlideProps> = ({ eventId, isActive }) => {
  const event = useQuery(api.events.getById, { eventId });
  const imageUrl = useStorageUrl(event?.imageStorageId);

  let formattedDate;
  if (event?.eventDate) {
    formattedDate = format(new Date(event?.eventDate), "EEE, MMM d, yyyy");
  }
  return (
    <div className="relative min-w-full h-full flex-shrink-0">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${imageUrl})` }}
      >
        {/* Gradient overlay for better text visibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
      </div>

      <div
        className={`
        absolute inset-x-0 bottom-0 p-4 md:p-8 
        transition-all duration-500 ease-in-out
        ${isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
      `}
      >
        <div className="max-w-screen-lg mx-auto">
          <span className="inline-block px-3 py-1 mb-2 text-xs md:text-sm font-medium rounded-full bg-blue-500 text-white">
            Ticket Available
          </span>

          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white mb-2">
            {event?.name}
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center text-white/90 mb-4 gap-2 sm:gap-4">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              <span className="text-sm md:text-base">{formattedDate}</span>
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm md:text-base">
                {event?.venue.name}, {event?.venue.location}
              </span>
            </div>
          </div>

          <Link
            href={`/events/${event?._id}`}
            className="
              px-4 py-2 rounded-md 
              bg-white hover:bg-gray-100 
              text-gray-900 font-medium 
              shadow-md 
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-900
            "
          >
            Get Tickets
          </Link>
        </div>
      </div>
    </div>
  );
};
