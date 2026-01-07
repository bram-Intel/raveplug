"use client";

import type React from "react";

import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { useState, useMemo } from "react";
import { api } from "@/convex/_generated/api";
import EventCard from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, Clock, Zap, Filter, MapPin, Tag } from "lucide-react";
import Image from "next/image";
import raveCartoon from "@/images/rave-cartoon.png";

const CATEGORIES = [
  "Music",
  "Theater",
  "Sports",
  "Comedy",
  "Art",
  "Conference",
  "Workshop",
  "Festival",
  "Dance",
  "Film",
];

const DATE_FILTERS = [
  { label: "All Dates", value: "all" },
  { label: "Today", value: "today" },
  { label: "This Weekend", value: "weekend" },
  { label: "This Week", value: "week" },
  { label: "Next Week", value: "nextWeek" },
  { label: "This Month", value: "month" },
];

const EventListingPage: React.FC = () => {
  const [showPastEvents, setShowPastEvents] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedDateRange, setSelectedDateRange] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(true);

  const events = useQuery(api.events.get);

  const { upcomingEvents, pastEvents, cities, categoryCounts } = useMemo(() => {
    if (!events) return { upcomingEvents: [], pastEvents: [], cities: [], categoryCounts: {} };

    // Extract unique cities
    const uniqueCities = Array.from(
      new Set(events.map((e) => e.venue.city).filter(Boolean))
    ).sort();

    // Count events per category
    const counts: Record<string, number> = {};
    events.forEach((event) => {
      if (event.category) {
        counts[event.category] = (counts[event.category] || 0) + 1;
      }
    });

    // Filter by category
    let filtered = events;
    if (selectedCategory !== "all") {
      filtered = filtered.filter((e) => e.category === selectedCategory);
    }

    // Filter by city
    if (selectedCity !== "all") {
      filtered = filtered.filter((e) => e.venue.city === selectedCity);
    }

    // Filter by date range
    const now = Date.now();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
    const startOfNextWeek = new Date(endOfWeek);
    startOfNextWeek.setDate(startOfNextWeek.getDate() + 1);
    const endOfNextWeek = new Date(startOfNextWeek);
    endOfNextWeek.setDate(endOfNextWeek.getDate() + 7);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    if (selectedDateRange !== "all") {
      filtered = filtered.filter((event) => {
        const eventDate = new Date(event.eventDate);
        eventDate.setHours(0, 0, 0, 0);

        switch (selectedDateRange) {
          case "today":
            return eventDate.getTime() === today.getTime();
          case "weekend": {
            const saturday = new Date(today);
            saturday.setDate(today.getDate() + ((6 - today.getDay() + 7) % 7));
            const sunday = new Date(saturday);
            sunday.setDate(saturday.getDate() + 1);
            return (
              eventDate.getTime() === saturday.getTime() ||
              eventDate.getTime() === sunday.getTime()
            );
          }
          case "week":
            return eventDate.getTime() >= today.getTime() && eventDate.getTime() <= endOfWeek.getTime();
          case "nextWeek":
            return (
              eventDate.getTime() >= startOfNextWeek.getTime() && eventDate.getTime() <= endOfNextWeek.getTime()
            );
          case "month":
            return eventDate.getTime() >= today.getTime() && eventDate.getTime() <= endOfMonth.getTime();
          default:
            return true;
        }
      });
    }

    const upcoming = filtered.filter((event) => event.eventDate > now);
    const past = filtered.filter((event) => event.eventDate <= now);

    return {
      upcomingEvents: upcoming,
      pastEvents: past,
      cities: uniqueCities,
      categoryCounts: counts,
    };
  }, [events, selectedCategory, selectedCity, selectedDateRange]);

  if (!events) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <Zap className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Loading Events...</h2>
              <p className="text-gray-400">
                Discovering the hottest raves for you
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeFiltersCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedCity !== "all" ? 1 : 0) +
    (selectedDateRange !== "all" ? 1 : 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-red-500/5 rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-red-500/3 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-red-500/5 rounded-full animate-pulse delay-500"></div>
      </div>

      <div className="relative pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Hero Section */}
          <motion.div
            className="text-center mb-8"
            initial="hidden"
            animate="visible"
          >
            <div className="relative mb-8">
              <motion.h1
                className="text-5xl lg:text-7xl font-bold mb-4 bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, type: "spring" }}
              >
                ALL EVENTS
              </motion.h1>
              <motion.p
                className="text-xl text-gray-300 mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Discover events all over. Experience it first hand.
              </motion.p>
            </div>

            {/* Cartoon Image with Effects */}
            <motion.div
              className="relative max-w-md mx-auto mb-8"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <div className="relative h-32 w-72 sm:w-[26rem] sm:h-48 bg-gradient-to-r from-red-900/20 to-transparent rounded-2xl overflow-hidden">
                <Image
                  src={raveCartoon || "/placeholder.svg"}
                  alt="rave cartoon"
                  fill
                  className="object-fill"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">
                  {upcomingEvents.length}
                </div>
                <div className="text-sm text-gray-400">Upcoming</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">
                  {cities.length}
                </div>
                <div className="text-sm text-gray-400">Cities</div>
              </div>
              <div className="text-center col-span-2 md:col-span-1">
                <div className="text-2xl font-bold text-red-500">
                  {CATEGORIES.filter((cat) => categoryCounts[cat] > 0).length}
                </div>
                <div className="text-sm text-gray-400">Categories</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Filters Section */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Filter className="h-5 w-5 text-red-500" />
                  <h3 className="text-lg font-semibold">Filters</h3>
                  {activeFiltersCount > 0 && (
                    <Badge className="bg-red-600 text-white">
                      {activeFiltersCount} active
                    </Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="text-gray-400 hover:text-white"
                >
                  {showFilters ? "Hide" : "Show"}
                </Button>
              </div>

              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    {/* Category Filter */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Tag className="h-4 w-4 text-red-400" />
                        <label className="text-sm font-medium text-gray-300">
                          Category
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant={selectedCategory === "all" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCategory("all")}
                          className={
                            selectedCategory === "all"
                              ? "bg-red-600 hover:bg-red-700"
                              : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                          }
                        >
                          All Categories ({events.length})
                        </Button>
                        {CATEGORIES.map((category) => {
                          const count = categoryCounts[category] || 0;
                          if (count === 0) return null;
                          return (
                            <Button
                              key={category}
                              variant={
                                selectedCategory === category ? "default" : "outline"
                              }
                              size="sm"
                              onClick={() => setSelectedCategory(category)}
                              className={
                                selectedCategory === category
                                  ? "bg-red-600 hover:bg-red-700"
                                  : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                              }
                            >
                              {category} ({count})
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Location Filter */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="h-4 w-4 text-red-400" />
                        <label className="text-sm font-medium text-gray-300">
                          Location
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant={selectedCity === "all" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCity("all")}
                          className={
                            selectedCity === "all"
                              ? "bg-red-600 hover:bg-red-700"
                              : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                          }
                        >
                          All Cities
                        </Button>
                        {cities.map((city) => (
                          <Button
                            key={city}
                            variant={selectedCity === city ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedCity(city)}
                            className={
                              selectedCity === city
                                ? "bg-red-600 hover:bg-red-700"
                                : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                            }
                          >
                            {city}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Date Filter */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Calendar className="h-4 w-4 text-red-400" />
                        <label className="text-sm font-medium text-gray-300">
                          Date Range
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {DATE_FILTERS.map((filter) => (
                          <Button
                            key={filter.value}
                            variant={
                              selectedDateRange === filter.value
                                ? "default"
                                : "outline"
                            }
                            size="sm"
                            onClick={() => setSelectedDateRange(filter.value)}
                            className={
                              selectedDateRange === filter.value
                                ? "bg-red-600 hover:bg-red-700"
                                : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                            }
                          >
                            {filter.label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Clear Filters */}
                    {activeFiltersCount > 0 && (
                      <div className="pt-4 border-t border-gray-800">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedCategory("all");
                            setSelectedCity("all");
                            setSelectedDateRange("all");
                          }}
                          className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                        >
                          Clear All Filters
                        </Button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Upcoming Events Section */}
          <motion.div
            className="mb-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-red-500" />
                <h2 className="md:text-3xl font-bold">Upcoming Events</h2>
              </div>
              <Badge className="bg-red-600 text-white px-4 py-2">
                {upcomingEvents.length} events
              </Badge>
            </div>

            <AnimatePresence mode="wait">
              {upcomingEvents.length > 0 ? (
                <motion.div
                  className={`grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 `}
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  key="upcoming-events"
                >
                  {upcomingEvents.map((event, index) => (
                    <motion.div
                      key={event._id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      custom={index}
                    >
                      <EventCard eventId={event._id} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  className="text-center py-20"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key="no-upcoming-events"
                >
                  <div className="relative mb-8">
                    <div className="w-32 h-32 bg-gray-800 rounded-full mx-auto flex items-center justify-center">
                      <Calendar className="h-16 w-16 text-gray-600" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">0</span>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-300">
                    No Events Found
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {activeFiltersCount > 0
                      ? "No events match your selected filters. Try adjusting your filters."
                      : "New events are being added regularly. Check back soon!"}
                  </p>
                  {activeFiltersCount > 0 && (
                    <Button
                      onClick={() => {
                        setSelectedCategory("all");
                        setSelectedCity("all");
                        setSelectedDateRange("all");
                      }}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Clear Filters
                    </Button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Past Events Toggle */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
          >
            <Button
              onClick={() => setShowPastEvents(!showPastEvents)}
              variant="outline"
              className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white bg-transparent"
            >
              <Clock className="h-4 w-4 mr-2" />
              {showPastEvents ? "Hide" : "Show"} Past Events (
              {pastEvents.length})
            </Button>
          </motion.div>

          {/* Past Events Section */}
          <AnimatePresence>
            {showPastEvents && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <Clock className="h-8 w-8 text-gray-500" />
                    <h2 className="text-3xl font-bold text-gray-300">
                      Past Events
                    </h2>
                  </div>
                  <Badge className="bg-gray-600 text-white px-4 py-2">
                    {pastEvents.length} events
                  </Badge>
                </div>

                {pastEvents.length > 0 ? (
                  <motion.div
                    className={`grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3`}
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    {pastEvents.map((event, index) => (
                      <motion.div
                        key={event._id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        custom={index}
                        className="opacity-75 hover:opacity-100 transition-opacity"
                      >
                        <EventCard eventId={event._id} />
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="text-center py-20">
                    <div className="w-32 h-32 bg-gray-800 rounded-full mx-auto flex items-center justify-center mb-6">
                      <Clock className="h-16 w-16 text-gray-600" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 text-gray-300">
                      No Past Events
                    </h3>
                    <p className="text-gray-500">
                      Past events will appear here once they&apos;ve concluded.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default EventListingPage;
