"use client";

import { useState, useEffect } from "react";
import {
	Calendar,
	MapPin,
	Info,
	CreditCard,
	AlertCircle,
	ChevronDown,
	ChevronUp,
	PencilIcon,
	Check,
	Clock,
	OctagonXIcon,
	RefreshCw,
	Share2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import { useStorageUrl } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import { SignInButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { formatValue } from "@/lib/helper";
import { toast } from "sonner";
import { getConvexClient } from "@/lib/convex";
import { EventStructuredData } from "@/components/EventStructuredData";

export default function EventDetailPage() {
	const [showAll, setShowAll] = useState(false);
	const [activeFaq, setActiveFaq] = useState<number | null>(null);
	const params = useParams();
	const { user } = useUser();
	const router = useRouter();
	const [selectedTicket, setSelectedTicket] = useState<Doc<"tickets"> | null>(
		null,
	);
	const [isLoading, setIsLoading] = useState(false);
	const [isPaystackOpen, setIsPaystackOpen] = useState(false);
	const userTicket = useQuery(api.purchases.getUserTicketForEvent, {
		eventId: params.id as Id<"events">,
		userId: user?.id ?? "",
	});
	const event = useQuery(api.events.getById, {
		eventId: params.id as Id<"events">,
	});
	const tickets = useQuery(api.tickets.getEventTickets, {
		eventId: event?._id as Id<"events">,
	});
	const availability = useQuery(api.events.getEventAvailability, {
		eventId: params.id as Id<"events">,
	});
	const freeTicketCount = useQuery(api.events.getUserFreeTicketCount, {
		userId: user?.id ?? "",
		eventId: params.id as Id<"events">,
	});
	const userData = useQuery(api.users.getUserById, {
		userId: user?.id ?? "",
	});
	const claimFreeTicket = useMutation(api.events.claimFreeTicket);
	const imageUrl = useStorageUrl(event?.imageStorageId);

	// Handle browser back button when Paystack modal is open
	useEffect(() => {
		const handlePopState = (e: PopStateEvent) => {
			if (isPaystackOpen) {
				// Prevent actual navigation and just close the modal
				e.preventDefault();
				setIsPaystackOpen(false);
				// Push state back to keep user on the page
				window.history.pushState(null, "", window.location.href);
			}
		};

		if (isPaystackOpen) {
			// Push a new state when modal opens
			window.history.pushState(null, "", window.location.href);
			window.addEventListener("popstate", handlePopState);
		}

		return () => {
			window.removeEventListener("popstate", handlePopState);
		};
	}, [isPaystackOpen]);

	if (!event || !availability) {
		return (
			<div className="min-h-screen bg-black text-white">
				<div className="container mx-auto px-4 py-8">
					<div className="flex items-center justify-center min-h-[60vh]">
						<div className="text-center">
							<RefreshCw className="h-12 w-12 text-red-500 mx-auto mb-4 animate-spin" />
							<h2 className="text-2xl font-bold mb-2">Loading...</h2>
							<p className="text-gray-400">
								Please wait while we fetch the correct information.
							</p>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (!event) {
		return (
			<div className="pb-16 text-center">
				<div className="container-custom">
					<h2 className="text-2xl font-bold mb-4">Event Not Found</h2>
					<p className="mb-6">
						Sorry, the event you&apos;re looking for doesn&apos;t exist or has
						been removed.
					</p>
					<Link href="/events" className="btn btn-primary">
						Browse All Events
					</Link>
				</div>
			</div>
		);
	}

	const formattedDate = new Date(event.eventDate).toLocaleDateString("en-NG", {
		timeZone: "Africa/Lagos",
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric",
	});

	const toggleFaq = (index: number) => {
		setActiveFaq(activeFaq === index ? null : index);
	};
	const isPastEvent = event.eventDate < Date.now();

	const isEventOwner = user?.id === event?.userId;
	const eventID = event._id;

	const pubKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!;

	const handlePurchase = async (
		price: number | undefined,
		ticketId: Id<"tickets">,
	) => {
		if (!user) return;
		if (!selectedTicket) {
			toast.error("Please select a ticket type");
			return;
		}

		const convex = getConvexClient();

		const event = await convex.query(api.events.getById, { eventId: eventID });
		if (!event) throw new Error("Event not found");

		try {
			setIsLoading(true);

			// Branch: Free ticket claim
			if (price === 0) {
				try {
					await claimFreeTicket({
						eventId: eventID,
						ticketId: ticketId,
						userId: user.id,
					});

					toast.success(
						"Free ticket claimed successfully! Check your email for your QR code.",
						{
							duration: 5000,
						},
					);
					router.push("/tickets");
				} catch (error) {
					console.error("Free ticket claim error:", error);

					const convexError = error as { data?: { code?: string; message?: string }; message?: string };
					if (convexError.data?.code === "EMAIL_NOT_VERIFIED") {
						toast.error(
							"Please verify your email address before claiming free tickets.",
							{
								duration: 7000,
								action: {
									label: "Verify Email",
									onClick: () => {
										// Redirect to Clerk user profile for verification
										window.location.href = "/user-profile";
									},
								},
							},
						);
					} else if (convexError.data?.code === "FREE_TICKET_LIMIT_REACHED") {
						toast.error(convexError.data.message || "Free ticket limit reached", { duration: 5000 });
					} else {
						toast.error(
							convexError.message || "Failed to claim free ticket. Please try again.",
						);
					}
				} finally {
					setIsLoading(false);
				}
				return;
			}

			// Existing paid ticket flow
			if (price) {
				const email = await convex.query(api.users.getUserEmail, {
					userId: user.id,
				});

				// Dynamically import Paystack only on client-side when needed
				const Paystack = (await import("@paystack/inline-js")).default;
				const popup = new Paystack();
				const txOptions = {
					key: pubKey ?? "",
					email: email ?? "",
					amount: price * 100,
					// CRITICAL: Pass metadata for webhook verification
					metadata: {
						eventId: eventID,
						ticketId: ticketId,
						userId: user.id,
					},
					onSuccess: () => {
						// SECURITY: Don't create purchase here - webhook will do it after verification
						setIsPaystackOpen(false);
						toast.success("Payment successful! You'll receive your ticket via email shortly.", {
							duration: 5000,
						});
						// Redirect to tickets page
						router.push("/tickets");
					},
					onCancel: () => {
						setIsPaystackOpen(false);
						toast.error("Payment cancelled.");
					},
					onError: (error: unknown) => {
						console.error("Payment error:", error);
						setIsPaystackOpen(false);
						toast.error("Payment failed. Please try again.");
					},
				};
				setIsPaystackOpen(true);
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				popup.newTransaction(txOptions as any);
			} else {
				toast.error("Price is invalid");
			}
		} catch (error) {
			console.error("Error creating checkout session:", error);
			toast.error("Error creating transaction");
		} finally {
			setIsLoading(false);
		}
	};

	const handleCopyLink = async () => {
		const eventUrl = `${process.env.NEXT_PUBLIC_APP_URL}/events/${event._id}`;
		try {
			await navigator.clipboard.writeText(eventUrl);
			toast.success("Event link copied to clipboard!");
		} catch (error) {
			console.error("Failed to copy link:", error);
			toast.error("Failed to copy link. Please try again.");
		}
	};

	const renderTicketStatus = () => {
		if (!user) return null;

		if (isEventOwner) {
			return (
				<div className="mt-4">
					<button
						onClick={(e) => {
							e.stopPropagation();
							router.push(`/seller/events/${event._id}/edit`);
						}}
						className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200 shadow-sm flex items-center justify-center gap-2"
					>
						<PencilIcon className="w-5 h-5" />
						Edit Event
					</button>
				</div>
			);
		}

		if (userTicket) {
			return (
				<div className="mt-4 flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
					<div className="flex items-center">
						<Check className="w-5 h-5 text-green-600 mr-2" />
						<span className="text-green-700 font-medium">
							You have a ticket!
						</span>
					</div>
					<button
						onClick={() => router.push(`/tickets/${userTicket._id}`)}
						className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-full font-medium shadow-sm transition-colors duration-200 flex items-center gap-1"
					>
						View your ticket
					</button>
				</div>
			);
		}

		return null;
	};

	const lowestPrice = tickets && tickets.length > 0
		? Math.min(...tickets.map((t) => t.price ?? 0))
		: undefined;

	return (
		<div className="pb-16 bg-black min-h-screen">
			<EventStructuredData
				event={event}
				imageUrl={imageUrl}
				lowestPrice={lowestPrice}
			/>
			{/* Hero Image Section */}
			<div className="relative w-full bg-neutral-950">
				<div className="container mx-auto px-4 py-8 md:py-12">
					<div className="relative w-full h-[300px] md:h-[450px] lg:h-[550px] rounded-2xl overflow-hidden bg-neutral-900 shadow-2xl">
						{imageUrl && (
							<Image
								src={imageUrl}
								alt={event.name}
								fill
								className="w-full h-full object-contain"
								priority
							/>
						)}
					</div>
				</div>
			</div>

			{/* Content Section */}
			<div className="container mx-auto px-4 pt-8">
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					<div className="lg:col-span-2">
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5 }}
							className="bg-neutral-900 border border-red-800/50 text-white rounded-xl shadow-2xl p-6 md:p-8 mb-8"
						>
							{/* Event Title */}
							<div className="mb-6">
								<div className="flex items-start justify-between gap-4">
									<h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent">
										{event.name}
									</h1>
									<button
										onClick={handleCopyLink}
										className="flex items-center gap-2 px-4 py-2 bg-red-900/30 hover:bg-red-900/50 border border-red-600/50 rounded-lg transition-all duration-200 text-white font-medium text-sm whitespace-nowrap mt-1"
										title="Copy event link"
									>
										<Share2 className="h-4 w-4" />
										<span className="hidden sm:inline">Share</span>
									</button>
								</div>
							</div>

							{/* Event Info Grid */}
							<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 bg-neutral-950/50 rounded-lg p-6 border border-red-900/30">
								<div className="flex items-start gap-3">
									<div className="p-2 bg-red-900/30 rounded-lg">
										<Calendar className="h-6 w-6 text-red-400" />
									</div>
									<div>
										<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
											Date
										</p>
										<p className="font-semibold text-white text-sm">
											{formattedDate}
										</p>
									</div>
								</div>
								<div className="flex items-start gap-3">
									<div className="p-2 bg-red-900/30 rounded-lg">
										<Clock className="h-6 w-6 text-red-400" />
									</div>
									<div>
										<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
											Time
										</p>
										<p className="font-semibold text-white text-sm">
											{(() => {
												const [hoursStr, minutesStr] = event.time.split(":");
												const hours = parseInt(hoursStr);
												const period = hours >= 12 ? "PM" : "AM";
												const hour12 = hours % 12 || 12;
												return `${hour12}:${minutesStr || "00"} ${period} WAT`;
											})()}
										</p>
									</div>
								</div>
								<div className="flex items-start gap-3">
									<div className="p-2 bg-red-900/30 rounded-lg">
										<MapPin className="h-6 w-6 text-red-400" />
									</div>
									<div>
										<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
											Venue
										</p>
										<p className="font-semibold text-white text-sm">
											{event.venue.name}
										</p>
									</div>
								</div>
							</div>

							{/* About Section */}
							<div className="mb-8">
								<h2 className="text-2xl font-bold mb-4 text-red-400">
									About This Event
								</h2>
								<div
									className={`text-gray-300 leading-relaxed ${!showAll && "line-clamp-4"}`}
								>
									<p>{event.description}</p>
								</div>
								{event.description.length > 200 && (
									<button
										onClick={() => setShowAll(!showAll)}
										className="text-red-400 font-medium mt-3 hover:text-red-300 flex items-center"
									>
										{showAll ? (
											<>
												<span>Show Less</span>
												<ChevronUp className="ml-1 h-4 w-4" />
											</>
										) : (
											<>
												<span>Read More</span>
												<ChevronDown className="ml-1 h-4 w-4" />
											</>
										)}
									</button>
								)}
							</div>

							{/* Venue Section */}
							<div className="mb-8 bg-neutral-950/50 rounded-lg p-6 border border-red-900/30">
								<h2 className="text-2xl font-bold mb-4 text-red-400">
									Venue Information
								</h2>
								<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
									<div className="flex items-start gap-3">
										<MapPin className="h-5 w-5 text-red-400 mt-1 flex-shrink-0" />
										<div>
											<h3 className="font-semibold text-lg text-white mb-1">
												{event.venue.name}
											</h3>
											<p className="text-gray-400 text-sm">
												{event.venue.address}, {event.venue.city},{" "}
												{event.venue.state} {event.venue.zipCode}
											</p>
										</div>
									</div>
									<Link
										href={`https://maps.google.com/?q=${event.venue.address},${event.venue.city},${event.venue.state}`}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-semibold transition-all bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl whitespace-nowrap"
									>
										Get Directions
									</Link>
								</div>
							</div>

							{/* FAQ Section */}
							<div>
								<h2 className="text-2xl font-bold mb-4 text-red-400">
									Frequently Asked Questions
								</h2>
								<div className="space-y-3">
									{faqs.map((faq, index) => (
										<div
											key={index}
											className="border border-red-900/30 rounded-lg overflow-hidden bg-neutral-950/30"
										>
											<button
												className="w-full flex justify-between items-center p-4 text-left font-medium hover:bg-red-900/10 transition-colors"
												onClick={() => toggleFaq(index)}
											>
												<span className="text-white">{faq.question}</span>
												{activeFaq === index ? (
													<ChevronUp className="h-5 w-5 text-red-400 flex-shrink-0" />
												) : (
													<ChevronDown className="h-5 w-5 text-red-400 flex-shrink-0" />
												)}
											</button>
											<AnimatePresence>
												{activeFaq === index && (
													<motion.div
														initial={{ height: 0 }}
														animate={{ height: "auto" }}
														exit={{ height: 0 }}
														transition={{ duration: 0.3 }}
														className="overflow-hidden"
													>
														<div className="p-4 pt-0 text-gray-300 border-t border-red-900/30">
															{faq.answer}
														</div>
													</motion.div>
												)}
											</AnimatePresence>
										</div>
									))}
								</div>
							</div>
						</motion.div>
					</div>

					{/* Tickets Sidebar */}
					<div>
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.2 }}
							className="bg-neutral-900 border border-red-800/50 text-white rounded-xl shadow-2xl p-6 sticky top-24"
						>
							<div className="mb-6">
								<h2 className="text-2xl font-bold mb-2 text-red-400">
									Tickets
								</h2>
								<p className="text-gray-400 text-sm">Select your ticket type</p>
							</div>

							{user &&
								!userData?.emailVerified &&
								tickets?.some((t) => (t.price ?? 0) === 0) && (
									<div className="mb-4 p-4 bg-yellow-900/20 border border-yellow-600/50 rounded-lg">
										<div className="flex items-start gap-3">
											<AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
											<div>
												<h3 className="text-sm font-semibold text-yellow-300 mb-1">
													Email Verification Required
												</h3>
												<p className="text-xs text-yellow-200 mb-2">
													This event has free tickets. You must verify your email
													address before claiming them.
												</p>
												<a
													href="/user-profile"
													className="text-xs text-yellow-400 hover:text-yellow-300 underline"
												>
													Verify your email →
												</a>
											</div>
										</div>
									</div>
								)}

							<div className="space-y-4">
								{tickets?.map((ticket) => {
									const available =
										(ticket.totalQuantity || 0) - (ticket.soldQuantity || 0);
									const isSelected = selectedTicket?._id === ticket._id;

									return (
										<div
											key={ticket._id}
											className={`border rounded-lg p-5 cursor-pointer transition-all ${
												available === 0
													? "border-gray-700 bg-neutral-800/30 cursor-not-allowed opacity-50"
													: isSelected
														? "border-red-500 bg-red-900/20 shadow-lg shadow-red-900/30"
														: "border-red-900/30 hover:border-red-600/50 bg-neutral-950/30"
											}`}
											onClick={() => available > 0 && setSelectedTicket(ticket)}
										>
											<div className="flex items-center justify-between">
												<div className="flex-1">
													<div className="flex items-center gap-3 mb-2">
														<h3 className="text-base font-bold text-white">
															{ticket.name}
														</h3>
														<span
															className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
																ticket.type === "vip"
																	? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
																	: ticket.type === "premium"
																		? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
																		: "bg-green-500/20 text-green-300 border border-green-500/30"
															}`}
														>
															{ticket.type}
														</span>
													</div>
													<div className="text-sm">
														{available > 0 ? (
															<span className="text-green-400 font-medium">
																{event.showTicketCount !== false
																	? `${available} available`
																	: "Available"}
															</span>
														) : (
															<span className="text-red-400 font-medium">
																Sold out
															</span>
														)}
													</div>
												</div>
												<div className="text-right">
													<div className="text-xl font-bold text-red-400">
														{ticket.price === 0 ? (
															<span className="text-green-400">FREE</span>
														) : (
															`₦${formatValue((ticket.price ?? 0).toFixed(2))}`
														)}
													</div>
													<div className="text-xs text-gray-400">
														{ticket.price === 0 ? "Limited availability" : "per ticket"}
													</div>
												</div>
											</div>

											{isSelected && available > 0 && (
												<div className="mt-4 pt-4 border-t border-red-900/50">
													<div className="flex items-center justify-between">
														<span className="text-sm text-gray-400">
															Total:
														</span>
														<span className="text-lg font-bold text-white">
															{ticket.price === 0 ? (
																<span className="text-green-400">FREE</span>
															) : (
																`₦${formatValue((ticket.price ?? 0).toFixed(2))}`
															)}
														</span>
													</div>
												</div>
											)}
										</div>
									);
								})}

								{user ? (
									<div className="pt-4 border-t border-red-900/30">
										{isEventOwner ? (
											<div className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-neutral-800 text-gray-300 rounded-lg border border-red-900/30">
												<OctagonXIcon className="w-5 h-5" />
												<span className="text-sm">
													You cannot buy a ticket for your own events
												</span>
											</div>
										) : isPastEvent ? (
											<div className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-neutral-800 text-gray-400 rounded-lg cursor-not-allowed border border-red-900/30">
												<Clock className="w-5 h-5" />
												<span className="text-sm">Event has ended</span>
											</div>
										) : (
											selectedTicket && (
												<div>
													{selectedTicket.price === 0 &&
														freeTicketCount &&
														freeTicketCount.remaining > 0 && (
															<div className="mb-3 p-2 bg-green-900/20 border border-green-600/30 rounded text-xs text-green-300">
																You can claim {freeTicketCount.remaining} more free
																ticket(s) for this event
															</div>
														)}
													{selectedTicket.price === 0 &&
														freeTicketCount &&
														freeTicketCount.remaining === 0 && (
															<div className="mb-3 p-2 bg-red-900/20 border border-red-600/30 rounded text-xs text-red-300">
																You&apos;ve reached the limit of {freeTicketCount.limit} free
																tickets for this event
															</div>
														)}
													<button
														onClick={() =>
															handlePurchase(
																selectedTicket.price,
																selectedTicket._id,
															)
														}
														disabled={
															isLoading ||
															(selectedTicket.price === 0 &&
																freeTicketCount?.remaining === 0)
														}
														className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 rounded-lg font-bold text-base transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
													>
														{isLoading
															? "Processing..."
															: selectedTicket.price === 0
																? freeTicketCount?.remaining === 0
																	? "Limit Reached"
																	: "Claim Free Ticket"
																: `Purchase - ₦${formatValue((selectedTicket.price ?? 0).toFixed(2))}`}
													</button>
												</div>
											)
										)}
										<div onClick={(e) => e.stopPropagation()}>
											{!isPastEvent && renderTicketStatus()}
										</div>
									</div>
								) : (
									<div className="pt-4 border-t border-red-900/30">
										<SignInButton>
											<Button className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl">
												Sign in to buy tickets
											</Button>
										</SignInButton>
									</div>
								)}
							</div>
							{/* Info Section */}
							<div className="mt-6 pt-6 border-t border-red-900/30 space-y-4">
								<div className="text-xs text-gray-400 space-y-3">
									<div className="flex items-start gap-2">
										<CreditCard className="h-4 w-4 mt-0.5 text-red-400 flex-shrink-0" />
										<span>
											Secure checkout with all major credit cards and digital
											payment methods.
										</span>
									</div>
									<div className="flex items-start gap-2">
										<Info className="h-4 w-4 mt-0.5 text-red-400 flex-shrink-0" />
										<span>
											All ticket prices include service and facility fees.
										</span>
									</div>
									<div className="flex items-start gap-2">
										<AlertCircle className="h-4 w-4 mt-0.5 text-red-400 flex-shrink-0" />
										<span>
											Only purchase tickets from authorized platforms to ensure
											validity.
										</span>
									</div>
								</div>
							</div>
						</motion.div>
					</div>
				</div>
			</div>
		</div>
	);
}

const faqs = [
	{
		question: "Are there age restrictions for this event?",
		answer:
			"This event is open to all ages. However, attendees under 16 years must be accompanied by an adult (18+).",
	},
	{
		question: "What items are prohibited?",
		answer:
			"Prohibited items include: outside food and beverages, professional cameras, selfie sticks, large bags, and any dangerous items. Small purses and clear bags are allowed.",
	},
	{
		question: "Is there parking available at the venue?",
		answer:
			"Yes, the venue offers paid parking facilities. We recommend arriving early or using public transportation as parking spaces are limited.",
	},
];
