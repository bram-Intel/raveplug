"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EventCard from "@/components/EventCard";
import { Badge } from "@/components/ui/badge";
import { Heart, Zap } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";

export default function SavedEventsPage() {
  const { user, isLoaded } = useUser();

  const savedEvents = useQuery(
    api.saved.getUserSavedEvents,
    user ? { userId: user.id } : "skip"
  );

  if (isLoaded && !user) {
    redirect("/");
  }

  if (!savedEvents) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <Zap className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Loading Saved Events...</h2>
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

      <div className="relative pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Hero Section */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-red-500/20 rounded-full">
                <Heart className="h-8 w-8 text-red-500 fill-red-500" />
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
                Saved Events
              </h1>
            </div>
            <p className="text-xl text-gray-300 mb-6">
              Your favorite events, all in one place
            </p>
            <Badge className="bg-red-600 text-white px-4 py-2 text-lg">
              {savedEvents.length} saved
            </Badge>
          </motion.div>

          {/* Saved Events Grid */}
          <AnimatePresence mode="wait">
            {savedEvents.length > 0 ? (
              <motion.div
                className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                key="saved-events"
              >
                {savedEvents.map((saved, index) =>
                  saved.event ? (
                    <motion.div
                      key={saved.eventId}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      custom={index}
                    >
                      <EventCard eventId={saved.eventId} />
                    </motion.div>
                  ) : null
                )}
              </motion.div>
            ) : (
              <motion.div
                className="text-center py-20"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                key="no-saved-events"
              >
                <div className="relative mb-8">
                  <div className="w-32 h-32 bg-gray-800 rounded-full mx-auto flex items-center justify-center">
                    <Heart className="h-16 w-16 text-gray-600" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">0</span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-300">
                  No Saved Events Yet
                </h3>
                <p className="text-gray-500 max-w-md mx-auto mb-6">
                  Start saving events you&apos;re interested in by clicking the heart icon on event cards.
                </p>
                <motion.a
                  href="/events"
                  className="inline-block bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Browse Events
                </motion.a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
