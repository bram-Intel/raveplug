import React from "react";
import PayoutDashboard from "@/components/PayoutDashboard";

export default function PayoutsPage() {
	return (
		<div className="container mx-auto py-8">
			<div className="mb-8 text-white">
				<h1 className="text-3xl font-bold tracking-tight">Payouts</h1>
				<p className="text-muted-foreground mt-2">
					Manage your earnings and withdraw funds
				</p>
			</div>
			<PayoutDashboard />
		</div>
	);
}
