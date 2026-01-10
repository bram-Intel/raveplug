"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import {
  CalendarDays,
  IdCard,
  MapPin,
  User,
  Download,
  X,
  Mail,
} from "lucide-react";
import QRCode from "react-qr-code";
import Spinner from "./Spinner";
import { useStorageUrl } from "@/lib/utils";
import Image from "next/image";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { generateQRCodeAction } from "@/app/actions/generateQRCode";
import { toPng } from "html-to-image";

export default function Ticket({
  purchaseId,
}: {
  purchaseId: Id<"purchases">;
}) {
  const ticket = useQuery(api.purchases.getTicketWithDetails, { purchaseId });
  const user = useQuery(api.users.getUserById, {
    userId: ticket?.userId ?? "",
  });
  const imageUrl = useStorageUrl(ticket?.event?.imageStorageId);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [downloadingTicket, setDownloadingTicket] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [qrCodeData, setQrCodeData] = useState<string>("");

  // Generate signed QR code on mount and refresh every 5 minutes
  useEffect(() => {
    if (!ticket?._id) return;

    const generateQR = async () => {
      try {
        const signedQR = await generateQRCodeAction(ticket._id);
        setQrCodeData(signedQR);
      } catch (error) {
        console.error("Failed to generate QR code:", error);
        toast.error("Failed to generate QR code");
      }
    };

    // Generate immediately
    generateQR();

    // Refresh every 5 minutes to keep timestamp fresh
    const interval = setInterval(generateQR, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [ticket?._id]);

  const handleDownloadTicket = async () => {
    if (!ticket || !user) return;

    setDownloadingTicket(true);
    try {
      const ticketElement = document.getElementById("ticket-container");
      if (!ticketElement) {
        toast.error("Unable to find ticket element");
        return;
      }

      // Convert ticket element to PNG image
      const dataUrl = await toPng(ticketElement, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      // Create download link
      const link = document.createElement("a");
      link.download = `ticket-${ticket._id}-${ticket.event?.name?.replace(/[^a-z0-9]/gi, "-").toLowerCase() || "event"}.png`;
      link.href = dataUrl;
      link.click();

      toast.success("Ticket downloaded successfully!");
    } catch (error) {
      console.error("Error downloading ticket:", error);
      toast.error(
        "Failed to download ticket. Please try taking a screenshot instead.",
      );
    } finally {
      setDownloadingTicket(false);
    }
  };

  const handleResendEmail = async () => {
    if (!ticket || !user) return;

    setResendingEmail(true);
    try {
      const response = await fetch("/api/email/resend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          purchaseId: ticket._id,
          email: user.email,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Email sent successfully! Check your inbox.");
      } else {
        toast.error(result.error || "Failed to send email");
      }
    } catch (error) {
      console.error("Error resending email:", error);
      toast.error("Failed to send email");
    } finally {
      setResendingEmail(false);
    }
  };

  if (!ticket || !ticket.event || !user) {
    return <Spinner />;
  }

  return (
    <>
      <div
        id="ticket-container"
        className={`bg-slate-900 p-1 rounded-xl overflow-hidden shadow-xl border ${ticket.event.is_cancelled ? "border-red-200" : "border-none"}`}
      >
        <div className="relative">
          {imageUrl && (
            <div className="relative w-full aspect-[21/9] ">
              <Image
                src={imageUrl}
                alt={ticket.event.name}
                fill
                className={`object-cover object-center ${ticket.event.is_cancelled ? "opacity-50" : ""}`}
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/90" />
            </div>
          )}
          <div
            className={`px-6 py-4 ${imageUrl ? "absolute bottom-0 left-0 right-0" : ticket.event.is_cancelled ? "bg-red-600" : "bg-blue-600"} `}
          >
            <h2
              className={`text-2xl font-bold ${imageUrl || !imageUrl ? "text-white" : "text-black"}`}
            >
              {ticket.event.name}
            </h2>
            {ticket.event.is_cancelled && (
              <p className="text-red-300 mt-1">This event has been cancelled</p>
            )}
          </div>
        </div>

        <div className="p-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center text-gray-600">
                <CalendarDays
                  className={`w-5 h-5 mr-3 ${ticket.event.is_cancelled ? "text-red-600" : "text-blue-600"}`}
                />
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">
                    {new Date(ticket.event.eventDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <MapPin
                  className={`w-5 h-5 mr-3 ${ticket.event.is_cancelled ? "text-red-600" : "text-blue-600"}`}
                />
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-medium">{ticket.event.venue.location}</p>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <User
                  className={`w-5 h-5 mr-3 ${ticket.event.is_cancelled ? "text-red-600" : "text-blue-600"}`}
                />
                <div>
                  <p className="text-sm text-gray-500">Ticket Holder</p>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center text-gray-600 break-all">
                <IdCard
                  className={`w-5 h-5 mr-3 ${ticket.event.is_cancelled ? "text-red-600" : "text-blue-600"}`}
                />
                <div>
                  <p className="text-sm text-gray-500">Ticket Holder ID</p>
                  <p className="font-medium">{user.userId}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center sm:border-l border-gray-200 pl-">
              <div
                onClick={() =>
                  !ticket.event?.is_cancelled && setQrModalOpen(true)
                }
                className={`bg-gray-100 p-2 rounded-lg ${ticket.event?.is_cancelled ? "opacity-50" : "cursor-pointer hover:bg-gray-200 transition-colors"}`}
              >
                <QRCode value={qrCodeData} className="w-52 h-52" />
              </div>
              {!ticket.event.is_cancelled && (
                <p className="mt-2 text-sm text-blue-600 text-center">
                  Tap to enlarge for scanning
                </p>
              )}
              <p className="mt-1 text-sm text-gray-500 break-all text-center max-w-[200px] md:max-w-full">
                Ticket ID: {ticket._id}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-2">
              Important Information
            </h3>
            {ticket.event.is_cancelled ? (
              <p className="text-sm text-red-600">
                This event has been cancelled. A refund will be processed if it
                hasn&apos;t been already.
              </p>
            ) : (
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Please arrive at least 30 minutes before the event</li>
                <li>• Have your ticket QR code ready for scanning</li>
                <li>• This ticket is non-transferable</li>
              </ul>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap gap-3">
            <button
              onClick={handleDownloadTicket}
              disabled={downloadingTicket}
              className="flex-1 min-w-[140px] bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              {downloadingTicket ? "Downloading..." : "Download Ticket"}
            </button>

            <button
              onClick={handleResendEmail}
              disabled={resendingEmail}
              className="flex-1 min-w-[140px] bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Mail className="w-4 h-4" />
              {resendingEmail ? "Sending..." : "Resend Email"}
            </button>
          </div>
        </div>

        <div
          className={`${ticket.event.is_cancelled ? "bg-red-50" : "bg-gray-50"} px-6 py-4 flex justify-between items-center`}
        >
          <span className="text-sm text-gray-500">
            Purchase Date: {new Date(ticket.purchasedAt).toLocaleString()}
          </span>
          <span
            className={`text-sm font-medium ${ticket.event.is_cancelled ? "text-red-600" : "text-blue-600"}`}
          >
            {ticket.event.is_cancelled ? "Cancelled" : "Valid Ticket"}
          </span>
        </div>
      </div>

      {qrModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          onClick={() => setQrModalOpen(false)}
        >
          <div className="bg-white rounded-xl p-8 max-w-lg w-full relative">
            <button
              onClick={() => setQrModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-bold mb-4 text-center">Scan QR Code</h3>
            <div className="bg-gray-100 p-6 rounded-lg flex items-center justify-center">
              <QRCode
                value={qrCodeData}
                className="w-full h-full max-w-md max-h-md"
                style={{ width: "100%", height: "auto" }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Present this QR code at the event entrance for scanning
            </p>
          </div>
        </div>
      )}
    </>
  );
}
