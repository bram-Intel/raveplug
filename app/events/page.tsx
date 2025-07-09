
"use client"

import type React from "react"

import { motion, AnimatePresence } from "framer-motion"
import { useQuery } from "convex/react"
import { useState, } from "react"
import { api } from "@/convex/_generated/api"
import EventCard from "@/components/EventCard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {  Calendar, TrendingUp, Clock, Zap, } from "lucide-react"
import Image from "next/image"
import raveCartoon from "@/images/rave-cartoon.png"

const EventListingPage: React.FC = () => {
  const [showPastEvents, setShowPastEvents] = useState(false)
  const events = useQuery(api.events.get)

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
              <p className="text-gray-400">Discovering the hottest raves for you</p>
            </div>
          </div>
        </div>
      </div>
    )
  }


  const upcomingEvents = events.filter((event) => event.eventDate > Date.now())
  const pastEvents = events.filter((event) => event.eventDate <= Date.now())

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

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
          <motion.div className="text-center mb-12" initial="hidden" animate="visible">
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
              <div className="relative h-32 sm:h-48 bg-gradient-to-r from-red-900/20 to-transparent rounded-2xl overflow-hidden">
                <Image src={raveCartoon || "/placeholder.svg"} alt="rave cartoon" fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">{upcomingEvents.length}</div>
                <div className="text-sm text-gray-400">Upcoming</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">{pastEvents.length}</div>
                <div className="text-sm text-gray-400">Past Events</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Upcoming Events Section */}
          <motion.div className="mb-16" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-red-500" />
                <h2 className="md:text-3xl font-bold">Upcoming Events</h2>
              </div>
              <Badge className="bg-red-600 text-white px-4 py-2">{upcomingEvents.length} events</Badge>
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
                  <h3 className="text-2xl font-bold mb-4 text-gray-300">No Upcoming Events</h3>
                  <p className="text-gray-500 ">
                      New events are being added regularly. Check back soon!
                  </p>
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
              {showPastEvents ? "Hide" : "Show"} Past Events ({pastEvents.length})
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
                    <h2 className="text-3xl font-bold text-gray-300">Past Events</h2>
                  </div>
                  <Badge className="bg-gray-600 text-white px-4 py-2">{pastEvents.length} events</Badge>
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
                    <h3 className="text-2xl font-bold mb-4 text-gray-300">No Past Events</h3>
                    <p className="text-gray-500">Past events will appear here once they&apos;ve concluded.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default EventListingPage
