"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	DollarSign,
	TrendingUp,
	Users,
	ShoppingBag,
	Calendar,
	Star,
	XCircle,
	Clock,
	CheckCircle,
	Wallet,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const activityIcons: Record<string, typeof ShoppingBag> = {
	purchase: ShoppingBag,
	refund: XCircle,
	payout_requested: DollarSign,
};

const activityColors: Record<string, string> = {
	purchase: "text-green-500",
	refund: "text-red-500",
	payout_requested: "text-purple-500",
};

export default function AdminDashboard() {
	const [timeFilter, setTimeFilter] = useState<
		"this_month" | "last_month" | "all_time"
	>("this_month");

	const stats = useQuery(api.admin.getPlatformStats, { timeFilter });
	const activities = useQuery(api.events.getRecentActivity, { limit: 50 });

	if (!stats) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
					<p className="text-gray-400">Loading dashboard...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-8">
			{/* Header */}
			<div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
				<div>
					<h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
						Admin Dashboard
					</h1>
					<p className="text-gray-400 mt-2">
						Platform overview and earnings
					</p>
				</div>
				<div className="flex gap-2">
					{(
						[
							{ value: "this_month", label: "This Month" },
							{ value: "last_month", label: "Last Month" },
							{ value: "all_time", label: "All Time" },
						] as const
					).map((filter) => (
						<Button
							key={filter.value}
							variant={timeFilter === filter.value ? "default" : "outline"}
							size="sm"
							onClick={() => setTimeFilter(filter.value)}
							className={
								timeFilter === filter.value
									? "bg-red-600 hover:bg-red-700"
									: "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
							}
						>
							{filter.label}
						</Button>
					))}
				</div>
			</div>

			{/* Primary Stats */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				<Card className="bg-gray-900/50 border-gray-800 hover:border-green-500/50 transition-all">
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-400 mb-1">Platform Fees</p>
								<p className="text-3xl font-bold text-white">
									₦{stats.platformFees.toLocaleString()}
								</p>
								<p className="text-xs text-gray-500 mt-1">
									{timeFilter === "this_month"
										? "This month"
										: timeFilter === "last_month"
											? "Last month"
											: "All time"}
								</p>
							</div>
							<div className="p-3 bg-green-500/20 rounded-full">
								<DollarSign className="h-8 w-8 text-green-500" />
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800 hover:border-blue-500/50 transition-all">
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-400 mb-1">Total Revenue</p>
								<p className="text-3xl font-bold text-white">
									₦{stats.totalRevenue.toLocaleString()}
								</p>
								<p className="text-xs text-gray-500 mt-1">
									{stats.transactionCount} transactions
								</p>
							</div>
							<div className="p-3 bg-blue-500/20 rounded-full">
								<TrendingUp className="h-8 w-8 text-blue-500" />
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800 hover:border-purple-500/50 transition-all">
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-400 mb-1">Tickets Sold</p>
								<p className="text-3xl font-bold text-white">
									{stats.totalTicketsSold}
								</p>
								<p className="text-xs text-gray-500 mt-1">
									{stats.totalRefunds} refunds
								</p>
							</div>
							<div className="p-3 bg-purple-500/20 rounded-full">
								<ShoppingBag className="h-8 w-8 text-purple-500" />
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800 hover:border-yellow-500/50 transition-all">
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-400 mb-1">Active Sellers</p>
								<p className="text-3xl font-bold text-white">
									{stats.totalSellers - stats.suspendedSellers}
								</p>
								<p className="text-xs text-gray-500 mt-1">
									{stats.suspendedSellers} suspended
								</p>
							</div>
							<div className="p-3 bg-yellow-500/20 rounded-full">
								<Users className="h-8 w-8 text-yellow-500" />
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Secondary Stats */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
				<Card className="bg-gray-900/50 border-gray-800">
					<CardContent className="p-6">
						<div className="flex items-center gap-3">
							<Calendar className="h-5 w-5 text-red-500" />
							<div>
								<p className="text-sm text-gray-400">Total Events</p>
								<p className="text-2xl font-bold text-white">
									{stats.totalEvents}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800">
					<CardContent className="p-6">
						<div className="flex items-center gap-3">
							<CheckCircle className="h-5 w-5 text-green-500" />
							<div>
								<p className="text-sm text-gray-400">Active Events</p>
								<p className="text-2xl font-bold text-white">
									{stats.activeEvents}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800">
					<CardContent className="p-6">
						<div className="flex items-center gap-3">
							<Star className="h-5 w-5 text-yellow-500" />
							<div>
								<p className="text-sm text-gray-400">Featured</p>
								<p className="text-2xl font-bold text-white">
									{stats.featuredEvents}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800">
					<CardContent className="p-6">
						<div className="flex items-center gap-3">
							<Clock className="h-5 w-5 text-blue-500" />
							<div>
								<p className="text-sm text-gray-400">Pending Payouts</p>
								<p className="text-2xl font-bold text-white">
									{stats.pendingPayouts}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="bg-gray-900/50 border-gray-800">
					<CardContent className="p-6">
						<div className="flex items-center gap-3">
							<Wallet className="h-5 w-5 text-purple-500" />
							<div>
								<p className="text-sm text-gray-400">Avg Ticket</p>
								<p className="text-2xl font-bold text-white">
									₦{Math.round(stats.averageTicketPrice).toLocaleString()}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Recent Activity */}
			<Card className="bg-gray-900/50 border-gray-800">
				<CardHeader className="border-b border-gray-800">
					<CardTitle className="text-white">Recent Activity</CardTitle>
				</CardHeader>
				<CardContent className="p-0">
					<div className="max-h-[600px] overflow-y-auto">
						{!activities || activities.length === 0 ? (
							<p className="p-6 text-center text-gray-400">
								No recent activity
							</p>
						) : (
							<div className="divide-y divide-gray-800">
								{activities.map((activity, idx: number) => {
									const Icon = activityIcons[activity.type] || ShoppingBag;
									const iconColor = activityColors[activity.type] || "text-gray-500";

									return (
										<div
											key={idx}
											className="p-4 hover:bg-gray-800/30 transition-colors"
										>
											<div className="flex items-start gap-4">
												<div
													className={`p-2 rounded-full bg-gray-800 ${iconColor}`}
												>
													<Icon className="h-4 w-4" />
												</div>
												<div className="flex-1 min-w-0">
													<p className="text-sm text-white">
														{activity.description}
													</p>
													<p className="text-xs text-gray-500 mt-1">
														{formatDistanceToNow(new Date(activity.timestamp), {
															addSuffix: true,
														})}
													</p>
												</div>
												{activity.amount && (
													<Badge
														variant="outline"
														className="border-gray-600 text-gray-300"
													>
														₦{activity.amount.toLocaleString()}
													</Badge>
												)}
											</div>
										</div>
									);
								})}
							</div>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
