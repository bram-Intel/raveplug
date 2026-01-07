"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import {
	ShoppingBag,
	XCircle,
	DollarSign,
	Activity as ActivityIcon,
} from "lucide-react";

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

export default function ActivityPage() {
	const activities = useQuery(api.events.getRecentActivity, { limit: 100 });

	return (
		<div className="space-y-8">
			{/* Header */}
			<div>
				<h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
					Activity Feed
				</h1>
				<p className="text-gray-400 mt-2">
					Real-time platform activity (last 100 events)
				</p>
			</div>

			{/* Activity Feed */}
			<Card className="bg-gray-900/50 border-gray-800">
				<CardHeader className="border-b border-gray-800">
					<CardTitle className="text-white flex items-center gap-2">
						<ActivityIcon className="h-5 w-5 text-red-500" />
						Recent Activity
					</CardTitle>
				</CardHeader>
				<CardContent className="p-0">
					<div className="max-h-[800px] overflow-y-auto">
						{!activities ? (
							<p className="p-6 text-center text-gray-400">Loading...</p>
						) : activities.length === 0 ? (
							<p className="p-6 text-center text-gray-400">
								No recent activity
							</p>
						) : (
							<div className="divide-y divide-gray-800">
								{activities.map((activity, idx: number) => {
									const Icon = activityIcons[activity.type] || ShoppingBag;
									const iconColor =
										activityColors[activity.type] || "text-gray-500";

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
													<div className="flex items-center gap-2 mt-1">
														<p className="text-xs text-gray-500">
															{formatDistanceToNow(new Date(activity.timestamp), {
																addSuffix: true,
															})}
														</p>
														{activity.metadata?.buyerEmail && (
															<>
																<span className="text-gray-600">•</span>
																<p className="text-xs text-gray-500">
																	{activity.metadata.buyerEmail}
																</p>
															</>
														)}
														{activity.metadata?.sellerEmail && (
															<>
																<span className="text-gray-600">•</span>
																<p className="text-xs text-gray-500">
																	{activity.metadata.sellerEmail}
																</p>
															</>
														)}
													</div>
												</div>
												<div className="flex flex-col items-end gap-2">
													{activity.amount && (
														<Badge
															variant="outline"
															className="border-gray-600 text-gray-300"
														>
															₦{activity.amount.toLocaleString()}
														</Badge>
													)}
													{activity.metadata?.status && (
														<Badge
															variant="outline"
															className={
																activity.metadata.status === "valid"
																	? "border-green-600 text-green-500"
																	: activity.metadata.status === "refunded"
																		? "border-red-600 text-red-500"
																		: "border-gray-600 text-gray-400"
															}
														>
															{activity.metadata.status}
														</Badge>
													)}
												</div>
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
