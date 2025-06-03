"use client";

import { Html5Qrcode } from "html5-qrcode";
import { useState, useEffect } from "react";

export default function Scanner() {
  const [scanResult, setScanResult] = useState<string>("");
  const [ticketData, setTicketData] = useState<{
    purchaseId: string;
    ticketOwner: string;
    ticketId: string;
  }>({ purchaseId: "", ticketOwner: "", ticketId: "" });
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");

    const qrCodeSuccessCallback = (
      decodedText: string,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _result: { decodedText: string },
    ) => {
      setScanResult(decodedText);
    };

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    html5QrCode.start(
      { facingMode: "environment" },
      config,
      qrCodeSuccessCallback,
      (err) => {
        console.log(err);
      },
    );

    // Cleanup function to stop the scanner when the component unmounts
    return () => {
      html5QrCode.stop();
    };
  }, []);

  useEffect(() => {
    async function fetchTicketValidity() {
      if (scanResult) {
        try {
          const ticket: {
            purchaseId: string;
            ticketOwner: string;
            ticketId: string;
          } = JSON.parse(scanResult);

          setTicketData({
            purchaseId: ticket.purchaseId,
            ticketOwner: ticket.ticketOwner,
            ticketId: ticket.ticketId,
          });
          setError("");
        } catch (err) {
          console.error("Error fetching ticket validity:", err);
          setError("Internal error while fetching data.");
          setTicketData({ purchaseId: "", ticketOwner: "", ticketId: "" });
        }
      }
    }

    fetchTicketValidity();
  }, [scanResult]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-10">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Ticket Scanner</h1>

      <div
        id="reader"
        className="relative w-64 h-64 mb-4 rounded-md shadow-md overflow-hidden"
      >
        {/* The QR code scanner will be rendered here */}
      </div>

      {error && (
        <div className="bg-red-200 text-red-700 border border-red-500 rounded-md p-4 mb-4">
          {error}
        </div>
      )}

      {ticketData && (
        <div className="bg-white rounded-md shadow-md p-6">
          <h2 className="text-xl font-semibold mb-2 text-gray-800">
            Ticket Validity
          </h2>
          <p className="text-gray-700 mb-1">
            <span className="font-semibold">Purchase Id:</span>
            {ticketData.purchaseId}
          </p>
        </div>
      )}
    </div>
  );
}
