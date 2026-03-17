"use server";

import { auth } from "@clerk/nextjs/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendBulkEmail({
  emails,
  subject,
  htmlContent,
}: {
  emails: string[];
  subject: string;
  htmlContent: string;
}) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const CHUNK_SIZE = 100;
  let totalSent = 0;
  const errors: string[] = [];

  for (let i = 0; i < emails.length; i += CHUNK_SIZE) {
    const chunk = emails.slice(i, i + CHUNK_SIZE);

    const batch = chunk.map((email) => ({
      from: "Rave-Plug <support@raveplugng.com>",
      to: email,
      subject,
      html: htmlContent,
    }));

    try {
      const { data, error } = await resend.batch.send(batch);

      if (error) {
        errors.push(`Chunk ${Math.floor(i / CHUNK_SIZE) + 1}: ${error.message}`);
      } else {
        totalSent += data?.data?.length ?? chunk.length;
      }
    } catch (err) {
      errors.push(
        `Chunk ${Math.floor(i / CHUNK_SIZE) + 1}: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  }

  return {
    totalSent,
    totalEmails: emails.length,
    errors,
  };
}
