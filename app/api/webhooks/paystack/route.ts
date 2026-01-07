import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { sendTicketQRCode } from "@/lib/email-service";
import { Id } from "@/convex/_generated/dataModel";

// Verify Paystack webhook signature
function verifyPaystackSignature(body: string, signature: string): boolean {
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");
  return hash === signature;
}

// Verify payment details from Paystack API
async function verifyPaymentWithPaystack(reference: string) {
  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    if (!response.ok) {
      console.error("Paystack verification failed:", await response.text());
      return null;
    }

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("Error verifying payment:", error);
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get("x-paystack-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "No signature provided" },
        { status: 401 }
      );
    }

    const body = await req.text();

    // CRITICAL: Verify the webhook signature
    if (!verifyPaystackSignature(body, signature)) {
      console.error("Invalid webhook signature");
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);

    // CRITICAL: Timestamp validation to prevent replay attacks
    // Reject webhooks older than 5 minutes
    const WEBHOOK_MAX_AGE = 5 * 60 * 1000; // 5 minutes
    const now = Date.now();

    // Paystack doesn't send timestamp in header, so we check event creation time if available
    // This is a best-effort protection. For production, consider storing processed event IDs
    if (event.data && event.data.created_at) {
      const eventTimestamp = new Date(event.data.created_at).getTime();
      const age = now - eventTimestamp;

      if (age > WEBHOOK_MAX_AGE) {
        console.error("Webhook too old:", age / 1000, "seconds");
        return NextResponse.json(
          { error: "Webhook timestamp too old" },
          { status: 400 }
        );
      }
    }

    // Handle successful charge event
    if (event.event === "charge.success") {
      const { reference, metadata } = event.data;

      console.log("Payment successful:", reference);

      // CRITICAL: Check for duplicate webhook (idempotency)
      const existingPurchase = await fetchQuery(api.purchases.getByPaymentIntent, {
        paymentIntentId: reference,
      });

      if (existingPurchase) {
        console.log("Purchase already exists for reference:", reference);

        // If email wasn't sent, try to send it now
        if (!existingPurchase.emailSent) {
          const user = await fetchQuery(api.users.getUserById, {
            userId: existingPurchase.userId,
          });

          const purchaseDetails = await fetchQuery(
            api.purchases.getTicketWithDetails,
            { purchaseId: existingPurchase._id }
          );

          if (user && purchaseDetails?.event) {
            try {
              await sendTicketQRCode({
                email: user.email,
                eventName: purchaseDetails.event.name,
                eventDate: new Date(purchaseDetails.event.eventDate).toLocaleDateString(),
                eventVenue: purchaseDetails.event.venue.location,
                purchaseId: existingPurchase._id,
              });

              // Mark email as sent
              await fetchMutation(api.purchases.markEmailSent, {
                purchaseId: existingPurchase._id,
              });
            } catch (e) {
              console.error("Failed to send email on retry:", e);
            }
          }
        }

        return NextResponse.json({ received: true, duplicate: true });
      }

      // CRITICAL: Verify payment amount with Paystack API (don't trust webhook data alone)
      const verification = await verifyPaymentWithPaystack(reference);

      if (!verification) {
        console.error("Payment verification failed for reference:", reference);
        return NextResponse.json(
          { error: "Payment verification failed" },
          { status: 400 }
        );
      }

      if (verification.status !== "success") {
        console.error("Payment not successful:", verification.status);
        return NextResponse.json(
          { error: "Payment not successful" },
          { status: 400 }
        );
      }

      // Extract purchase metadata (must be sent by client during payment initiation)
      if (!metadata || !metadata.eventId || !metadata.ticketId || !metadata.userId) {
        console.error("Missing metadata in payment:", reference);
        return NextResponse.json(
          { error: "Missing required metadata" },
          { status: 400 }
        );
      }

      // Get event and ticket details
      const eventDetails = await fetchQuery(api.events.getById, {
        eventId: metadata.eventId as Id<"events">,
      });

      if (!eventDetails) {
        console.error("Event not found:", metadata.eventId);
        return NextResponse.json(
          { error: "Event not found" },
          { status: 404 }
        );
      }

      const ticketDetails = await fetchQuery(api.tickets.getTicketById, {
        ticketId: metadata.ticketId as Id<"tickets">,
      });

      if (!ticketDetails) {
        console.error("Ticket not found:", metadata.ticketId);
        return NextResponse.json(
          { error: "Ticket not found" },
          { status: 404 }
        );
      }

      // CRITICAL: Verify payment amount matches ticket price
      const expectedAmount = (ticketDetails.price || 0) * 100; // Paystack uses kobo
      if (verification.amount !== expectedAmount) {
        console.error(
          `Amount mismatch: expected ${expectedAmount}, got ${verification.amount}`
        );
        return NextResponse.json(
          { error: "Payment amount mismatch" },
          { status: 400 }
        );
      }

      // Create the purchase record
      try {
        const purchaseId = await fetchMutation(api.events.createPurchaseFromWebhook, {
          eventId: metadata.eventId as Id<"events">,
          userId: metadata.userId,
          ticketId: metadata.ticketId as Id<"tickets">,
          paymentIntentId: reference,
          amount: ticketDetails.price || 0,
          verifiedAmount: verification.amount / 100, // Convert from kobo to naira
          idempotencyKey: reference, // Use payment reference as idempotency key
        });

        console.log("Purchase created:", purchaseId);

        // Get user details
        const user = await fetchQuery(api.users.getUserById, {
          userId: metadata.userId,
        });

        if (!user) {
          console.error("User not found:", metadata.userId);
          // Don't fail webhook, but log the issue
        }

        // Send email with retry logic
        if (user) {
          try {
            const emailResult = await sendTicketQRCode({
              email: user.email,
              eventName: eventDetails.name,
              eventDate: new Date(eventDetails.eventDate).toLocaleDateString(),
              eventVenue: eventDetails.venue.location,
              purchaseId: purchaseId,
            });

            if (emailResult.success) {
              console.log("Ticket email sent successfully to:", user.email);

              // Mark email as sent
              await fetchMutation(api.purchases.markEmailSent, {
                purchaseId: purchaseId as Id<"purchases">,
              });
            } else {
              console.error("Failed to send ticket email:", 'error' in emailResult ? emailResult.error : "Unknown error");
              // FIXED: Don't fail webhook on email error - purchase is already created
              // Email can be retried separately via purchase record with emailSent: false
              console.warn("Email failed but purchase created successfully. Email will be retried separately.");
            }
          } catch (emailError) {
            console.error("Error sending ticket email:", emailError);
            // FIXED: Don't fail webhook on email error
            console.warn("Email error but purchase created successfully. Email will be retried separately.");
          }
        }
      } catch (purchaseError) {
        console.error("Error creating purchase:", purchaseError);
        return NextResponse.json(
          { error: "Purchase creation failed" },
          { status: 500 }
        );
      }
    }

    // Handle transfer success event (payout completed)
    if (event.event === "transfer.success") {
      const { transfer_code, reference } = event.data;

      console.log("Transfer successful:", transfer_code);

      try {
        // Find payout by transfer reference
        const payout = await fetchQuery(api.payouts.getPayoutByReference, {
          transferReference: reference,
        });

        if (!payout) {
          console.error("Payout not found for transfer reference:", reference);
          return NextResponse.json({ received: true, warning: "Payout not found" });
        }

        // Update payout status to completed
        await fetchMutation(api.payouts.updatePayoutStatus, {
          payoutId: payout._id,
          status: "completed",
          transferCode: transfer_code,
          transferReference: reference,
        });

        console.log("Payout marked as completed:", payout._id);
      } catch (error) {
        console.error("Error processing transfer.success:", error);
        return NextResponse.json(
          { error: "Failed to update payout status" },
          { status: 500 }
        );
      }
    }

    // Handle transfer failed event (payout failed)
    if (event.event === "transfer.failed" || event.event === "transfer.reversed") {
      const { transfer_code, reference } = event.data;

      console.log("Transfer failed/reversed:", transfer_code);

      try {
        // Find payout by transfer reference
        const payout = await fetchQuery(api.payouts.getPayoutByReference, {
          transferReference: reference,
        });

        if (!payout) {
          console.error("Payout not found for transfer reference:", reference);
          return NextResponse.json({ received: true, warning: "Payout not found" });
        }

        // Update payout status to failed
        const failureReason = event.event === "transfer.reversed"
          ? "Transfer was reversed by Paystack"
          : event.data.reason || "Transfer failed";

        await fetchMutation(api.payouts.updatePayoutStatus, {
          payoutId: payout._id,
          status: "failed",
          failureReason,
          transferCode: transfer_code,
          transferReference: reference,
        });

        console.log("Payout marked as failed:", payout._id, "Reason:", failureReason);
      } catch (error) {
        console.error("Error processing transfer.failed/reversed:", error);
        return NextResponse.json(
          { error: "Failed to update payout status" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
