"use client";

import { useState, useRef } from "react";
import {
  Scanner,
  useDevices,
  outline,
  boundingBox,
  centerText,
} from "@yudiel/react-qr-scanner";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { CheckCircle2, XCircle, Clock, User, Ticket as TicketIcon } from "lucide-react";
import Spinner from "@/components/Spinner";

interface TicketHolder {
  name: string;
  email: string;
}

export default function ScannerPage() {
  const params = useParams<{ id: string }>();
  const { user } = useUser();
  const [deviceId, setDeviceId] = useState<string | undefined>(undefined);
  const [tracker, setTracker] = useState<string | undefined>("centerText");
  const [pause, setPause] = useState<boolean>(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string>("");
  const [ticketHolder, setTicketHolder] = useState<TicketHolder | null>(null);
  const scanLockRef = useRef(false);

  // Fetch event to verify ownership
  const event = useQuery(api.events.getById, {
    eventId: params.id as Id<"events">,
  });

  // Fetch scan logs for this event
  const scanLogs = useQuery(api.scanLogs.getScanLogsByEvent, {
    eventId: params.id as Id<"events">,
  });

  const devices = useDevices();

  // Check if current user owns the event
  const isAuthorized = event && user && event.userId === user.id;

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

  // Play success sound
  const playSuccessSound = () => {
    const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZTA0PVqzn77BdGAk+ltryxnUpBSuBzvLZiTYIGmi78OWhUBELTKXh8bllHAU6kdvy0H0pBSh+zPLaizsIHWu+7uObSw0PVqzl8LJfGgpBmtvyxHYpBSqAz/PbjDgHG2i98OqiUBELS6Xh8bllHAU6kdvyz4AoBSh+zPHbjDsIG2rA7+OaTQ0NVqvm8LJfGgpBnNry");
    audio.play().catch(() => {
      // Ignore errors if audio playback fails
    });
  };

  // Play error sound
  const playErrorSound = () => {
    const audio = new Audio("data:audio/wav;base64,UklGRhIAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YU4AAAA=");
    audio.play().catch(() => {
      // Ignore errors if audio playback fails
    });
  };

  // Trigger vibration
  const triggerVibration = (pattern: number | number[]) => {
    if ("vibrate" in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const handleScan = async (data: string) => {
    if (scanLockRef.current) return;
    scanLockRef.current = true;
    setPause(true);
    try {
      const payload = { qrData: data, currentEventId: params.id };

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
        setTicketHolder(result.ticketHolder);
        setError("");
        playSuccessSound();
        triggerVibration(200); // Single vibration
        toast.success("Ticket validated successfully!");

        // Reset success state after 5 seconds
        setTimeout(() => {
          setSuccess(false);
          setTicketHolder(null);
        }, 5000);
      } else {
        setSuccess(false);
        setError(result.errorMessage);
        setTicketHolder(null);
        playErrorSound();
        triggerVibration([100, 50, 100]); // Double vibration
        toast.error(result.errorMessage);
      }
    } catch (error: unknown) {
      setSuccess(false);
      setTicketHolder(null);
      console.log(error);
      playErrorSound();
      triggerVibration([100, 50, 100]);
      toast.error("Error scanning ticket. Invalid QR code format.");
      setError("Invalid QR code format");
    } finally {
      setTimeout(() => {
        setPause(false);
        scanLockRef.current = false;
      }, 2000);
    }
  };

  // Loading state
  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  // Unauthorized state
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You don&apos;t have permission to scan tickets for this event. Only the event organizer can access this scanner.
          </p>
          <a
            href="/seller"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Ticket Scanner
          </h1>
          <p className="text-gray-600">
            Event: <span className="font-semibold">{event.name}</span>
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(event.eventDate).toLocaleDateString()} at {event.time}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Scanner Section */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Scan Tickets
            </h2>

            {/* Controls */}
            <div className="mb-4 space-y-2">
              <select
                onChange={(e) => setDeviceId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={undefined}>Select a camera</option>
                {devices.map((device, index) => (
                  <option key={index} value={device.deviceId}>
                    {device.label}
                  </option>
                ))}
              </select>
              <select
                onChange={(e) => setTracker(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="centerText">Center Text</option>
                <option value="outline">Outline</option>
                <option value="boundingBox">Bounding Box</option>
                <option value={undefined}>No Tracker</option>
              </select>
            </div>

            {/* Scanner */}
            <div className="border-2 border-gray-200 rounded-lg overflow-hidden mb-4">
              <Scanner
                formats={["qr_code"]}
                constraints={{
                  deviceId: deviceId,
                }}
                onScan={(detectedCodes) => {
                  handleScan(detectedCodes[0].rawValue);
                }}
                onError={(error) => {
                  console.log(`Scanner error: ${error}`);
                }}
                styles={{ container: { height: "400px", width: "100%" } }}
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
            </div>

            {/* Success Feedback */}
            {success && ticketHolder && (
              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-4 animate-pulse">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-bold text-green-900 mb-2">
                      Ticket Valid!
                    </h3>
                    <div className="space-y-1 text-sm text-green-800">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span className="font-medium">{ticketHolder.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TicketIcon className="w-4 h-4" />
                        <span>{ticketHolder.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Feedback */}
            {error && !success && (
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-red-900 mb-1">
                      Ticket Invalid
                    </h3>
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scan History Section */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Scans
            </h2>

            {!scanLogs || scanLogs.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No scans yet</p>
                <p className="text-sm mt-1">
                  Scan history will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {scanLogs.slice(0, 20).map((log) => (
                  <div
                    key={log._id}
                    className={`p-3 rounded-lg border-2 ${
                      log.success
                        ? "bg-green-50 border-green-200"
                        : "bg-red-50 border-red-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {log.success ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span
                        className={`text-sm font-medium ${
                          log.success ? "text-green-900" : "text-red-900"
                        }`}
                      >
                        {log.success ? "Valid Scan" : "Failed Scan"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-1">
                      {new Date(log.timestamp).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 font-mono truncate">
                      Ticket: {log.purchaseId}
                    </p>
                    {!log.success && log.errorMessage ? (
                      <p className="text-xs text-red-800 mt-2 leading-snug">
                        {log.errorMessage}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            {/* Scan Statistics */}
            {scanLogs && scanLogs.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {scanLogs.filter((log) => log.success).length}
                    </p>
                    <p className="text-xs text-gray-600">Valid Scans</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {scanLogs.length}
                    </p>
                    <p className="text-xs text-gray-600">Total Scans</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
