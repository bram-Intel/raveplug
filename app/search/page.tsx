"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useState,  useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import EventCard from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Clock,
  SortAsc,
  SortDesc,
  Grid3X3,
  List,
  TrendingUp,
  Music,
} from "lucide-react";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const [sortBy, setSortBy] = useState<"date" | "name" | "relevance">(
    "relevance",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const searchResults = useQuery(api.events.search, { searchTerm: query });

  // Filter and sort results
  const { upcomingEvents, pastEvents, categories } = useMemo(() => {
    if (!searchResults)
      return { upcomingEvents: [], pastEvents: [], categories: [] };

    // Get unique categories
    const cats = Array.from(
      new Set(searchResults.map((event) => event.category).filter(Boolean)),
    );

    // Filter by category
    const filtered =
      selectedCategory === "all"
        ? searchResults
        : searchResults.filter((event) => event.category === selectedCategory);

    // Sort events
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "date":
          comparison = a.eventDate - b.eventDate;
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "relevance":
          // Simple relevance based on name match
          const aRelevance = a.name.toLowerCase().includes(query.toLowerCase())
            ? 1
            : 0;
          const bRelevance = b.name.toLowerCase().includes(query.toLowerCase())
            ? 1
            : 0;
          comparison = bRelevance - aRelevance;
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    const upcoming = sorted.filter((event) => event.eventDate > Date.now());
    const past = sorted.filter((event) => event.eventDate <= Date.now());

    return { upcomingEvents: upcoming, pastEvents: past, categories: cats };
  }, [searchResults, selectedCategory, sortBy, sortOrder, query]);

  if (!searchResults) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <Search className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Searching Events...</h2>
              <p className="text-gray-400">
                Getting results for &quot;{query}&quot;
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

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

      <div className="relative container mx-auto px-4 py-8 pt-24">
        {/* Search Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-red-500/20 rounded-full">
                <Search className="h-8 w-8 text-red-500" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
                Search Results
              </h1>
            </div>
            <p className="text-xl text-gray-300 mb-6">
              {query
                ? `Found ${searchResults.length} events for "${query}"`
                : "Enter a search term to find events"}
            </p>
          </div>
        </motion.div>

        {/* Filters and Controls */}
        {searchResults.length > 0 && (
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                  {/* Category Filters */}
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant={
                        selectedCategory === "all" ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => setSelectedCategory("all")}
                      className={
                        selectedCategory === "all"
                          ? "bg-red-600 hover:bg-red-700"
                          : "border-gray-600 text-gray-300 bg-transparent"
                      }
                    >
                      All ({searchResults.length})
                    </Button>
                    {categories.map((category) => {
                      const count = searchResults.filter(
                        (e) => e.category === category,
                      ).length;
                      return (
                        <Button
                          key={category}
                          variant={
                            selectedCategory === category
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          onClick={() => setSelectedCategory(category)}
                          className={
                            selectedCategory === category
                              ? "bg-red-600 hover:bg-red-700"
                              : "border-gray-600 text-gray-300 bg-transparent"
                          }
                        >
                          {category} ({count})
                        </Button>
                      );
                    })}
                  </div>

                  {/* Sort and View Controls */}
                  <div className="flex gap-2 items-center">
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(
                          e.target.value as "date" | "name" | "relevance",
                        )
                      }
                      className="bg-gray-800 border border-gray-600 text-white rounded px-3 py-2 text-sm"
                    >
                      <option value="relevance">Relevance</option>
                      <option value="date">Date</option>
                      <option value="name">Name</option>
                    </select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                      }
                      className="border-gray-600 text-gray-300 bg-transparent"
                    >
                      {sortOrder === "asc" ? (
                        <SortAsc className="h-4 w-4" />
                      ) : (
                        <SortDesc className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setViewMode(viewMode === "grid" ? "list" : "grid")
                      }
                      className="border-gray-600 text-gray-300 bg-transparent"
                    >
                      {viewMode === "grid" ? (
                        <List className="h-4 w-4" />
                      ) : (
                        <Grid3X3 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Results Content */}
        <AnimatePresence mode="wait">
          {searchResults.length === 0 ? (
            <motion.div
              key="no-results"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <div className="relative mb-8">
                    <div className="w-32 h-32 bg-gray-800 rounded-full mx-auto flex items-center justify-center">
                      <Search className="h-16 w-16 text-gray-600" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">0</span>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-300">
                    No Events Found
                  </h3>
                  <p className="text-gray-500 mb-8 max-w-md mx-auto">
                    {query
                      ? `We couldn't find any events matching "${query}". Try different keywords or browse all events.`
                      : "Enter a search term to find events."}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button
                      onClick={() => {
                        router.push("/events");
                      }}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      <Music className="h-4 w-4 mr-2" />
                      Browse All Events
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedCategory("all");
                      }}
                      variant="outline"
                      className="border-gray-600 text-gray-300 bg-transparent"
                    >
                      Clear Search
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Upcoming Events */}
              {upcomingEvents.length > 0 && (
                <motion.div
                  className="mb-12"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-8 w-8 text-red-500" />
                      <h2 className="text-3xl font-bold">Upcoming Events</h2>
                    </div>
                    <Badge className="bg-red-600 text-white px-4 py-2">
                      {upcomingEvents.length} events
                    </Badge>
                  </div>
                  <div
                    className={`grid gap-6 ${
                      viewMode === "grid"
                        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                        : "grid-cols-1"
                    }`}
                  >
                    {upcomingEvents.map((event, index) => (
                      <motion.div
                        key={event._id}
                        custom={index}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <EventCard eventId={event._id} />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Past Events */}
              {pastEvents.length > 0 && (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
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
                  <div
                    className={`grid gap-6 ${
                      viewMode === "grid"
                        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                        : "grid-cols-1"
                    }`}
                  >
                    {pastEvents.map((event, index) => (
                      <motion.div
                        key={event._id}
                        custom={index}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="opacity-75 hover:opacity-100 transition-opacity"
                      >
                        <EventCard eventId={event._id} />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
