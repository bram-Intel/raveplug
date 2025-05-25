"use client";

import { Id } from "@/convex/_generated/dataModel";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import ReleaseTicket from "./ReleaseTicket";
import { Ticket } from "lucide-react";
import Paystack from "@paystack/inline-js";
import { getConvexClient } from "@/lib/convex";
import { useToast } from "@/hooks/use-toast";

export default function PurchaseTicket({ eventId }: { eventId: Id<"events"> }) {
  const { user } = useUser();
  const queuePosition = useQuery(api.waitingList.getQueuePosition, {
    eventId,
    userId: user?.id ?? "",
  });

  const { toast } = useToast();

  const [timeRemaining, setTimeRemaining] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const offerExpiresAt = queuePosition?.offerExpiresAt ?? 0;
  const isExpired = Date.now() > offerExpiresAt;

  const pubKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!;

  useEffect(() => {
    const calculateTimeRemaining = () => {
      if (isExpired) {
        setTimeRemaining("Expired");
        return;
      }

      const diff = offerExpiresAt - Date.now();
      const minutes = Math.floor(diff / 1000 / 60);
      const seconds = Math.floor((diff / 1000) % 60);

      if (minutes > 0) {
        setTimeRemaining(
          `${minutes} minute${minutes === 1 ? "" : "s"} ${seconds} second${seconds === 1 ? "" : "s"
          }`,
        );
      } else {
        setTimeRemaining(`${seconds} second${seconds === 1 ? "" : "s"}`);
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);
    return () => clearInterval(interval);
  }, [offerExpiresAt, isExpired]);

  const handlePurchase = async () => {
    if (!user) return;

    const convex = getConvexClient();

    const event = await convex.query(api.events.getById, { eventId });
    if (!event) throw new Error("Event not found");

    const queuePosition = await convex.query(api.waitingList.getQueuePosition, {
      eventId,
      userId: user.id,
    });

    if (!queuePosition || queuePosition.status !== "offered") {
      throw new Error("No valid ticket offer found");
    }

    const email = await convex.query(api.users.getUserEmail, {
      userId: user.id,
    });

    const subAccountCode = await convex.query(
      api.users.getUsersPaystackAccountCode,
      {
        userId: event.userId, // Assuming this is the organizer or seller
      },
    );

    try {
      setIsLoading(true);
      const popup = new Paystack();
      popup.newTransaction({
        key: pubKey ?? "",
        email: email ?? "",
        amount: event.price * 100,
        subaccountCode: subAccountCode ?? "",
        onSuccess: async (transaction) => {
          const waitingList = await convex.query(
            api.waitingList.getQueuePosition,
            {
              userId: user.id,
              eventId,
            },
          );

          if (waitingList) {
            try {
              const result = await convex.mutation(api.events.purchaseTicket, {
                eventId: eventId,
                userId: user.id,
                waitingListId: waitingList._id,
                paymentInfo: {
                  paymentIntentId: transaction.reference as string,
                  amount: event.price ?? 0,
                },
              });
              console.log("Ticket purchase successful: ", result);
              toast({
                variant: "default",
                title: "Ticket purchase successful",
                duration: 3000,
              });
            } catch (error) {
              console.error("Error processing ticket purchase:", error);
              toast({
                variant: "destructive",
                title: "Error processing ticket purchase:",
                duration: 3000,
              });
            }
          } else {
            console.log(
              "No waiting list entry found after transaction success.",
            );
          }
        },
        onCancel: () => {
          toast({
            variant: "default",
            title: "Transaction cancelled.",
            duration: 3000,
          });
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Error during transaction",
            description: error.message,
            duration: 3000,
          });
        },
      });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      toast({
        variant: "destructive",
        title: "Error creating transaction",
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || !queuePosition || queuePosition.status !== "offered") {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-amber-200">
      <div className="space-y-4">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <Ticket className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Ticket Reserved
                </h3>
                <p className="text-sm text-gray-500">
                  Expires in {timeRemaining}
                </p>
              </div>
            </div>

            <div className="text-sm text-gray-600 leading-relaxed">
              A ticket has been reserved for you. Complete your purchase before
              the timer expires to secure your spot at this event.
            </div>
          </div>
        </div>

        <button
          onClick={handlePurchase}
          disabled={isExpired || isLoading}
          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white px-8 py-4 rounded-lg font-bold shadow-md hover:from-amber-600 hover:to-amber-700 transform hover:scale-[1.02] transition-all duration-200 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed disabled:hover:scale-100 text-lg"
        >
          {isLoading
            ? "Redirecting to checkout..."
            : "Purchase Your Ticket Now →"}
        </button>

        <div className="mt-4">
          <ReleaseTicket eventId={eventId} waitingListId={queuePosition._id} />
        </div>
      </div>
    </div>
  );
}
