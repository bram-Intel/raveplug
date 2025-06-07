"use client";

import ScanTicket from "@/app/actions/scanTicket";
import { Html5Qrcode } from "html5-qrcode";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function Scanner() {
  const [scanResult, setScanResult] = useState<string>("");
  const [ticketData, setTicketData] = useState<{
    purchaseId: string;
    ticketOwner: string;
    ticketId: string;
    eventId: string;
    status: string;
  }>({
    purchaseId: "",
    ticketOwner: "",
    ticketId: "",
    eventId: "",
    status: "",
  });
  const [error, setError] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const params = useParams<{ id: string }>();

  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");

    const qrCodeSuccessCallback = (
      decodedText: string,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _result: { decodedText: string },
    ) => {
      setScanResult(decodedText);
    };

    const qrCodeErrorCallback = (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      err: any,
    ) => {
      console.warn(err);
    };

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    html5QrCode.start(
      { facingMode: "environment" },
      config,
      qrCodeSuccessCallback,
      qrCodeErrorCallback,
    );

    // Cleanup function to stop the scanner when the component unmounts
    return () => {
      html5QrCode.stop();
    };
  }, []);

  useEffect(() => {
    async function fetchTicketValidity() {
      if (scanResult) {
        const ticket: {
          purchaseId: string;
          ticketOwner: string;
          ticketId: string;
          eventId: string;
          status: string;
        } = JSON.parse(scanResult);

        const { success } = await ScanTicket(ticket, params.id);
        if (success) {
          setTicketData({
            purchaseId: ticket.purchaseId,
            ticketOwner: ticket.ticketOwner,
            ticketId: ticket.ticketId,
            eventId: ticket.eventId,
            status: ticket.status,
          });
          setIsSuccess(true);
          setError(false);
        } else {
          setError(true);
          setIsSuccess(false);
        }
      }
    }

    fetchTicketValidity();
  }, [scanResult, params.id]);

  return (
    <div className="flex flex-col items-center sm:mt-24 mt-10 justify-center min-h-screen bg-gray-100 py-10">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Ticket Scanner</h1>
      <div
        id="reader"
        className="relative w-64 h-64 mb-4 rounded-md shadow-md overflow-hidden"
      >
        {/* The QR code scanner will be rendered here */}
      </div>

      {ticketData && (
        <div className="bg-white rounded-md shadow-md p-6">
          <h2 className="text-xl font-semibold mb-2 text-gray-800">
            Ticket Validity
          </h2>
          {isSuccess && (
            <div className="p-4 rounded-lg bg-green-100">
              <div className="text-green-700">Ticket is valid</div>
            </div>
          )}
          {error && (
            <div className="p-4 rounded-lg bg-red-100">
              <div className="text-red-700">Ticket is invalid</div>
            </div>
          )}
          <p className="text-gray-700 mb-1">
            <span className="font-semibold">Purchase Id:</span>
            {ticketData.purchaseId}
          </p>
        </div>
      )}
    </div>
  );
}
