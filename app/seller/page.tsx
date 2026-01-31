"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Plus,
	Calendar,
	MapPin,
	Users,
	Eye,
	Edit,
	QrCode,
	Search,
	MoreVertical,
	Zap,
	Star,
	Clock,
	AlertCircle,
	CheckCircle,
	BarChart3,
	Target,
	Wallet,
	History,
	Trash2,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";
import CreatePaymentSubaccount from "@/components/CreatepaymentSubaccount";
import PaystackAccountDialog from "@/components/PaystackAccountDialog";

export default function DashBoardPage() {
	const { user, isLoaded } = useUser();
	const router = useRouter();
	const [searchTerm, setSearchTerm] = useState("");
	const [filterStatus, setFilterStatus] = useState<
		"all" | "active" | "inactive"
	>("all");
	const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
	const [selectedEventId, setSelectedEventId] = useState<Id<"events"> | null>(
		null,
	);
	const [cancelling, setCancelling] = useState(false);

	// Only call queries when user is loaded and has an ID
	const events = useQuery(
		api.events.getSellerEvents,
		isLoaded && user?.id ? { userId: user.id } : "skip"
	);

	const paystackSubAccountCode = useQuery(
		api.users.getUsersPaystackAccountCode,
		isLoaded && user?.id ? { userId: user.id } : "skip"
	);

	const cancelEvent = useMutation(api.events.cancelEvent);

	// Show loading state while user or account data is loading
	if (!isLoaded || paystackSubAccountCode === undefined) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-black text-white">
				<div className="text-center">
					<div className="relative mb-8">
						<div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
						<Zap className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />
					</div>
					<h2 className="text-2xl font-bold mb-2">Loading Dashboard...</h2>
					<p className="text-gray-400">Please wait...</p>
				</div>
			</div>
		);
	}

	// Only show setup form if account code is actually missing (null or empty string)
	if (!paystackSubAccountCode || paystackSubAccountCode === "") {
		return <CreatePaymentSubaccount />;
	}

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
							<h2 className="text-2xl font-bold mb-2">Loading Dashboard...</h2>
							<p className="text-gray-400">Fetching your event data</p>
						</div>
					</div>
				</div>
			</div>
		);
	}

	// Filter for upcoming/ongoing events only (not past events)
	const upcomingOngoingEvents = events.filter(
		(event) => event.eventDate >= Date.now(),
	);
	const pastEvents = events.filter((event) => event.eventDate < Date.now());

	// Filter events based on search and status (only upcoming/ongoing)
	const filteredEvents = upcomingOngoingEvents.filter((event) => {
		const matchesSearch = event.name
			.toLowerCase()
			.includes(searchTerm.toLowerCase());
		const matchesStatus =
			filterStatus === "all" ||
			(filterStatus === "active" ? event.active : !event.active);
		return matchesSearch && matchesStatus;
	});

	// Calculate stats for upcoming/ongoing events only
	const totalEvents = upcomingOngoingEvents.length;
	const activeEvents = upcomingOngoingEvents.filter((e) => e.active).length;
	const upcomingEvents = upcomingOngoingEvents.length;
	const totalCategories = new Set(upcomingOngoingEvents.map((e) => e.category))
		.size;
	const featuredEvents = upcomingOngoingEvents.filter((e) => e.featured)
		.length;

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

	const handleCancelEvent = async () => {
		if (!selectedEventId) return;

		setCancelling(true);
		try {
			await cancelEvent({ eventId: selectedEventId });
			toast.success("Event cancelled successfully");
			setCancelDialogOpen(false);
			setSelectedEventId(null);
		} catch (error) {
			if (error instanceof Error) {
				// Check if error is a ConvexError with additional data
				const errorMessage = error.message;

				// Try to extract guidance from error if present
				try {
					const errorData = JSON.parse(errorMessage);
					if (errorData.guidance) {
						toast.error(errorData.guidance, { duration: 10000 });
					} else if (errorData.message) {
						toast.error(errorData.message);
					} else {
						toast.error(errorMessage);
					}
				} catch {
					// Not JSON, just show the message
					toast.error(errorMessage);
				}
			} else {
				toast.error("Failed to cancel event");
			}
		} finally {
			setCancelling(false);
		}
	};

	return (
		<div className="min-h-screen bg-black text-white">
			{/* Animated Background */}
			<div className="fixed inset-0 overflow-hidden pointer-events-none">
				<div className="absolute top-20 left-10 w-32 h-32 bg-red-500/5 rounded-full animate-pulse"></div>
				<div className="absolute bottom-20 right-10 w-48 h-48 bg-red-500/3 rounded-full animate-pulse delay-1000"></div>
				<div className="absolute top-1/2 left-1/4 w-24 h-24 bg-red-500/5 rounded-full animate-pulse delay-500"></div>
			</div>

			<div className="relative container mx-auto px-4 py-8">
				{/* Header */}
				<motion.div
					className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between mb-8"
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
				>
					<div>
						<h1 className="text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
							Seller Dashboard
						</h1>
						<p className="text-xl text-gray-300">
							Manage your events and track performance
						</p>
					</div>
					<motion.div
						whileHover={{ scale: 1.05 }}
						className="gap-2 grid"
						whileTap={{ scale: 0.95 }}
					>
						<Button
							onClick={() => router.push("/seller/new-event")}
							size="lg"
							className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-red-500/25"
						>
							<Plus className="h-5 w-5 mr-2" />
							Create Event
						</Button>
						<Button
							onClick={() => router.push("/seller/payouts")}
							size="lg"
							variant="outline"
							className="border-red-600 text-red-500 hover:bg-red-600/10 px-8 py-4 "
						>
							<Wallet className="h-5 w-5 mr-2" />
							Payouts
						</Button>
						<Button
							onClick={() => router.push("/seller/events/previous")}
							size="lg"
							variant="outline"
							className="border-gray-600 text-gray-400 hover:bg-gray-600/10 px-8 py-4 "
						>
							<History className="h-5 w-5 mr-2" />
							Previous Events {pastEvents.length > 0 && `(${pastEvents.length})`}
						</Button>
						<PaystackAccountDialog subaccountId={paystackSubAccountCode} />
					</motion.div>
				</motion.div>

				{/* Stats Cards */}
				<motion.div
					className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8"
					variants={containerVariants}
					initial="hidden"
					animate="visible"
				>
					<motion.div>
						<Card className="bg-gray-900/50 border-gray-800 hover:border-red-500/50 transition-all duration-300 backdrop-blur-sm">
							<CardContent className="p-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-gray-400 mb-1">Total Events</p>
										<p className="text-3xl font-bold text-white">
											{totalEvents}
										</p>
									</div>
									<div className="p-3 bg-red-500/20 rounded-full">
										<Calendar className="h-8 w-8 text-red-500" />
									</div>
								</div>
							</CardContent>
						</Card>
					</motion.div>

					<motion.div>
						<Card className="bg-gray-900/50 border-gray-800 hover:border-green-500/50 transition-all duration-300 backdrop-blur-sm">
							<CardContent className="p-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-gray-400 mb-1">Active Events</p>
										<p className="text-3xl font-bold text-white">
											{activeEvents}
										</p>
									</div>
									<div className="p-3 bg-green-500/20 rounded-full">
										<CheckCircle className="h-8 w-8 text-green-500" />
									</div>
								</div>
							</CardContent>
						</Card>
					</motion.div>

					<motion.div>
						<Card className="bg-gray-900/50 border-gray-800 hover:border-blue-500/50 transition-all duration-300 backdrop-blur-sm">
							<CardContent className="p-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-gray-400 mb-1">Upcoming</p>
										<p className="text-3xl font-bold text-white">
											{upcomingEvents}
										</p>
									</div>
									<div className="p-3 bg-blue-500/20 rounded-full">
										<Clock className="h-8 w-8 text-blue-500" />
									</div>
								</div>
							</CardContent>
						</Card>
					</motion.div>

					<motion.div>
						<Card className="bg-gray-900/50 border-gray-800 hover:border-yellow-500/50 transition-all duration-300 backdrop-blur-sm">
							<CardContent className="p-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-gray-400 mb-1">Featured</p>
										<p className="text-3xl font-bold text-white">
											{featuredEvents}
										</p>
									</div>
									<div className="p-3 bg-yellow-500/20 rounded-full">
										<Star className="h-8 w-8 text-yellow-500" />
									</div>
								</div>
							</CardContent>
						</Card>
					</motion.div>

					<motion.div>
						<Card className="bg-gray-900/50 border-gray-800 hover:border-purple-500/50 transition-all duration-300 backdrop-blur-sm">
							<CardContent className="p-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-gray-400 mb-1">Categories</p>
										<p className="text-3xl font-bold text-white">
											{totalCategories}
										</p>
									</div>
									<div className="p-3 bg-purple-500/20 rounded-full">
										<Target className="h-8 w-8 text-purple-500" />
									</div>
								</div>
							</CardContent>
						</Card>
					</motion.div>
				</motion.div>

				{/* Search and Filters */}
				<motion.div
					className="mb-8"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.8 }}
				>
					<Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm">
						<CardContent className="p-6">
							<div className="flex flex-col lg:flex-row gap-4 items-center">
								<div className="relative flex-1">
									<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
									<Input
										placeholder="Search your events..."
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
										className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400"
									/>
								</div>
								<div className="flex gap-2">
									<Button
										variant={filterStatus === "all" ? "default" : "outline"}
										size="sm"
										onClick={() => setFilterStatus("all")}
										className={
											filterStatus === "all"
												? "bg-red-600 hover:bg-red-700"
												: "border-gray-600 text-gray-300 bg-transparent"
										}
									>
										All
									</Button>
									<Button
										variant={filterStatus === "active" ? "default" : "outline"}
										size="sm"
										onClick={() => setFilterStatus("active")}
										className={
											filterStatus === "active"
												? "bg-red-600 hover:bg-red-700"
												: "border-gray-600 text-gray-300 bg-transparent"
										}
									>
										Active
									</Button>
									<Button
										variant={
											filterStatus === "inactive" ? "default" : "outline"
										}
										size="sm"
										onClick={() => setFilterStatus("inactive")}
										className={
											filterStatus === "inactive"
												? "bg-red-600 hover:bg-red-700"
												: "border-gray-600 text-gray-300 bg-transparent"
										}
									>
										Inactive
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Events Content */}
				<AnimatePresence mode="wait">
					{filteredEvents.length === 0 ? (
						<motion.div
							key="empty-state"
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.9 }}
							transition={{ duration: 0.5 }}
						>
							<Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm">
								<CardContent className="p-12 text-center">
									<div className="relative mb-8">
										<div className="w-32 h-32 bg-gray-800 rounded-full mx-auto flex items-center justify-center">
											<Calendar className="h-16 w-16 text-gray-600" />
										</div>
										<div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
											<span className="text-white text-sm font-bold">0</span>
										</div>
									</div>
									<h3 className="text-2xl font-bold mb-4 text-gray-300">
										{events.length === 0 ? "No Events Yet" : "No Events Found"}
									</h3>
									<p className="text-gray-500 mb-8 max-w-md mx-auto">
										{events.length === 0
											? "Create your first event to get started selling tickets and building your rave empire!"
											: "Try adjusting your search or filters to find your events."}
									</p>
									<div className="flex flex-col sm:flex-row gap-4 justify-center">
										<Button
											onClick={() => router.push("/seller/new-event")}
											className="bg-red-600 hover:bg-red-700"
										>
											<Plus className="h-4 w-4 mr-2" />
											Create Your First Event
										</Button>
										{events.length > 0 && (
											<Button
												onClick={() => {
													setSearchTerm("");
													setFilterStatus("all");
												}}
												variant="outline"
												className="border-gray-600 text-gray-300 bg-transparent"
											>
												Clear Filters
											</Button>
										)}
									</div>
								</CardContent>
							</Card>
						</motion.div>
					) : (
						<motion.div
							key="events-list"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.5 }}
						>
							<Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm overflow-hidden">
								<CardHeader className="bg-gray-800/50 border-b border-gray-700">
									<div className="flex items-center justify-between">
										<CardTitle className="text-xl font-bold text-white flex items-center gap-2">
											<BarChart3 className="h-6 w-6 text-red-500" />
											Your Events ({filteredEvents.length})
										</CardTitle>
										<div className="flex items-center gap-2 text-sm text-gray-400">
											<AlertCircle className="h-4 w-4" />
											Add tickets to enable events
										</div>
									</div>
								</CardHeader>

								<div className="overflow-x-auto">
									<motion.div
										variants={containerVariants}
										initial="hidden"
										animate="visible"
									>
										{filteredEvents.map((event, index) => (
											<motion.div
												key={event._id}
												custom={index}
												className="border-b border-gray-800 last:border-b-0 hover:bg-gray-800/30 transition-colors"
											>
												<div className="p-6">
													<div className="flex flex-col lg:flex-row lg:items-center gap-4">
														{/* Event Info */}
														<div className="flex-1 min-w-0">
															<div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
																<div className="flex-1">
																	<div className="flex items-center gap-2 mb-2">
																		<h3 className="text-lg font-bold text-white truncate">
																			{event.name}
																		</h3>
																		{event.featured && (
																			<Badge className="bg-yellow-600 text-white">
																				<Star className="h-3 w-3 mr-1" />
																				Featured
																			</Badge>
																		)}
																	</div>

																	<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
																		<div className="flex items-center gap-2 text-gray-300">
																			<Target className="h-4 w-4 text-red-500" />
																			<Badge
																				variant="outline"
																				className="border-gray-600 text-gray-300"
																			>
																				{event.category}
																			</Badge>
																		</div>
																		<div className="flex items-center gap-2 text-gray-300">
																			<Calendar className="h-4 w-4 text-red-500" />
																			<span>
																				{format(
																					new Date(event.eventDate),
																					"MMM d, yyyy",
																				)}
																			</span>
																		</div>
																		<div className="flex items-center gap-2 text-gray-300">
																			<MapPin className="h-4 w-4 text-red-500" />
																			<span className="truncate">
																				{event.venue?.name}
																			</span>
																		</div>
																	</div>
																</div>

																{/* Actions */}
																<div className="flex items-center gap-2">
																	<Button
																		asChild
																		size="sm"
																		variant="outline"
																		className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-700"
																	>
																		<Link href={`/events/${event._id}`}>
																			<Eye className="h-4 w-4 mr-1" />
																			View
																		</Link>
																	</Button>

																	<Link
																		href={`/scanner/${event._id}`}
																		className="flex border-gray-600 px-2 border p-1 rounded-md text-white bg-transparent items-center w-full"
																	>
																		<QrCode className="h-4 w-4 mr-2" />
																		Scan
																	</Link>

																	<DropdownMenu>
																		<DropdownMenuTrigger asChild>
																			<Button
																				size="sm"
																				variant="outline"
																				className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-700"
																			>
																				<MoreVertical className="h-4 w-4" />
																			</Button>
																		</DropdownMenuTrigger>
																		<DropdownMenuContent className="bg-gray-800 border-gray-700">
																			<DropdownMenuItem className="text-gray-300 hover:bg-gray-700">
																				<Link
																					href={`/seller/events/${event._id}/tickets`}
																					className="flex items-center w-full"
																				>
																					<Users className="h-4 w-4 mr-2" />
																					Manage Tickets
																				</Link>
																			</DropdownMenuItem>
																			<DropdownMenuItem className="text-gray-300 hover:bg-gray-700">
																				<Link
																					href={`/seller/events/${event._id}/edit`}
																					className="flex items-center w-full"
																				>
																					<Edit className="h-4 w-4 mr-2" />
																					Edit Event
																				</Link>
																			</DropdownMenuItem>
																			<DropdownMenuItem className="text-gray-300 hover:bg-gray-700">
																				<Link
																					href={`/scanner/${event._id}`}
																					className="flex items-center w-full"
																				>
																					<QrCode className="h-4 w-4 mr-2" />
																					Scan Tickets
																				</Link>
																			</DropdownMenuItem>
																			<DropdownMenuItem
																				className="text-red-400 hover:bg-red-900/20 hover:text-red-300"
																				onClick={() => {
																					setSelectedEventId(event._id);
																					setCancelDialogOpen(true);
																				}}
																			>
																				<Trash2 className="h-4 w-4 mr-2" />
																				Cancel Event
																			</DropdownMenuItem>
																		</DropdownMenuContent>
																	</DropdownMenu>
																</div>
															</div>
														</div>
													</div>
												</div>
											</motion.div>
										))}
									</motion.div>
								</div>
							</Card>
						</motion.div>
					)}
				</AnimatePresence>

				{/* Cancel Event Confirmation Dialog */}
				<Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
					<DialogContent className="bg-gray-900 border-gray-800">
						<DialogHeader>
							<DialogTitle className="text-white">Cancel Event</DialogTitle>
							<DialogDescription className="text-gray-400">
								Are you sure you want to cancel this event? This action cannot be
								undone. If there are active ticket holders, you will need to
								contact support for refund processing.
							</DialogDescription>
						</DialogHeader>
						<DialogFooter>
							<Button
								variant="outline"
								onClick={() => setCancelDialogOpen(false)}
								disabled={cancelling}
								className="border-gray-600"
							>
								Close
							</Button>
							<Button
								onClick={handleCancelEvent}
								disabled={cancelling}
								className="bg-red-600 hover:bg-red-700"
							>
								{cancelling ? "Cancelling..." : "Confirm Cancellation"}
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</div>
		</div>
	);
}
