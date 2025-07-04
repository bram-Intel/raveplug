"use client";

import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import Spinner from "@/components/Spinner";
import { api } from "@/convex/_generated/api";
import EventCard from "@/components/EventCard";
import raveCartoon from "@/images/rave-cartoon.png";
import Image from "next/image";
import Link from "next/link";

const EventListingPage: React.FC = () => {
  const events = useQuery(api.events.get);

  if (!events) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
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
    <div className="pt-40 md:pt-24 pb-16 px-6">
      <div className="container-custom">

        <Link href="/privacy">Privacy</Link>
        <div className="text-center mb-8">
          <motion.h1
            className="text-3xl font-bold mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            All Events
          </motion.h1>
          <motion.div
            className="text-gray-600 max-w-2xl h-20 sm:h-44 mx-auto bg-black relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Image
              src={raveCartoon}
              alt="rave cartoon"
              fill
              className="object-cover"
            />
          </motion.div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            Showing{" "}
            {events.filter((event) => event.eventDate > Date.now()).length}{" "}
            events
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {events.filter((event) => event.eventDate > Date.now()).length > 0 ? (
            events
              .filter((event) => event.eventDate > Date.now())
              .sort((a, b) => a.eventDate - b.eventDate)
              .map((event) => (
                <motion.div key={event._id} variants={itemVariants}>
                  <EventCard eventId={event._id} />
                </motion.div>
              ))
          ) : (
            <div className="col-span-3 py-20 text-center">
              <h3 className="text-xl font-medium mb-2">No events found</h3>
              <p className="text-gray-600">
                Try adjusting your filters or search criteria
              </p>
            </div>
          )}
        </motion.div>

        <h2 className="text-3xl">Past Events</h2>

        <div className="flex mt-5 justify-between items-center mb-6">
          <p className="text-gray-600">
            Showing{" "}
            {events.filter((event) => event.eventDate < Date.now()).length}{" "}
            events
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {events.filter((event) => event.eventDate < Date.now()).length > 0 ? (
            events
              .filter((event) => event.eventDate < Date.now())
              .sort((a, b) => a.eventDate - b.eventDate)
              .map((event) => (
                <motion.div key={event._id} variants={itemVariants}>
                  <EventCard eventId={event._id} />
                </motion.div>
              ))
          ) : (
            <div className="col-span-3 py-20 text-center">
              <h3 className="text-xl font-medium mb-2">No events found</h3>
              <p className="text-gray-600">
                Try adjusting your filters or search criteria
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default EventListingPage;
