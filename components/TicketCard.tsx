"use client";

import {
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle,
  Calendar,
  TicketIcon,
  QrCode,
} from "lucide-react";
import Spinner from "./Spinner";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { Card } from "./ui/card";
import Image from "next/image";
import { useStorageUrl } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import Link from "next/link";

interface TicketCardProps {
  event: Doc<"events"> | null;
  ticket: Doc<"tickets"> | undefined;
  status: "valid" | "used" | "refunded" | "cancelled";
  purchasedAt?: number;
  purchaseId: Id<"purchases">;
}

export default function TicketCard({
  event,
  ticket,
  status,
  purchaseId,
}: TicketCardProps) {
  const imageUrl = useStorageUrl(event?.imageStorageId);
  if (!ticket || !event) return <Spinner />;

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "valid":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "used":
        return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case "cancelled":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "refunded":
        return <RefreshCw className="h-5 w-5 text-yellow-500" />;
      case "expired":
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "valid":
        return "bg-green-600";
      case "used":
        return "bg-blue-600";
      case "cancelled":
        return "bg-red-600";
      case "refunded":
        return "bg-yellow-600";
      case "expired":
        return "bg-gray-600";
      default:
        return "bg-gray-600";
    }
  };

  return (
    <Link href={`/tickets/${purchaseId}`}>
      <Card className="bg-gray-900 border-gray-800 text-white overflow-hidden hover:border-red-500 transition-all duration-300 group">
        <div className="flex">
          {/* Event Image */}
          <div className="relative w-32 h-32 flex-shrink-0">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={event.name || "Event"}
                width={128}
                priority
                height={128}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={"/file.svg"}
                alt={event?.name || "Event"}
                width={128}
                priority
                height={128}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-gray-900/50" />
          </div>

          {/* Ticket Content */}
          <div className="flex-1 p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-bold text-white text-lg mb-1">
                  {event?.name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(status)}
                <Badge className={`${getStatusColor(status)} text-white`}>
                  {status.toUpperCase()}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-400 mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{event.venue.state}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{event ? formatDate(event.eventDate) : "TBD"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{event ? formatTime(event.eventDate) : "TBD"}</span>
              </div>
              <div className="flex items-center gap-2">
                <TicketIcon className="h-4 w-4" />
                <span>{ticket.type}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-white">
                ${ticket.price}
              </div>
              <div className="flex gap-2">
                {status === "valid" && (
                  <>
                    <Button size="sm" className="bg-red-600 hover:bg-red-700">
                      <QrCode className="h-4 w-4 mr-1" />
                      Show QR
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
