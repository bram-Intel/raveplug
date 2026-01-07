import TicketQRCodeEmail from "@/app/api/email/_components/ticket-qr-code";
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
