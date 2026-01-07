"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function TransactionsPage() {
	const [page, setPage] = useState(1);
	const [timeFilter, setTimeFilter] = useState<
		"this_month" | "last_month" | "all_time"
	>("this_month");
	const [statusFilter, setStatusFilter] = useState<string>("all");

	const limit = 20;
	const offset = (page - 1) * limit;

	const data = useQuery(api.purchases.getAllPurchases, {
		limit,
		offset,
		timeFilter,
		statusFilter,
	});

	const totalPages = data ? Math.ceil(data.total / limit) : 0;

	return (
		<div className="space-y-8">
			{/* Header */}
			<div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
				<div>
					<h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
						Transactions
					</h1>
					<p className="text-gray-400 mt-2">
						{data ? `${data.total} total transactions` : "Loading..."}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					{/* Time Filters */}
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
							onClick={() => {
								setTimeFilter(filter.value);
								setPage(1);
							}}
							className={
								timeFilter === filter.value
									? "bg-red-600 hover:bg-red-700"
									: "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
							}
						>
							{filter.label}
						</Button>
					))}

					{/* Status Filters */}
					{[
						{ value: "all", label: "All" },
						{ value: "valid", label: "Valid" },
						{ value: "used", label: "Used" },
						{ value: "refunded", label: "Refunded" },
					].map((filter) => (
						<Button
							key={filter.value}
							variant={statusFilter === filter.value ? "default" : "outline"}
							size="sm"
							onClick={() => {
								setStatusFilter(filter.value);
								setPage(1);
							}}
							className={
								statusFilter === filter.value
									? "bg-red-600 hover:bg-red-700"
									: "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
							}
						>
							{filter.label}
						</Button>
					))}
				</div>
			</div>

			{/* Transactions Table */}
			<Card className="bg-gray-900/50 border-gray-800">
				<CardHeader className="border-b border-gray-800">
					<CardTitle className="text-white">
						Transaction Details
					</CardTitle>
				</CardHeader>
				<CardContent className="p-0">
					<div className="overflow-x-auto">
						<table className="w-full">
							<thead className="bg-gray-800/50 border-b border-gray-700">
								<tr>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Date
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Buyer
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Event
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Seller
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Amount
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Platform Fee
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Seller Earnings
									</th>
									<th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
										Status
									</th>
								</tr>
							</thead>
							<tbody>
								{!data ? (
									<tr>
										<td
											colSpan={8}
											className="px-6 py-12 text-center text-gray-400"
										>
											Loading...
										</td>
									</tr>
								) : data.transactions.length === 0 ? (
									<tr>
										<td
											colSpan={8}
											className="px-6 py-12 text-center text-gray-400"
										>
											No transactions found
										</td>
									</tr>
								) : (
									data.transactions.map((tx) => (
										<tr
											key={tx._id}
											className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
										>
											<td className="px-6 py-4 text-sm text-gray-300">
												{format(new Date(tx.purchasedAt), "MMM d, yyyy")}
												<br />
												<span className="text-xs text-gray-500">
													{format(new Date(tx.purchasedAt), "HH:mm")}
												</span>
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												<p className="font-medium">{tx.buyerName}</p>
												<p className="text-xs text-gray-500">{tx.buyerEmail}</p>
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												{tx.eventName}
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												<p className="font-medium">{tx.sellerName}</p>
												<p className="text-xs text-gray-500">
													{tx.sellerEmail}
												</p>
											</td>
											<td className="px-6 py-4 text-sm font-semibold text-white">
												₦{tx.amount?.toLocaleString()}
											</td>
											<td className="px-6 py-4 text-sm text-gray-300">
												₦{tx.platformFee?.toLocaleString()}
											</td>
											<td className="px-6 py-4 text-sm text-green-500 font-medium">
												₦{tx.sellerEarnings?.toLocaleString()}
											</td>
											<td className="px-6 py-4">
												<Badge
													variant={tx.status === "valid" ? "default" : "outline"}
													className={
														tx.status === "valid"
															? "bg-green-600"
															: tx.status === "used"
																? "bg-blue-600"
																: tx.status === "refunded"
																	? "bg-red-600"
																	: "bg-gray-600"
													}
												>
													{tx.status}
												</Badge>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

					{/* Pagination */}
					{data && data.total > limit && (
						<div className="flex items-center justify-between px-6 py-4 border-t border-gray-800">
							<p className="text-sm text-gray-400">
								Page {page} of {totalPages} ({data.total} total)
							</p>
							<div className="flex gap-2">
								<Button
									size="sm"
									variant="outline"
									onClick={() => setPage((p) => Math.max(1, p - 1))}
									disabled={page === 1}
									className="border-gray-600"
								>
									<ChevronLeft className="h-4 w-4" />
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
									disabled={page === totalPages}
									className="border-gray-600"
								>
									<ChevronRight className="h-4 w-4" />
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
