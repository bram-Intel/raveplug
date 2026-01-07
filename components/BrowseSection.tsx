"use client";
import { Ticket } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Browse() {
	const counts = useQuery(api.events.getBrowseCategoryCounts);

	const categories = [
		{
			name: "Popular",
			count: counts?.popular ?? 0,
			color: "from-red-500 to-red-700",
			href: "/search?q=popular",
		},
		{
			name: "Trending",
			count: counts?.trending ?? 0,
			color: "from-gray-700 to-black",
			href: "/search?q=trending",
		},
		{
			name: "Happening Soon",
			count: counts?.soon ?? 0,
			color: "from-red-700 to-black",
			href: "/search?q=soon",
		},
		{
			name: "All Events",
			count: counts?.all ?? 0,
			color: "from-gray-600 to-red-900",
			href: "/events",
		},
	];

	return (
		<section className="py-16 bg-gray-900/30">
			<div className="container mx-auto px-4">
				<div className="flex items-center justify-between mb-8">
					<h2 className="md:text-3xl font-bold text-red-500">
						Browse Categories
					</h2>
					<Button
						variant="outline"
						className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white bg-transparent"
					>
						<Link href="/events">View All</Link>
					</Button>
				</div>
				<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
					{categories.map((genre) => (
						<Card
							key={genre.name}
							className=" border-0 bg-black  hover:scale-105 transition-transform cursor-pointer"
						>
							<Link href={genre.href}>
								<CardContent className="p-6 text-center">
									<Ticket className="h-8 w-8 mx-auto mb-3 text-white" />
									<h3 className="font-semibold text-white mb-1">
										{genre.name}
									</h3>
									{counts !== undefined && (
										<p className="text-sm text-gray-400 mt-1">
											{genre.count} {genre.count === 1 ? "event" : "events"}
										</p>
									)}
								</CardContent>
							</Link>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}
