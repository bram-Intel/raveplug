import { NextRequest } from "next/server";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { auth } from "@clerk/nextjs/server";
import { parseAndVerifyQRCode, SCANNER_QR_MAX_AGE_MS } from "@/lib/qr-security";

// Simple in-memory rate limiter (consider Redis for production)
const scanAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const key = `scanner:${userId}`;
    const limit = scanAttempts.get(key);

    // Reset if window expired
    if (limit && now > limit.resetAt) {
        scanAttempts.delete(key);
    }

    const current = scanAttempts.get(key);

    if (!current) {
        // First attempt in window
        scanAttempts.set(key, { count: 1, resetAt: now + 60000 }); // 1 minute window
        return { allowed: true };
    }

    if (current.count >= 600) {
        // Exceeded limit (burst-friendly for real gates; forgery still blocked by HMAC + DB)
        return { allowed: false, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
    }

    // Increment count
    current.count++;
    return { allowed: true };
}

export async function PUT(req: NextRequest) {
    try {
        // Authenticate the scanner user
        const { userId } = await auth();

        if (!userId) {
            return Response.json({
                success: false,
                errorMessage: "Authentication required",
            }, { status: 401 });
        }

        // Rate limiting - max 600 scans per minute per organizer (mitigates brute force only)
        const rateLimit = checkRateLimit(userId);
        if (!rateLimit.allowed) {
            return Response.json({
                success: false,
                errorMessage: `Too many scan attempts. Please wait ${rateLimit.retryAfter} seconds.`,
            }, { status: 429 });
        }

        const args = await req.json();
        const { qrData, currentEventId } = args;

        if (!qrData || !currentEventId) {
            return Response.json({
                success: false,
                errorMessage: "Missing required data",
            }, { status: 400 });
        }

        // CRITICAL: Verify QR code signature
        // Email tickets embed a timestamp from purchase day; short maxAge would reject almost everyone
        const verification = parseAndVerifyQRCode(qrData, SCANNER_QR_MAX_AGE_MS);

        if (!verification.isValid) {
            // Log suspicious activity
            console.warn(`QR verification failed for scanner ${userId}:`, verification.error);

            return Response.json({
                success: false,
                errorMessage: verification.error || "Invalid QR code",
            }, { status: 400 });
        }

        const purchaseId = verification.data!.purchaseId;

        // Get the event to verify ownership
        const event = await fetchQuery(api.events.getById, {
            eventId: currentEventId as Id<"events">,
        });

        if (!event) {
            return Response.json({
                success: false,
                errorMessage: "Event not found",
            }, { status: 404 });
        }

        // Verify the scanner is the event owner
        if (event.userId !== userId) {
            return Response.json({
                success: false,
                errorMessage: "Unauthorized: You can only scan tickets for your own events",
            }, { status: 403 });
        }

        // Get the full purchase details from database (don't trust QR data)
        const purchase = await fetchQuery(api.purchases.getTicket, {
            purchaseId: purchaseId as Id<"purchases">,
        });

        if (!purchase) {
            return Response.json({
                success: false,
                errorMessage: "Ticket not found in system",
            }, { status: 404 });
        }

        // CRITICAL: Verify ticket is for THIS event (using database data, not QR)
        if (purchase.eventId !== currentEventId) {
            // Log potential fraud attempt
            console.warn(`Ticket for wrong event. Expected ${currentEventId}, got ${purchase.eventId}`);

            return Response.json({
                success: false,
                errorMessage: "Ticket not valid for this event",
            }, { status: 400 });
        }

        // Check if event has passed (allow scanning during event + 6 hours after)
        const sixHoursAfterEvent = event.eventDate + (6 * 60 * 60 * 1000);
        if (Date.now() > sixHoursAfterEvent) {
            // Log failed scan
            await fetchMutation(api.scanLogs.createScanLog, {
                purchaseId: purchaseId as Id<"purchases">,
                eventId: currentEventId as Id<"events">,
                scannerId: userId,
                timestamp: Date.now(),
                success: false,
                errorMessage: "Event has ended (scan window closed)",
            });

            return Response.json({
                success: false,
                errorMessage: "Event has ended (scan window closed)",
            }, { status: 400 });
        }

        // Check if event is cancelled
        if (event.is_cancelled) {
            // Log failed scan
            await fetchMutation(api.scanLogs.createScanLog, {
                purchaseId: purchaseId as Id<"purchases">,
                eventId: currentEventId as Id<"events">,
                scannerId: userId,
                timestamp: Date.now(),
                success: false,
                errorMessage: "Event has been cancelled",
            });

            return Response.json({
                success: false,
                errorMessage: "Event has been cancelled",
            }, { status: 400 });
        }

        // Use atomic scan operation to prevent race conditions
        // This checks status and updates in a single database transaction
        const scanResult = await fetchMutation(api.scanLogs.atomicScanTicket, {
            purchaseId: purchaseId as Id<"purchases">,
            eventId: currentEventId as Id<"events">,
            scannerId: userId,
        });

        if (!scanResult.success) {
            return Response.json(scanResult, { status: 400 });
        }

        // Get user details for response
        const user = await fetchQuery(api.users.getUserById, {
            userId: scanResult.userId!,
        });

        return Response.json({
            success: true,
            ticketHolder: {
                name: user?.name,
                email: user?.email,
            },
        });
    } catch (e) {
        console.error("Scanner error:", e);
        return Response.json({
            success: false,
            errorMessage: "Error scanning ticket. Please try again.",
        }, { status: 500 });
    }
}
