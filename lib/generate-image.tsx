import { toDataURL } from "qrcode";

export default async function generateQRCodeImage(data: string) {
  try {
    const qrCodeImage = await toDataURL(data, {
      width: 128,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
    });
    return qrCodeImage; // Base64-encoded PNG (e.g., data:image/png;base64,...)
  } catch (err) {
    console.error("QR Code generation error:", err);
    throw err;
  }
}
