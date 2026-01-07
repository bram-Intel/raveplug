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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
	getPaystackTransferRecipient,
	updatePaystackTransferRecipient,
} from "@/app/actions/paystackTransferRecipient";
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
	Edit,
	Save,
	X,
	AlertCircle,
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
	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const [accountData, setAccountData] = useState<any>();
	const [editData, setEditData] = useState({
		name: "",
		email: "",
	});
	const { toast } = useToast();

	const fetchAccountData = async () => {
		setIsLoading(true);
		try {
			const result = await getPaystackTransferRecipient(subaccountId);

			if (result.success && result.data) {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				setAccountData(result.data as any);
				// Initialize edit data with current account data
				setEditData({
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					name: (result.data as any).name || "",
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					email: (result.data as any).email || "",
				});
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

	const handleEdit = () => {
		setIsEditing(true);
		// Refresh edit data from current account data
		setEditData({
			name: accountData.name || "",
			email: accountData.email || "",
		});
	};

	const handleCancelEdit = () => {
		setIsEditing(false);
	};

	const handleSave = async () => {
		setIsSaving(true);
		try {
			const result = await updatePaystackTransferRecipient(subaccountId, editData);
			if (result.success) {
				setAccountData(result.data);
				setIsEditing(false);
				toast({
					title: "Account updated successfully!",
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
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<DialogTitle className="text-2xl font-bold flex items-center gap-2">
								<div className="p-2 bg-red-500/20 rounded-full">
									<Settings className="h-6 w-6 text-red-500" />
								</div>
								Payment Account Details
							</DialogTitle>
							<DialogDescription className="text-gray-400">
								View and manage your Paystack transfer recipient information
							</DialogDescription>
						</div>
						{accountData && !isLoading && (
							<div className="flex gap-2">
								{isEditing ? (
									<>
										<Button
											onClick={handleCancelEdit}
											variant="outline"
											size="sm"
											disabled={isSaving}
											className="border-gray-600 text-gray-300 hover:bg-gray-800"
										>
											<X className="h-4 w-4 mr-2" />
											Cancel
										</Button>
										<Button
											onClick={handleSave}
											size="sm"
											disabled={isSaving}
											className="bg-green-600 hover:bg-green-700"
										>
											{isSaving ? (
												<>
													<Loader2 className="h-4 w-4 mr-2 animate-spin" />
													Saving...
												</>
											) : (
												<>
													<Save className="h-4 w-4 mr-2" />
													Save
												</>
											)}
										</Button>
									</>
								) : (
									<Button
										onClick={handleEdit}
										variant="outline"
										size="sm"
										className="border-red-600 text-red-500 hover:bg-red-600/10"
									>
										<Edit className="h-4 w-4 mr-2" />
										Edit Details
									</Button>
								)}
							</div>
						)}
					</div>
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
											<p className="font-semibold text-white">10%</p>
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
									{isEditing ? (
										<>
											<div className="space-y-2">
												<Label htmlFor="name" className="text-white">
													Account Name
												</Label>
												<Input
													id="name"
													value={editData.name}
													onChange={(e) =>
														setEditData({
															...editData,
															name: e.target.value,
														})
													}
													className="bg-gray-700 border-gray-600 text-white"
													placeholder="Enter account name"
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="email" className="text-white">
													Email (Optional)
												</Label>
												<Input
													id="email"
													type="email"
													value={editData.email}
													onChange={(e) =>
														setEditData({
															...editData,
															email: e.target.value,
														})
													}
													className="bg-gray-700 border-gray-600 text-white"
													placeholder="contact@example.com"
												/>
											</div>
											<div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
												<div className="flex items-start gap-3">
													<AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
													<div>
														<h4 className="text-yellow-400 font-semibold mb-1">
															Bank Details Cannot Be Changed
														</h4>
														<p className="text-yellow-200 text-sm">
															Bank account details cannot be modified. If you need to change your bank account, please contact support.
														</p>
													</div>
												</div>
											</div>
											<div>
												<p className="text-sm text-white mb-1">
													Recipient Code
												</p>
												<p className="font-mono text-white text-sm bg-gray-700 px-2 py-1 rounded">
													{accountData.recipient_code}
												</p>
											</div>
										</>
									) : (
										<>
											<div>
												<p className="text-sm text-white">Account Name</p>
												<p className="font-semibold text-white">
													{accountData.name}
												</p>
											</div>
											{accountData.email && (
												<div>
													<p className="text-sm text-white">Email</p>
													<p className="font-semibold text-white">
														{accountData.email}
													</p>
												</div>
											)}
											<div>
												<p className="text-sm text-white">Recipient Code</p>
												<p className="font-mono text-white text-sm bg-gray-700 px-2 py-1 rounded">
													{accountData.recipient_code}
												</p>
											</div>
										</>
									)}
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
