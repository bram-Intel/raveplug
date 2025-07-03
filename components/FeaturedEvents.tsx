"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import EventCard from "./EventCard";
import Spinner from "./Spinner";
import { ArrowRight, Ticket } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function FeaturedEvents() {
  const events = useQuery(api.events.get);

  if (!events) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const upcomingEvents = events
    .filter((event) => event.eventDate > Date.now())
    .sort((a, b) => a.eventDate - b.eventDate);

  const featuredEvents = upcomingEvents
    .filter((event) => event.featured === true)
    .sort((a, b) => a.eventDate - b.eventDate);
  console.log(featuredEvents);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <div className="max-w-7xl bg-gray-100 mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}

      <div className="flex justify-between items-center mb-8">
        <motion.h2
          className="md:text-3xl font-bold"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          Featured Events
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Link
            href="/events"
            className="text-primary font-medium flex items-center hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </motion.div>
      </div>

      <div className="w-full  ">
        {featuredEvents.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 w-full md:grid-cols-3 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {featuredEvents.map((event) => (
              <motion.div key={event._id} variants={itemVariants}>
                <EventCard eventId={event._id} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div>
            <div className="bg-gray-50 rounded-lg p-12 text-center mb-12">
              <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">
                No featured events
              </h3>
              <p className="text-gray-600 mt-1">
                Check back later for featured events
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
