"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
	LayoutDashboard,
	Receipt,
	Users,
	Calendar,
	Activity,
	Mail,
	Wallet,
	ArrowLeft,
} from "lucide-react";

const navItems = [
	{ href: "/admin", label: "Dashboard", icon: LayoutDashboard },
	{ href: "/admin/transactions", label: "Transactions", icon: Receipt },
	{ href: "/admin/sellers", label: "Sellers", icon: Users },
	{ href: "/admin/events", label: "Events", icon: Calendar },
	{ href: "/admin/activity", label: "Activity", icon: Activity },
	{ href: "/admin/payouts", label: "Payouts", icon: Wallet },
	{ href: "/admin/mailing", label: "Mailing", icon: Mail },
];

export default function AdminSidebar() {
	const pathname = usePathname();

	return (
		<aside className="w-64 bg-gray-900 border-r border-gray-800 min-h-screen sticky top-0">
			<div className="p-6">
				<h1 className="text-2xl font-bold text-red-500">Admin Panel</h1>
				<p className="text-sm text-gray-400 mt-1">Rave Plug</p>
			</div>

			<nav className="px-4 space-y-2">
				{navItems.map((item) => {
					const isActive = pathname === item.href;
					const Icon = item.icon;

					return (
						<Link
							key={item.href}
							href={item.href}
							className={cn(
								"flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
								isActive
									? "bg-red-600 text-white"
									: "text-gray-400 hover:bg-gray-800 hover:text-white",
							)}
						>
							<Icon className="h-5 w-5" />
							<span className="font-medium">{item.label}</span>
						</Link>
					);
				})}
			</nav>

			<div className="absolute bottom-0 w-full p-4 border-t border-gray-800">
				<Link
					href="/"
					className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
				>
					<ArrowLeft className="h-4 w-4" />
					<span>Back to Site</span>
				</Link>
			</div>
		</aside>
	);
}
