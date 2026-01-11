"use client";

import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { sendPayoutNotificationEmail } from "@/app/actions/sendPayoutNotificationEmail";
import { toast } from "sonner";
import Spinner from "./Spinner";
import {
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wallet,
  ArrowUpRight,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export default function PayoutDashboard() {
  const { user } = useUser();
  const [payoutAmount, setPayoutAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch user's recipient code
  const recipientCode = useQuery(
    api.users.getUsersPaystackAccountCode,
    user?.id ? { userId: user.id } : "skip",
  );

  // Fetch available balance
  const balance = useQuery(
    api.payouts.getAvailableBalance,
    user?.id ? { userId: user.id } : "skip",
  );

  // Fetch payout history
  const payoutHistory = useQuery(
    api.payouts.getPayoutHistory,
    user?.id ? { userId: user.id } : "skip",
  );

  // Fetch earnings breakdown
  const earnings = useQuery(
    api.payouts.getEarningsBreakdown,
    user?.id ? { userId: user.id } : "skip",
  );

  // Mutations
  const requestPayoutMutation = useMutation(api.payouts.requestPayout);
  const cancelPayoutMutation = useMutation(api.payouts.cancelPayout);

  const handleRequestPayout = async () => {
    if (!user?.id || !recipientCode) {
      toast.error(
        "Unable to process payout. Please ensure your account is set up.",
      );
      return;
    }

    const amount = parseFloat(payoutAmount);

    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (amount < 100) {
      toast.error("Minimum payout amount is ₦100");
      return;
    }

    if (!balance || amount > balance.availableBalance) {
      toast.error(
        `Insufficient balance. Available: ₦${balance?.availableBalance.toFixed(2) || 0}`,
      );
      return;
    }

    setIsProcessing(true);

    try {
      // Create payout request in database
      const result = await requestPayoutMutation({
        userId: user.id,
        amount,
        recipientCode,
      });

      if (result.success && result.payoutId) {
        // Send email notifications to admins and seller
        try {
          await sendPayoutNotificationEmail(
            result.payoutId as Id<"payouts">,
            amount,
            recipientCode
          );
        } catch (emailError) {
          console.error("Email notification failed:", emailError);
          // Don't fail the request - email failure is non-critical
        }

        toast.success(
          "Payout request submitted successfully! You'll receive confirmation via email within 24-48 hours."
        );
        setPayoutAmount("");
      } else {
        toast.error("Failed to create payout request. Please try again.");
      }
    } catch (error: unknown) {
      console.error("Payout error:", error);
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to request payout. Please check your connection and try again.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelPayout = async (payoutId: Id<"payouts">) => {
    if (!user?.id) return;

    try {
      await cancelPayoutMutation({
        payoutId,
        userId: user.id,
      });
      toast.success("Payout cancelled successfully");
    } catch (error: unknown) {
      console.error("Cancel payout error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to cancel payout",
      );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500" title="Awaiting manual review">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-500">
            <AlertCircle className="w-3 h-3 mr-1" />
            Processing
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-500">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (
    balance === undefined ||
    payoutHistory === undefined ||
    earnings === undefined
  ) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner />
      </div>
    );
  }

  if (!recipientCode) {
    return (
      <Card className="max-w-4xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>Payouts</CardTitle>
          <CardDescription>
            You need to set up your payment account before you can receive
            payouts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Wallet className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 mb-4">
              Please complete your payment account setup to start receiving
              payments.
            </p>
            <Button asChild>
              <a href="/seller">Go to Account Setup</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6 relative z-10">
      {/* Balance Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Balance
            </CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balance.availableBalance)}
            </div>
            <p className="text-xs text-muted-foreground">
              Ready for withdrawal
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Earnings
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balance.totalEarnings)}
            </div>
            <p className="text-xs text-muted-foreground">All-time revenue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balance.pendingAmount)}
            </div>
            <p className="text-xs text-muted-foreground">In process</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Paid Out
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balance.totalPaidOut)}
            </div>
            <p className="text-xs text-muted-foreground">
              Successfully transferred
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Manual Processing Notice */}
      <Card className="border-yellow-500 bg-yellow-950/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-500 mb-1">
                Manual Payout Processing
              </h3>
              <p className="text-sm text-yellow-100/80">
                Payout requests are reviewed and processed manually by our team
                within 24-48 hours. You&apos;ll receive an email confirmation once your
                payout has been transferred to your bank account.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Request Payout Section */}
      <Card className="relative z-10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Request Payout
          </CardTitle>
          <CardDescription>
            Request a payout to your bank account. Minimum ₦100.
            Payouts are processed manually within 24-48 hours.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (NGN)</Label>
              <div className="flex gap-2">
                <Input
                  id="amount"
                  type="number"
                  placeholder={balance.availableBalance <= 0 ? "No balance available" : "Enter amount"}
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  min="100"
                  max={balance.availableBalance}
                  step="0.01"
                  disabled={isProcessing || balance.availableBalance <= 0}
                  className="relative z-20"
                />
                <Button
                  onClick={() =>
                    setPayoutAmount(balance.availableBalance.toString())
                  }
                  variant="outline"
                  disabled={isProcessing || balance.availableBalance <= 0}
                >
                  Max
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Available: {formatCurrency(balance.availableBalance)}
              </p>
            </div>
            <Button
              onClick={handleRequestPayout}
              disabled={
                isProcessing || balance.availableBalance <= 0 || !payoutAmount
              }
              className="w-full"
            >
              {isProcessing ? (
                <>
                  <Spinner />
                  Processing...
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-4 h-4 mr-2" />
                  Request Payout
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for History and Earnings */}
      <Tabs defaultValue="history" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="history">Payout History</TabsTrigger>
          <TabsTrigger value="earnings">Earnings Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payout History</CardTitle>
              <CardDescription>
                View all your past payout requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {payoutHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No payout history yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {payoutHistory.map(
                    (payout: {
                      _id: Id<"payouts">;
                      amount: number;
                      status: string;
                      requestedAt: number;
                      completedAt?: number;
                      failureReason?: string;
                      transferCode?: string;
                    }) => (
                      <div
                        key={payout._id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">
                              {formatCurrency(payout.amount)}
                            </p>
                            {getStatusBadge(payout.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Requested: {formatDate(payout.requestedAt)}
                          </p>
                          {payout.completedAt && (
                            <p className="text-sm text-muted-foreground">
                              Completed: {formatDate(payout.completedAt)}
                            </p>
                          )}
                          {payout.failureReason && (
                            <p className="text-sm text-red-500">
                              Reason: {payout.failureReason}
                            </p>
                          )}
                          {payout.transferCode && (
                            <p className="text-xs text-muted-foreground">
                              Transfer Code: {payout.transferCode}
                            </p>
                          )}
                        </div>
                        <div>
                          {payout.status === "pending" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelPayout(payout._id)}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="earnings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Earnings Breakdown</CardTitle>
              <CardDescription>
                Detailed view of your earnings from ticket sales (90% of each
                sale)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {earnings.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No sales yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {earnings.map(
                    (earning: {
                      purchaseId: Id<"purchases">;
                      eventName: string;
                      amount: number;
                      sellerEarnings: number;
                      platformFee: number;
                      purchasedAt: number;
                      status: string;
                    }) => (
                      <div
                        key={earning.purchaseId}
                        className="p-4 border rounded-lg space-y-2"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{earning.eventName}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(earning.purchasedAt)}
                            </p>
                          </div>
                          <Badge variant="outline">{earning.status}</Badge>
                        </div>
                        <Separator />
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">
                              Ticket Price
                            </p>
                            <p className="font-medium">
                              {formatCurrency(earning.amount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">
                              Your Earnings (90%)
                            </p>
                            <p className="font-medium text-green-600">
                              {formatCurrency(earning.sellerEarnings)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">
                              Platform Fee (10%)
                            </p>
                            <p className="font-medium text-gray-600">
                              {formatCurrency(earning.platformFee)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
