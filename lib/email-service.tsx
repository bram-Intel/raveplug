import TicketQRCodeEmail from "@/app/api/email/_components/ticket-qr-code";
import PayoutNotificationEmail from "@/app/api/email/_components/payout-notification";
import PayoutConfirmationEmail from "@/app/api/email/_components/payout-confirmation";
import { Resend } from "resend";
import generateQRCodeImage from "./generate-image";
import { generateSecureQRCode } from "./qr-security";

const resend = new Resend(process.env.RESEND_API_KEY);

// Retry logic with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  initialDelay = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, attempt);
        console.log(`Retry attempt ${attempt + 1} after ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

export async function sendTicketQRCode({
	email,
	eventName,
	eventDate,
	eventVenue,
	purchaseId,
}: {
	email: string;
	eventName: string;
	eventDate: string;
	eventVenue: string;
	purchaseId: string;
}) {
	// Generate secure signed QR code data
	const qrCodeData = generateSecureQRCode(purchaseId);

	const qrCodeImage = await generateQRCodeImage(qrCodeData);
	const b64 = qrCodeImage.replace(/^data:image\/(png|jpeg);base64,/, "");

	try {
		// Use retry logic
		const result = await retryWithBackoff(async () => {
			const { data, error } = await resend.emails.send({
				from: "Rave-Plug <support@raveplugng.com>",
				to: email,
				subject: `🎫 Your Ticket QR Code - ${eventName}`,
				react: TicketQRCodeEmail({
					email,
					eventName,
					eventDate,
					eventVenue,
					purchaseId,
					qrCodeData,
					qrCodeImage,
				}),
				attachments: [
					{
						filename: "ticket.png",
						content: b64,
					},
				],
			});

			if (error) {
				throw error;
			}

			return { success: true, data };
		}, 3, 1000);

		console.log("Email sent successfully:", result);
		return result;
	} catch (error) {
		console.error("Failed to send QR code email after retries:", error);
		return { success: false, error };
	}
}

export async function sendPayoutNotification({
	payoutId,
	amount,
	requestedAt,
	sellerName,
	sellerEmail,
	sellerId,
	accountName,
	accountNumber,
	bankName,
	recipientCode,
}: {
	payoutId: string;
	amount: number;
	requestedAt: number;
	sellerName: string;
	sellerEmail: string;
	sellerId: string;
	accountName: string;
	accountNumber: string;
	bankName: string;
	recipientCode: string;
}) {
	const requestedAtFormatted = new Date(requestedAt).toLocaleString("en-US", {
		weekday: "long",
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		timeZoneName: "short",
	});

	try {
		// Use retry logic
		const result = await retryWithBackoff(async () => {
			const { data, error } = await resend.emails.send({
				from: "Rave-Plug <support@raveplugng.com>",
				to: ["raveplugng@gmail.com", "idumakelechi@gmail.com"],
				subject: `💰 New Payout Request - ₦${amount.toLocaleString("en-NG")} from ${sellerName}`,
				react: PayoutNotificationEmail({
					payoutId,
					amount,
					requestedAt: requestedAtFormatted,
					sellerName,
					sellerEmail,
					sellerId,
					accountName,
					accountNumber,
					bankName,
					recipientCode,
				}),
			});

			if (error) {
				throw error;
			}

			return { success: true, data };
		}, 3, 1000);

		console.log("Payout notification email sent successfully:", result);
		return result;
	} catch (error) {
		console.error("Failed to send payout notification email after retries:", error);
		return { success: false, error };
	}
}

export async function sendPayoutConfirmation({
	sellerName,
	sellerEmail,
	amount,
	requestedAt,
	accountName,
	accountNumber,
	bankName,
	payoutId,
}: {
	sellerName: string;
	sellerEmail: string;
	amount: number;
	requestedAt: number;
	accountName: string;
	accountNumber: string;
	bankName: string;
	payoutId: string;
}) {
	const requestedAtFormatted = new Date(requestedAt).toLocaleString("en-US", {
		weekday: "long",
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		timeZoneName: "short",
	});

	try {
		// Use retry logic
		const result = await retryWithBackoff(async () => {
			const { data, error } = await resend.emails.send({
				from: "Rave-Plug <support@raveplugng.com>",
				to: sellerEmail,
				subject: `🎉 Payout Request Confirmed - ₦${amount.toLocaleString("en-NG")}`,
				react: PayoutConfirmationEmail({
					sellerName,
					amount,
					requestedAt: requestedAtFormatted,
					accountName,
					accountNumber,
					bankName,
					payoutId,
				}),
			});

			if (error) {
				throw error;
			}

			return { success: true, data };
		}, 3, 1000);

		console.log("Payout confirmation email sent successfully:", result);
		return result;
	} catch (error) {
		console.error("Failed to send payout confirmation email after retries:", error);
		return { success: false, error };
	}
}
