"use client";

import { useState } from "react";
import {
  Scanner,
  useDevices,
  outline,
  boundingBox,
  centerText,
} from "@yudiel/react-qr-scanner";
import { useParams } from "next/navigation";
import { toast } from "sonner";

const styles = {
  container: {
    width: 400,
    margin: "auto",
  },
  controls: {
    marginBottom: 8,
  },
};

export default function ScannerPage() {
  const params = useParams<{ id: string }>();
  const [deviceId, setDeviceId] = useState<string | undefined>(undefined);
  const [tracker, setTracker] = useState<string | undefined>("centerText");
  const [pause, setPause] = useState<boolean>(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string>("");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_ticketData, setTicketData] = useState<{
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

  const devices = useDevices();

  function getTracker() {
    switch (tracker) {
      case "outline":
        return outline;
      case "boundingBox":
        return boundingBox;
      case "centerText":
        return centerText;
      default:
        return undefined;
    }
  }

  const handleScan = async (data: string) => {
    setPause(true);
    try {
      const ticket: {
        purchaseId: string;
        ticketOwner: string;
        ticketId: string;
        eventId: string;
        status: string;
      } = JSON.parse(data);

      const payload = { ticketData: ticket, currentEventId: params.id };

      const res = await fetch("/api/scanner", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.success) {
        setSuccess(true);
        setTicketData(ticket);
        setError("");
      } else {
        setSuccess(false);
        setError(result.errorMessage);
        toast(result.errorMessage);
        setTicketData({
          purchaseId: "",
          ticketOwner: "",
          ticketId: "",
          eventId: "",
          status: "",
        });
      }
    } catch (error: unknown) {
      setTicketData({
        purchaseId: "",
        ticketOwner: "",
        ticketId: "",
        eventId: "",
        status: "",
      });
      console.log(error);
      toast("error scanning tickets");
    } finally {
      setPause(false);
    }
  };

  return (
    <div className="p-2 border border-red-300 flex flex-col justify-center items-center">
      <div style={styles.controls}>
        <select onChange={(e) => setDeviceId(e.target.value)}>
          <option value={undefined}>Select a device</option>
          {devices.map((device, index) => (
            <option key={index} value={device.deviceId}>
              {device.label}
            </option>
          ))}
        </select>
        <select
          style={{ marginLeft: 5 }}
          onChange={(e) => setTracker(e.target.value)}
        >
          <option value="centerText">Center Text</option>
          <option value="outline">Outline</option>
          <option value="boundingBox">Bounding Box</option>
          <option value={undefined}>No Tracker</option>
        </select>
      </div>
      <Scanner
        formats={[
          "qr_code",
          "micro_qr_code",
          "rm_qr_code",
          "maxi_code",
          "pdf417",
          "aztec",
          "data_matrix",
          "matrix_codes",
          "dx_film_edge",
          "databar",
          "databar_expanded",
          "codabar",
          "code_39",
          "code_93",
          "code_128",
          "ean_8",
          "ean_13",
          "itf",
          "linear_codes",
          "upc_a",
          "upc_e",
        ]}
        constraints={{
          deviceId: deviceId,
        }}
        onScan={(detectedCodes) => {
          handleScan(detectedCodes[0].rawValue);
        }}
        onError={(error) => {
          console.log(`onError: ${error}'`);
        }}
        styles={{ container: { height: "400px", width: "350px" } }}
        components={{
          onOff: true,
          torch: true,
          zoom: true,
          finder: true,
          tracker: getTracker(),
        }}
        allowMultiple={true}
        scanDelay={4000}
        paused={pause}
      />
      {success && (
        <div className="bg-green-100 flex justify-center items-center font-extrabold text-green-700 p-2">
          Ticket Valid
        </div>
      )}
      {error != "" && (
        <div className="bg-red-100 flex justify-center items-center font-extrabold text-red-700 p-2">
          Ticket Invalid: {error}
        </div>
      )}
    </div>
  );
}
