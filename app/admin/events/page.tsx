"use client";

import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Star, XCircle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

export default function EventsPage() {
	const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
	const [selectedEventId, setSelectedEventId] = useState<Id<"events"> | null>(
		null,
	);
	const [cancelling, setCancelling] = useState(false);

	// Get all events (we'll use the existing query and filter client-side for simplicity)
	const allEvents = useQuery(api.events.get);

	const toggleFeatured = useMutation(api.events.toggleFeatured);
	const adminCancelEvent = useAction(api.adminActions.cancelEvent);

	const handleToggleFeatured = async (
		eventId: Id<"events">,
		currentFeatured: boolean,
	) => {
		try {
			await toggleFeatured({ eventId, featured: !currentFeatured });
			toast.success(
				currentFeatured
					? "Event removed from featured"
					: "Event added to featured",
			);
		} catch {
			toast.error("Failed to update featured status");
		}
	};

	const handleCancelEvent = async () => {
		if (!selectedEventId) return;

		setCancelling(true);
		try {
			const result = await adminCancelEvent({
				eventId: selectedEventId,
				reason: "Admin cancelled",
			});
			toast.success(
				`Event cancelled successfully. ${result.refundCount} tickets marked for refund.`,
			);
			setCancelDialogOpen(false);
			setSelectedEventId(null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to cancel event");
		} finally {
			setCancelling(false);
		}
	};

	// Sort events by date
	const events = allEvents
		? [...allEvents].sort((a, b) => b.eventDate - a.eventDate)
		: [];

	const activeEvents = events.filter((e) => !e.is_cancelled);
	const cancelledEvents = events.filter((e) => e.is_cancelled);

	return (
		<div className="space-y-8">
			{/* Header */}
			<div>
				<h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
					Events Management
				</h1>
				<p className="text-gray-400 mt-2">
					{activeEvents.length} active • {cancelledEvents.length} cancelled
				</p>
			</div>

			{/* Active Events */}
			<Card className="bg-gray-900/50 border-gray-800">
				<CardHeader className="border-b border-gray-800">
					<CardTitle className="text-white">Active Events</CardTitle>
				</CardHeader>
				<CardContent className="p-0">
					<div className="overflow-x-auto">
						<table className="w-full">
							<thead className="bg-gray-800/50 border-b border-gray-700">
								<tr>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Event
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Date
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Category
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Status
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Actions
									</th>
								</tr>
							</thead>
							<tbody>
								{!allEvents ? (
									<tr>
										<td
											colSpan={5}
											className="px-6 py-12 text-center text-gray-400"
										>
											Loading...
										</td>
									</tr>
								) : activeEvents.length === 0 ? (
									<tr>
										<td
											colSpan={5}
											className="px-6 py-12 text-center text-gray-400"
										>
											No active events
										</td>
									</tr>
								) : (
									activeEvents.map((event) => (
										<tr
											key={event._id}
											className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
										>
											<td className="px-6 py-4">
												<div className="flex items-center gap-2">
													<p className="font-medium text-white">{event.name}</p>
													{event.featured && (
														<Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
													)}
												</div>
												<p className="text-sm text-gray-500">
													{event.venue?.name}
												</p>
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												{format(new Date(event.eventDate), "MMM d, yyyy")}
											</td>
											<td className="px-6 py-4">
												<Badge
													variant="outline"
													className="border-gray-600 text-gray-300"
												>
													{event.category}
												</Badge>
											</td>
											<td className="px-6 py-4">
												<Badge
													variant={event.active ? "default" : "outline"}
													className={
														event.active ? "bg-green-600" : "bg-gray-600"
													}
												>
													{event.active ? "Active" : "Inactive"}
												</Badge>
											</td>
											<td className="px-6 py-4">
												<div className="flex items-center gap-2">
													<Button
														size="sm"
														variant={event.featured ? "default" : "outline"}
														onClick={() =>
															handleToggleFeatured(event._id, event.featured ?? false)
														}
														className={
															event.featured
																? "bg-yellow-600 hover:bg-yellow-700"
																: "border-gray-600"
														}
													>
														<Star className="h-4 w-4 mr-1" />
														{event.featured ? "Featured" : "Feature"}
													</Button>
													<Button
														size="sm"
														variant="outline"
														onClick={() => {
															setSelectedEventId(event._id);
															setCancelDialogOpen(true);
														}}
														className="border-red-600 text-red-500 hover:bg-red-600/10"
													>
														<XCircle className="h-4 w-4 mr-1" />
														Cancel
													</Button>
												</div>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>

			{/* Cancelled Events */}
			{cancelledEvents.length > 0 && (
				<Card className="bg-gray-900/50 border-gray-800">
					<CardHeader className="border-b border-gray-800">
						<CardTitle className="text-white flex items-center gap-2">
							<XCircle className="h-5 w-5 text-red-500" />
							Cancelled Events
						</CardTitle>
					</CardHeader>
					<CardContent className="p-0">
						<div className="overflow-x-auto">
							<table className="w-full">
								<thead className="bg-gray-800/50 border-b border-gray-700">
									<tr>
										<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
											Event
										</th>
										<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
											Date
										</th>
										<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
											Category
										</th>
									</tr>
								</thead>
								<tbody>
									{cancelledEvents.map((event) => (
										<tr
											key={event._id}
											className="border-b border-gray-800 opacity-50"
										>
											<td className="px-6 py-4">
												<p className="font-medium text-white">{event.name}</p>
												<p className="text-sm text-gray-500">
													{event.venue?.name}
												</p>
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												{format(new Date(event.eventDate), "MMM d, yyyy")}
											</td>
											<td className="px-6 py-4">
												<Badge
													variant="outline"
													className="border-gray-600 text-gray-300"
												>
													{event.category}
												</Badge>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Cancel Confirmation Dialog */}
			<Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
				<DialogContent className="bg-gray-900 border-gray-800">
					<DialogHeader>
						<DialogTitle className="text-white">Cancel Event</DialogTitle>
						<DialogDescription className="text-gray-400">
							This will cancel the event and mark all tickets as refunded. This
							action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setCancelDialogOpen(false)}
							disabled={cancelling}
							className="border-gray-600"
						>
							Cancel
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
	);
}
