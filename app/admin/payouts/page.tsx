"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Clock, Wallet, X } from "lucide-react";
import { toast } from "sonner";

function formatCurrency(amount: number) {
  return `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPayoutsPage() {
  const data = useQuery(api.payouts.getAdminPayoutOverview, {});
  const reviewPendingPayout = useMutation(api.payouts.reviewPendingPayout);

  const handleReview = async (
    payoutId: Id<"payouts">,
    decision: "approve" | "reject"
  ) => {
    try {
      await reviewPendingPayout({ payoutId, decision });
      toast.success(
        decision === "approve"
          ? "Payout marked as completed"
          : "Payout request rejected"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to review payout request"
      );
    }
  };

  if (!data) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
            Payout Control
          </h1>
          <p className="text-gray-400 mt-2">Loading payout data...</p>
        </div>
      </div>
    );
  }

  const {
    totals,
    sellers,
    pendingPayoutRequests,
  } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
          Payout Control
        </h1>
        <p className="text-gray-400 mt-2">
          Source of truth for seller liabilities and manual payout approvals
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <p className="text-sm text-gray-400">Seller Funds Held</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(
                totals.totalSellerAvailableBalance +
                  totals.totalSellerPending +
                  totals.totalSellerProcessing
              )}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Available + pending + processing
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <p className="text-sm text-gray-400">Platform Earnings</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(totals.totalPlatformEarnings)}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Total fees earned by platform
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <p className="text-sm text-gray-400">Total Paid To Sellers</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(totals.totalSellerPaidOut)}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Completed payout transfers
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="border-b border-gray-800">
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-500" />
            Pending Payout Requests ({pendingPayoutRequests.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50 border-b border-gray-700">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Seller</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Requested</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingPayoutRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                      No pending payout requests
                    </td>
                  </tr>
                ) : (
                  pendingPayoutRequests.map((payout) => (
                    <tr
                      key={payout._id}
                      className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{payout.sellerName}</p>
                        <p className="text-sm text-gray-500">{payout.sellerEmail}</p>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-white">
                        {formatCurrency(payout.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatDate(payout.requestedAt)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className="bg-yellow-600">Pending</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            className="bg-green-600 hover:bg-green-700"
                            title="Mark as paid"
                            onClick={() => handleReview(payout._id, "approve")}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            title="Reject request"
                            onClick={() => handleReview(payout._id, "reject")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="border-b border-gray-800">
          <CardTitle className="text-white flex items-center gap-2">
            <Wallet className="h-5 w-5 text-blue-500" />
            Seller Balances ({sellers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50 border-b border-gray-700">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Seller</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Available</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Pending</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Paid Out</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Total Earnings</th>
                </tr>
              </thead>
              <tbody>
                {sellers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                      No sellers found
                    </td>
                  </tr>
                ) : (
                  sellers.map((seller) => (
                    <tr
                      key={seller.userId}
                      className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{seller.sellerName}</p>
                        <p className="text-sm text-gray-500">{seller.sellerEmail}</p>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-white">
                        {formatCurrency(seller.availableBalance)}
                      </td>
                      <td className="px-6 py-4 text-sm text-yellow-500">
                        {formatCurrency(seller.pendingAmount + seller.processingAmount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-green-500">
                        {formatCurrency(seller.totalPaidOut)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatCurrency(seller.totalEarnings)}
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
