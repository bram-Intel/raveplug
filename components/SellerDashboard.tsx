"use client";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import React, { useState, useEffect } from "react";
import { CalendarDays, Cog, Plus } from "lucide-react";
import Link from "next/link";
import Spinner from "./Spinner";
import CreatePaymentSubaccount from "./CreatepaymentSubaccount";
import { getPaystackAccountInfo, PaystackSubaccountInfo } from "@/app/actions/getPaystackAccountStatus";

export default function SellerDashboard() {
  const [accountStatus, setAccountStatus] = useState<PaystackSubaccountInfo | null>(
    null
  );
  const { user } = useUser();
  const paystackSubAccountCode = useQuery(api.users.getUsersPaystackAccountCode, {
    userId: user?.id || "",
  });

  const isReadyToAcceptPayments =
    accountStatus?.active && accountStatus?.subaccount_code;

  useEffect(() => {
    if (paystackSubAccountCode) {
      fetchAccountStatus();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paystackSubAccountCode]);

  if (paystackSubAccountCode === undefined) {
    return <Spinner />;
  }

  const fetchAccountStatus = async () => {
    if (paystackSubAccountCode) {
      try {
        const status = await getPaystackAccountInfo(paystackSubAccountCode);
        if (status.success) {
        setAccountStatus(status.data);
        }
      } catch (error) {
        console.error("Error fetching account status:", error);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-8 text-white">
          <h2 className="text-2xl font-bold">Seller Dashboard</h2>
          <p className="text-blue-100 mt-2">
            Manage your seller profile and payment settings
          </p>
        </div>

        {/* Main Content */}
        {isReadyToAcceptPayments && (
          <>
            <div className="bg-white p-8 rounded-lg">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                Sell tickets for your events
              </h2>
              <p className="text-gray-600 mb-8">
                List your tickets for sale and manage your listings
              </p>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link
                    href="/seller/new-event"
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Create Event
                  </Link>
                  <Link
                    href="/seller/events"
                    className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <CalendarDays className="w-5 h-5" />
                    View My Events
                  </Link>
                </div>
              </div>
            </div>

            <hr className="my-8" />
          </>
        )}

        <div className="p-6">
          {/* Account Creation Section */}
          {!paystackSubAccountCode && (
            <div className="text-center py-8">
              <CreatePaymentSubaccount />
            </div>
          )}

          {/* Account Status Section */}
          {paystackSubAccountCode && accountStatus && (
            <div className="space-y-6">
              {/* Status Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Account Status Card */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-500">
                    Account Status
                  </h3>
                  <div className="mt-2 flex items-center">
                    <div
                      className={`w-3 h-3 rounded-full mr-2 ${accountStatus.active
                          ? "bg-green-500"
                          : "bg-yellow-500"
                        }`}
                    />
                    <span className="text-lg font-semibold">
                      {accountStatus.active ? "Active" : "Pending Setup"}
                    </span>
                  </div>
                </div>

                {/* Payments Status Card */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-500">
                    Payment Capability
                  </h3>
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center">
                      <svg
                        className={`w-5 h-5 ${accountStatus.active
                            ? "text-green-500"
                            : "text-gray-400"
                          }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="ml-2">
                        {accountStatus.active
                          ? "Can accept payments"
                          : "Cannot accept payments yet"}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <svg
                        className={`w-5 h-5 ${accountStatus.active
                            ? "text-green-500"
                            : "text-gray-400"
                          }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="ml-2">
                        {accountStatus.active
                          ? "Can receive payouts"
                          : "Cannot receive payouts yet"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Requirements Section */}
              {}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                {accountStatus.active && (
                  <button
                    onClick={fetchAccountStatus}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    <Cog className="w-4 h-4 mr-2" />
                    Analytics
                  </button>
                )}
                <button
                  onClick={fetchAccountStatus}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  View payout account
                </button>
              </div>

                <div className="mt-4 bg-green-50 text-green-600 p-3 rounded-lg">
                Payments are made automatically to specified account.
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
