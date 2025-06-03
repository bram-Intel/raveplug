"use client";

import TrackErrors from "@/app/actions/trackErrors";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Html5Qrcode } from "html5-qrcode";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function Scanner() {
  const [scanResult, setScanResult] = useState<string>("");
  const [test, setTest] = useState<string>("");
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
  const [error, setError] = useState<string>("");
  const [validity, setValidity] = useState<boolean>();
  const params = useParams<{ id: string }>();
  const updateTicketStatus = useMutation(api.tickets.updatePurchaseStatus);

  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");

    const qrCodeSuccessCallback = (
      decodedText: string,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _result: { decodedText: string },
    ) => {
      setScanResult(decodedText);
    };

    const config = { fps: 5, qrbox: { width: 250, height: 250 } };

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
            eventId: string;
            status: string;
          } = JSON.parse(scanResult);

  setTest(scanResult);

          if (params.id !== ticket.eventId || ticket.status !== "valid") {
            setValidity(false);
            return;
          }

          await updateTicketStatus({
            userId: ticket.ticketOwner,
            purchaseId: ticket.purchaseId as Id<"purchases">,
            status: "used",
          });

          setTicketData({
            purchaseId: ticket.purchaseId,
            ticketOwner: ticket.ticketOwner,
            ticketId: ticket.ticketId,
            eventId: ticket.eventId,
            status: ticket.status,
          });
          setError("");
        } catch (err) {
          await TrackErrors(err);
          console.error("Error fetching ticket validity:", err);
          setError("Internal error while fetching data.");
          setTicketData({
            purchaseId: "",
            ticketOwner: "",
            ticketId: "",
            eventId: "",
            status: "",
          });
        }
      }
    }

    fetchTicketValidity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, scanResult]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-10">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Ticket Scanner</h1>
       {params.id && <div>{params.id}</div>}

      {test != "" && <div>{JSON.parse(test)}</div>}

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
          {validity ? (
            <div className="p-4 rounded-lg bg-green-100">
              <div className="text-green-700">Ticket is valid</div>
            </div>
          ) : (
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
