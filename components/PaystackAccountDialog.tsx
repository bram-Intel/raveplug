/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getPaystackSubaccount } from "@/app/actions/paystackSubaccount";
import {
	Settings,
	Building,
	CreditCard,
	Percent,
	CheckCircle,
	XCircle,
	Loader2,
	Eye,
	Banknote,
	Shield,
} from "lucide-react";

interface PaystackAccountDialogProps {
	subaccountId: string;
	triggerText?: string;
	triggerVariant?: "default" | "outline" | "ghost";
}

export default function PaystackAccountDialog({
	subaccountId,
	triggerText = "View Account Details",
	triggerVariant = "outline",
}: PaystackAccountDialogProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const [accountData, setAccountData] = useState<any>();
	const { toast } = useToast();

	const fetchAccountData = async () => {
		setIsLoading(true);
		try {
			const result = await getPaystackSubaccount(subaccountId);

			if (result.success && result.data) {
				setAccountData(result.data);
			} else {
				toast({
					variant: "destructive",
					title: "Error fetching account details",
					description: result.error,
				});
			}
		} catch (error) {
			console.error(error);
			toast({
				variant: "destructive",
				title: "Error",
				description: "Failed to fetch account details",
			});
		} finally {
			setIsLoading(false);
		}
	};

	{
		/**

	const handleSave = async () => {
		setIsSaving(true);
		try {
			const result = await updatePaystackSubaccount(subaccountId, editData);
			if (result.success) {
				setAccountData(result.data!);
				setIsEditing(false);
				toast({
					title: "Account updated successfully! 🎉",
					description: "Your account details have been saved",
				});
			} else {
				toast({
					variant: "destructive",
					title: "Error updating account",
					description: result.error,
				});
			}
		} catch (error: unknown) {
			console.error(error);
			toast({
				variant: "destructive",
				title: "Error",
				description: "Failed to update account details",
			});
		} finally {
			setIsSaving(false);
		}
	};

***/
	}

	useEffect(() => {
		if (isOpen && !accountData) {
			fetchAccountData();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen, accountData]);

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button
					variant={triggerVariant}
					className={`${
						triggerVariant === "default"
							? "bg-red-600 hover:bg-red-700"
							: "border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
					} transition-all duration-300`}
				>
					<Eye className="h-4 w-4 mr-2" />
					{triggerText}
				</Button>
			</DialogTrigger>

			<DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-800 text-white">
				<DialogHeader>
					<DialogTitle className="text-2xl font-bold flex items-center gap-2">
						<div className="p-2 bg-red-500/20 rounded-full">
							<Settings className="h-6 w-6 text-red-500" />
						</div>
						Payment Account Details
					</DialogTitle>
					<DialogDescription className="text-gray-400">
						View and manage your Paystack subaccount information
					</DialogDescription>
				</DialogHeader>

				<AnimatePresence mode="wait">
					{isLoading ? (
						<motion.div
							key="loading"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							className="flex items-center justify-center py-12"
						>
							<div className="text-center">
								<Loader2 className="h-12 w-12 text-red-500 animate-spin mx-auto mb-4" />
								<p className="text-gray-400">Loading account details...</p>
							</div>
						</motion.div>
					) : accountData ? (
						<motion.div
							key="content"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -20 }}
							className="space-y-6"
						>
							{/* Account Status */}
							<Card className="bg-gray-800/50 border-gray-700">
								<CardHeader>
									<CardTitle className="flex items-center justify-between">
										<div className="flex items-center gap-2">
											<Shield className="h-5 w-5 text-red-500" />
											Account Status
										</div>
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
										<div className="text-center">
											<div className="flex items-center justify-center mb-2">
												{accountData.active ? (
													<CheckCircle className="h-8 w-8 text-green-500" />
												) : (
													<XCircle className="h-8 w-8 text-red-500" />
												)}
											</div>
											<p className="text-sm text-gray-400">Status</p>
											<Badge
												className={
													accountData.active ? "bg-green-600" : "bg-gray-600"
												}
											>
												{accountData.active ? "Active" : "Inactive"}
											</Badge>
										</div>
										<div className="text-center">
											<div className="flex items-center justify-center mb-2">
												<Percent className="h-8 w-8 text-blue-500" />
											</div>
											<p className="text-sm text-gray-400">Commission</p>
											<p className="font-semibold text-white">5%</p>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Business Information */}
							<Card className="bg-gray-800/50 border-gray-700">
								<CardHeader>
									<CardTitle className="flex items-center gap-2 text-white">
										<Building className="h-5 w-5 text-red-500" />
										Business Information
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div>
										<p className="text-sm text-white">Account Name</p>
										<p className="font-semibold text-white">
											{accountData.name}
										</p>
									</div>
									<div>
										<p className="text-sm text-white">Account ref Code</p>
										<p className="font-mono text-white text-sm bg-gray-700 px-2 py-1 rounded">
											{accountData.recipient_code}
										</p>
									</div>
								</CardContent>
							</Card>

							{/* Banking Information */}
							<Card className="bg-gray-800/50 text-white border-gray-700">
								<CardHeader>
									<CardTitle className="flex items-center gap-2">
										<CreditCard className="h-5 w-5 text-red-500" />
										Banking Information
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div className="flex items-center gap-3">
											<Banknote className="h-5 w-5 text-gray-400" />
											<div>
												<p className="text-sm text-gray-400">Bank Name</p>
												<p className="font-semibold">
													{accountData.details.bank_name}
												</p>
											</div>
										</div>
										<div className="flex items-center gap-3">
											<Banknote className="h-5 w-5 text-gray-400" />
											<div>
												<p className="text-sm text-gray-400">Account Name</p>
												<p className="font-semibold">
													{accountData.details.account_name}
												</p>
											</div>
										</div>
										<div className="flex items-center gap-3">
											<CreditCard className="h-5 w-5 text-gray-400" />
											<div>
												<p className="text-sm text-gray-400">Account Number</p>
												<p className="font-mono">
													{accountData.details.account_number}
												</p>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</motion.div>
					) : (
						<motion.div
							key="error"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							className="text-center py-12"
						>
							<XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
							<p className="text-gray-400">Failed to load account details</p>
							<Button
								onClick={fetchAccountData}
								className="mt-4 bg-red-600 hover:bg-red-700"
							>
								Try Again
							</Button>
						</motion.div>
					)}
				</AnimatePresence>
			</DialogContent>
		</Dialog>
	);
}
