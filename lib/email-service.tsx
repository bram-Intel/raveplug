import TicketQRCodeEmail from "@/app/api/email/_components/ticket-qr-code";
import { Resend } from "resend";
import generateQRCodeImage from "./generate-image";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendTicketQRCode({
  email,
  eventId,
  userId,
  ticketId,
  eventName,
  eventDate,
  eventVenue,
  purchaseId,
}: {
  email: string;
  eventId: string;
  userId: string;
  ticketId: string;
  eventName: string;
  eventDate: string;
  eventVenue: string;
  purchaseId: string;
}) {
  // Generate QR code data
  const qrCodeData = JSON.stringify({
    purchaseId,
    userId,
    ticketId,
    eventId,
    status: "valid",
  });

  const qrCodeImage = await generateQRCodeImage(qrCodeData);
  const b64 = qrCodeImage.replace(/^data:image\/(png|jpeg);base64,/, "");

  try {
    const { data, error } = await resend.emails.send({
      from: "support@raveplugng.com",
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
      console.error("Error sending QR code email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send QR code email:", error);
    return { success: false, error };
  }
}
