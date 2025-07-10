"use client"

import { useParams } from "next/navigation"
import { api } from "@/convex/_generated/api"
import { useQuery } from "convex/react"
import type { Id } from "@/convex/_generated/dataModel"
import { motion, AnimatePresence } from "framer-motion"
import { AlertCircle, Edit, Zap, ArrowLeft, Save, Info } from "lucide-react"
import { EventForm } from "@/components/EventForm"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export default function EditEventPage() {
  const params = useParams()
  const event = useQuery(api.events.getById, {
    eventId: params.id as Id<"events">,
  })

  // Loading state
  if (event === undefined) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <Zap className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Loading Event...</h2>
              <p className="text-gray-400">Fetching event details for editing</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Event not found
  if (event === null) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-32 h-32 bg-gray-800 rounded-full mx-auto flex items-center justify-center">
                  <AlertCircle className="h-16 w-16 text-red-500" />
                </div>
              </div>
              <h2 className="text-3xl font-bold mb-4">Event Not Found</h2>
              <p className="text-gray-400 mb-8">The event you&apos;re trying to edit doesn&apos;t exist or has been deleted.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild className="bg-red-600 hover:bg-red-700">
                  <Link href="/seller/dashboard">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-700"
                >
                  <Link href="/seller/new-event">Create New Event</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-red-500/5 rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-red-500/3 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-red-500/5 rounded-full animate-pulse delay-500"></div>
      </div>

      <div className="relative container mx-auto px-4 py-8 max-w-6xl">
        {/* Navigation */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Button asChild variant="ghost" className="text-gray-300 hover:text-white hover:bg-gray-800 mb-6">
            <Link href="/seller/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
        </motion.div>

        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Card className="bg-gradient-to-r from-red-900/50 via-red-800/30 to-red-900/50 border-red-500/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-transparent"></div>
            <CardHeader className="relative p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-500/20 rounded-full">
                    <Edit className="h-8 w-8 text-red-500" />
                  </div>
                  <div>
                    <CardTitle className="md:text-3xl lg:text-4xl font-bold text-white mb-2">Edit Event</CardTitle>
                    <p className="text-white text-lg">Update your event details and settings</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-red-600 text-white px-4 py-2">{event.active ? "Active" : "Inactive"}</Badge>
                  {event.featured && <Badge className="bg-yellow-600 text-white px-4 py-2">Featured</Badge>}
                </div>
              </div>
            </CardHeader>
          </Card>
        </motion.div>

        {/* Current Event Info */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                <Info className="h-6 w-6 text-blue-500" />
                Current Event Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Event Name</p>
                  <p className="text-white font-semibold">{event.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Category</p>
                  <Badge variant="outline" className="border-gray-600 text-gray-300">
                    {event.category}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Event Date</p>
                  <p className="text-white font-semibold">
                    {new Date(event.eventDate).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Venue</p>
                  <p className="text-white font-semibold">{event.venue?.name || "TBD"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Created</p>
                  <p className="text-white font-semibold">{new Date(event._creationTime).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Event Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm overflow-hidden">
            <CardHeader className="bg-gray-800/50 border-b border-gray-700">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <Save className="h-6 w-6 text-red-500" />
                Event Editor
              </CardTitle>
              <p className="text-gray-300">Make your changes below and save when ready</p>
            </CardHeader>
            <CardContent className="p-8">
              <AnimatePresence mode="wait">
                {event ? (
                  <motion.div
                    key="event-form"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.5 }}
                  >
                    <EventForm mode="edit" event={event} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="loading-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center py-12"
                  >
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-400">Loading form...</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <Button asChild variant="outline" className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-700">
            <Link href={`/events/${event._id}`}>View Public Event Page</Link>
          </Button>
          <Button asChild variant="outline" className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-700">
            <Link href={`/seller/events/${event._id}/tickets`}>Manage Tickets</Link>
          </Button>
          <Button asChild variant="outline" className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-700">
            <Link href={`/scanner/${event._id}`}>Scan Tickets</Link>
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
