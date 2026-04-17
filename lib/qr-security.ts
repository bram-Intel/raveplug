import crypto from "crypto";

/**
 * QR Code Security Utilities
 * Provides HMAC-SHA256 signing and verification for QR codes to prevent forgery
 */

const QR_SECRET = process.env.QR_CODE_SECRET || process.env.PAYSTACK_SECRET_KEY || "default-secret-change-me";

export interface QRCodeData {
  purchaseId: string;
  timestamp: number;
}

export interface SignedQRCodeData extends QRCodeData {
  signature: string;
}

/**
 * Signs QR code data with HMAC-SHA256
 */
export function signQRCode(data: QRCodeData): SignedQRCodeData {
  const dataString = JSON.stringify({
    purchaseId: data.purchaseId,
    timestamp: data.timestamp,
  });

  const signature = crypto
    .createHmac("sha256", QR_SECRET)
    .update(dataString)
    .digest("hex");

  return {
    ...data,
    signature,
  };
}

/**
 * Verifies QR code signature and validates timestamp
 * @param signedData - The signed QR code data to verify
 * @param maxAgeMs - Maximum age of QR code in milliseconds (default: 24 hours)
 * @returns Object with isValid boolean and optional error message
 */
export function verifyQRCode(
  signedData: SignedQRCodeData,
  maxAgeMs: number = 24 * 60 * 60 * 1000
): { isValid: boolean; error?: string } {
  try {
    // Verify timestamp is not too old
    const now = Date.now();
    if (now - signedData.timestamp > maxAgeMs) {
      return {
        isValid: false,
        error: "QR code has expired. Please refresh your ticket.",
      };
    }

    // Verify timestamp is not in the future (clock skew tolerance: 5 minutes)
    if (signedData.timestamp > now + 5 * 60 * 1000) {
      return {
        isValid: false,
        error: "QR code timestamp is invalid.",
      };
    }

    // Recreate the signature
    const dataString = JSON.stringify({
      purchaseId: signedData.purchaseId,
      timestamp: signedData.timestamp,
    });

    const expectedSignature = crypto
      .createHmac("sha256", QR_SECRET)
      .update(dataString)
      .digest("hex");

    // Constant-time comparison to prevent timing attacks
    const isValid = crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(signedData.signature)
    );

    if (!isValid) {
      return {
        isValid: false,
        error: "QR code signature is invalid. This ticket may be forged.",
      };
    }

    return { isValid: true };
  } catch {
    return {
      isValid: false,
      error: "Failed to verify QR code.",
    };
  }
}

/**
 * Generates a secure QR code string for a purchase
 */
export function generateSecureQRCode(purchaseId: string): string {
  const data: QRCodeData = {
    purchaseId,
    timestamp: Date.now(),
  };

  const signedData = signQRCode(data);
  return JSON.stringify(signedData);
}

/** Max age for QR payload at entry: tickets are often emailed weeks before the event. */
export const SCANNER_QR_MAX_AGE_MS = 400 * 24 * 60 * 60 * 1000; // ~400 days

/**
 * Parses and verifies a QR code string
 * @param qrString - The QR code string to parse and verify
 * @param maxAgeMs - Maximum age of the embedded timestamp (scanner uses {@link SCANNER_QR_MAX_AGE_MS})
 */
export function parseAndVerifyQRCode(
  qrString: string,
  maxAgeMs: number = 24 * 60 * 60 * 1000 // 24h default for non-scanner callers
): {
  isValid: boolean;
  data?: QRCodeData;
  error?: string;
} {
  try {
    const parsed = JSON.parse(qrString) as SignedQRCodeData;

    if (!parsed.purchaseId || !parsed.timestamp || !parsed.signature) {
      return {
        isValid: false,
        error: "QR code format is invalid.",
      };
    }

    const verification = verifyQRCode(parsed, maxAgeMs);

    if (!verification.isValid) {
      return {
        isValid: false,
        error: verification.error,
      };
    }

    return {
      isValid: true,
      data: {
        purchaseId: parsed.purchaseId,
        timestamp: parsed.timestamp,
      },
    };
  } catch {
    return {
      isValid: false,
      error: "Failed to parse QR code.",
    };
  }
}
