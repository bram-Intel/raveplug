"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Ban, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function SellersPage() {
	const [timeFilter, setTimeFilter] = useState<
		"this_month" | "last_month" | "all_time"
	>("all_time");

	const leaderboard = useQuery(api.users.getSellerLeaderboard, {
		limit: 50,
		timeFilter,
	});

	const toggleSuspension = useMutation(api.users.toggleSellerSuspension);

	const handleToggleSuspension = async (
		sellerId: string,
		currentSuspended: boolean,
		sellerName: string,
	) => {
		try {
			await toggleSuspension({
				sellerId,
				suspend: !currentSuspended,
			});
			toast.success(
				currentSuspended
					? `${sellerName} has been activated`
					: `${sellerName} has been suspended`,
			);
		} catch {
			toast.error("Failed to update seller status");
		}
	};

	return (
		<div className="space-y-8">
			{/* Header */}
			<div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
				<div>
					<h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
						Seller Management
					</h1>
					<p className="text-gray-400 mt-2">
						{leaderboard
							? `${leaderboard.length} sellers`
							: "Loading sellers..."}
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

			{/* Leaderboard Table */}
			<Card className="bg-gray-900/50 border-gray-800">
				<CardHeader className="border-b border-gray-800">
					<CardTitle className="text-white">Seller Leaderboard</CardTitle>
				</CardHeader>
				<CardContent className="p-0">
					<div className="overflow-x-auto">
						<table className="w-full">
							<thead className="bg-gray-800/50 border-b border-gray-700">
								<tr>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Rank
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Seller
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Earnings
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Sales
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Events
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
								{!leaderboard ? (
									<tr>
										<td
											colSpan={7}
											className="px-6 py-12 text-center text-gray-400"
										>
											Loading...
										</td>
									</tr>
								) : leaderboard.length === 0 ? (
									<tr>
										<td
											colSpan={7}
											className="px-6 py-12 text-center text-gray-400"
										>
											No sellers found
										</td>
									</tr>
								) : (
									leaderboard.map((seller, idx: number) => (
										<tr
											key={seller.sellerId}
											className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
										>
											<td className="px-6 py-4 text-sm font-bold text-white">
												#{idx + 1}
											</td>
											<td className="px-6 py-4">
												<p className="font-medium text-white">
													{seller.sellerName}
												</p>
												<p className="text-sm text-gray-500">
													{seller.sellerEmail}
												</p>
											</td>
											<td className="px-6 py-4 text-sm font-semibold text-green-500">
												₦{seller.totalEarnings.toLocaleString()}
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												{seller.totalSales}
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												{seller.activeEvents} / {seller.totalEvents}
											</td>
											<td className="px-6 py-4">
												<Badge
													variant={seller.suspended ? "destructive" : "default"}
													className={
														seller.suspended ? "bg-red-600" : "bg-green-600"
													}
												>
													{seller.suspended ? "Suspended" : "Active"}
												</Badge>
											</td>
											<td className="px-6 py-4">
												<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button
															size="sm"
															variant="ghost"
															className="h-8 w-8 p-0 bg-white"
														>
															<MoreVertical className="h-4 w-4" />
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent className="bg-gray-800 border-gray-700">
														<DropdownMenuItem
															onClick={() =>
																handleToggleSuspension(
																	seller.sellerId,
																	seller.suspended,
																	seller.sellerName,
																)
															}
															className="text-gray-300 hover:bg-gray-700 cursor-pointer"
														>
															{seller.suspended ? (
																<>
																	<CheckCircle className="h-4 w-4 mr-2" />
																	Activate Seller
																</>
															) : (
																<>
																	<Ban className="h-4 w-4 mr-2" />
																	Suspend Seller
																</>
															)}
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
