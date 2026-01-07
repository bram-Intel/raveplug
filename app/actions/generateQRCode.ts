"use server";

import { generateSecureQRCode } from "@/lib/qr-security";

/**
 * Server action to generate a signed QR code for a purchase
 * This must run server-side because it uses Node.js crypto
 */
export async function generateQRCodeAction(purchaseId: string): Promise<string> {
  if (!purchaseId) {
    throw new Error("Purchase ID is required");
  }

  return generateSecureQRCode(purchaseId);
}
