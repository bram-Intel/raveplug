"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Calendar,
	MapPin,
	Users,
	Eye,
	Edit,
	Search,
	MoreVertical,
	Clock,
	AlertCircle,
	CheckCircle,
	ArrowLeft,
	TrendingDown,
	XCircle,
} from "lucide-react";
import { format } from "date-fns";

export default function PreviousEventsPage() {
	const { user, isLoaded } = useUser();
	const router = useRouter();
	const [searchTerm, setSearchTerm] = useState("");

	const events = useQuery(
		api.events.getSellerEvents,
		user?.id ? { userId: user.id } : "skip",
	);

	if (!isLoaded || !user) {
		return (
			<div className="min-h-screen bg-black text-white flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
					<p className="text-gray-400">Loading...</p>
				</div>
			</div>
		);
	}

	if (!events) {
		return (
			<div className="min-h-screen bg-black text-white flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
					<p className="text-gray-400">Loading events...</p>
				</div>
			</div>
		);
	}

	// Filter for past events only
	const pastEvents = events.filter((event) => event.eventDate < Date.now());

	// Filter based on search
	const filteredEvents = pastEvents.filter((event) =>
		event.name.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	// Calculate stats for past events
	const totalPastEvents = pastEvents.length;
	const cancelledEvents = pastEvents.filter((e) => e.is_cancelled).length;
	const completedEvents = pastEvents.filter((e) => !e.is_cancelled).length;
	const totalTicketsSold = pastEvents.reduce(
		(sum, event) => sum + (event.metrics?.soldTickets || 0),
		0,
	);
	const totalRefunded = pastEvents.reduce(
		(sum, event) => sum + (event.metrics?.refundedTickets || 0),
		0,
	);

	return (
		<div className="min-h-screen bg-black text-white">
			{/* Animated Background */}
			<div className="fixed inset-0 overflow-hidden pointer-events-none">
				<div className="absolute top-20 left-10 w-32 h-32 bg-gray-500/5 rounded-full animate-pulse"></div>
				<div className="absolute bottom-20 right-10 w-48 h-48 bg-gray-500/3 rounded-full animate-pulse delay-1000"></div>
				<div className="absolute top-1/2 left-1/4 w-24 h-24 bg-gray-500/5 rounded-full animate-pulse delay-500"></div>
			</div>

			<div className="relative container mx-auto px-4 py-8">
				{/* Header */}
				<motion.div
					className="mb-8"
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
				>
					<Button
						onClick={() => router.push("/seller")}
						variant="ghost"
						className="mb-4 text-gray-400 hover:text-white"
					>
						<ArrowLeft className="h-4 w-4 mr-2" />
						Back to Dashboard
					</Button>
					<h1 className="text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-white via-gray-500 to-white bg-clip-text text-transparent">
						Previous Events
					</h1>
					<p className="text-xl text-gray-300">
						Review your past events and their performance
					</p>
				</motion.div>

				{/* Stats Cards */}
				<motion.div
					className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.6, delay: 0.2 }}
				>
					<Card className="bg-gray-900/50 border-gray-800 hover:border-gray-500/50 transition-all duration-300 backdrop-blur-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-gray-400 mb-1">Total Past Events</p>
									<p className="text-3xl font-bold text-white">
										{totalPastEvents}
									</p>
								</div>
								<TrendingDown className="h-8 w-8 text-gray-400" />
							</div>
						</CardContent>
					</Card>

					<Card className="bg-gray-900/50 border-gray-800 hover:border-green-500/50 transition-all duration-300 backdrop-blur-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-gray-400 mb-1">Completed</p>
									<p className="text-3xl font-bold text-white">
										{completedEvents}
									</p>
								</div>
								<CheckCircle className="h-8 w-8 text-green-500" />
							</div>
						</CardContent>
					</Card>

					<Card className="bg-gray-900/50 border-gray-800 hover:border-red-500/50 transition-all duration-300 backdrop-blur-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-gray-400 mb-1">Cancelled</p>
									<p className="text-3xl font-bold text-white">
										{cancelledEvents}
									</p>
								</div>
								<XCircle className="h-8 w-8 text-red-500" />
							</div>
						</CardContent>
					</Card>

					<Card className="bg-gray-900/50 border-gray-800 hover:border-blue-500/50 transition-all duration-300 backdrop-blur-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-gray-400 mb-1">Tickets Sold</p>
									<p className="text-3xl font-bold text-white">
										{totalTicketsSold}
									</p>
								</div>
								<Users className="h-8 w-8 text-blue-500" />
							</div>
						</CardContent>
					</Card>

					<Card className="bg-gray-900/50 border-gray-800 hover:border-yellow-500/50 transition-all duration-300 backdrop-blur-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-gray-400 mb-1">Refunded</p>
									<p className="text-3xl font-bold text-white">{totalRefunded}</p>
								</div>
								<AlertCircle className="h-8 w-8 text-yellow-500" />
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Search Bar */}
				<motion.div
					className="mb-8"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.6, delay: 0.3 }}
				>
					<div className="relative max-w-md">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
						<Input
							type="text"
							placeholder="Search past events..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-10 bg-gray-900/50 border-gray-800 text-white placeholder:text-gray-500 focus:border-gray-600"
						/>
					</div>
				</motion.div>

				{/* Events List */}
				{filteredEvents.length === 0 ? (
					<motion.div
						className="text-center py-16"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.6, delay: 0.4 }}
					>
						<Clock className="h-16 w-16 text-gray-600 mx-auto mb-4" />
						<h3 className="text-2xl font-semibold text-gray-400 mb-2">
							No Past Events
						</h3>
						<p className="text-gray-500">
							{searchTerm
								? "No events match your search."
								: "You don't have any past events yet."}
						</p>
					</motion.div>
				) : (
					<motion.div
						className="grid grid-cols-1 gap-6"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.6, delay: 0.4 }}
					>
						{filteredEvents.map((event, index) => (
							<motion.div
								key={event._id}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.4, delay: index * 0.1 }}
							>
								<Card className="bg-gray-900/50 border-gray-800 hover:border-gray-600/50 transition-all duration-300 overflow-hidden group">
									<CardContent className="p-0">
										<div className="flex flex-col md:flex-row">
											{/* Event Info */}
											<div className="flex-1 p-6">
												<div className="flex items-start justify-between mb-4">
													<div className="flex-1">
														<div className="flex items-center gap-2 mb-2">
															<h3 className="text-xl font-bold text-white group-hover:text-gray-300 transition-colors">
																{event.name}
															</h3>
															{event.featured && (
																<Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
																	Featured
																</Badge>
															)}
															{event.is_cancelled && (
																<Badge className="bg-red-500/20 text-red-400 border-red-500/30">
																	Cancelled
																</Badge>
															)}
															{!event.is_cancelled && (
																<Badge className="bg-green-500/20 text-green-400 border-green-500/30">
																	Completed
																</Badge>
															)}
														</div>
														<div className="flex flex-wrap gap-4 text-sm text-gray-400">
															<div className="flex items-center gap-1">
																<Calendar className="h-4 w-4" />
																{format(new Date(event.eventDate), "MMM d, yyyy")}
															</div>
															<div className="flex items-center gap-1">
																<Clock className="h-4 w-4" />
																{event.time}
															</div>
															<div className="flex items-center gap-1">
																<MapPin className="h-4 w-4" />
																{event.venue.city}, {event.venue.state}
															</div>
														</div>
													</div>

													<DropdownMenu>
														<DropdownMenuTrigger asChild>
															<Button
																variant="ghost"
																size="sm"
																className="text-gray-400 hover:text-white"
															>
																<MoreVertical className="h-4 w-4" />
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent
															align="end"
															className="bg-gray-900 border-gray-800"
														>
															<DropdownMenuItem
																onClick={() =>
																	router.push(`/events/${event._id}`)
																}
																className="text-gray-300 hover:text-white hover:bg-gray-800 cursor-pointer"
															>
																<Eye className="h-4 w-4 mr-2" />
																View Event
															</DropdownMenuItem>
															<DropdownMenuItem
																onClick={() =>
																	router.push(
																		`/seller/events/${event._id}/edit`,
																	)
																}
																className="text-gray-300 hover:text-white hover:bg-gray-800 cursor-pointer"
															>
																<Edit className="h-4 w-4 mr-2" />
																View Details
															</DropdownMenuItem>
														</DropdownMenuContent>
													</DropdownMenu>
												</div>

												{/* Stats Grid */}
												<div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 p-4 bg-gray-950/50 rounded-lg">
													<div>
														<p className="text-xs text-gray-500 mb-1">
															Tickets Sold
														</p>
														<p className="text-lg font-semibold text-white">
															{event.metrics?.soldTickets || 0}
														</p>
													</div>
													<div>
														<p className="text-xs text-gray-500 mb-1">Refunded</p>
														<p className="text-lg font-semibold text-yellow-400">
															{event.metrics?.refundedTickets || 0}
														</p>
													</div>
													<div>
														<p className="text-xs text-gray-500 mb-1">Cancelled</p>
														<p className="text-lg font-semibold text-red-400">
															{event.metrics?.cancelledTickets || 0}
														</p>
													</div>
												</div>
											</div>
										</div>
									</CardContent>
								</Card>
							</motion.div>
						))}
					</motion.div>
				)}
			</div>
		</div>
	);
}
