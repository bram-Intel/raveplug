import { auth } from "@clerk/nextjs/server";

const ZAI_API_URL = "https://api.z.ai/api/paas/v4/chat/completions";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { prompt, existingHtml } = await req.json();

  const systemPrompt = `You are an email template designer for Rave Plug, a Nigerian event ticketing platform.
Generate professional HTML email templates with INLINE CSS styles (no external stylesheets).

Branding guidelines:
- Dark theme: background #111827, card background #1f2937
- Primary accent: red (#dc2626, #ef4444)
- Text: white (#ffffff) for headings, light gray (#d1d5db) for body
- Font: Arial, sans-serif
- Include Rave Plug branding in the header
- Use a clean, modern layout with proper spacing
- Make emails mobile-responsive with max-width: 600px centered layout
- Include an unsubscribe link placeholder at the bottom

Return ONLY the HTML code, no markdown code fences or explanations.`;

  const userMessage = existingHtml
    ? `Here is the current email HTML:\n\n${existingHtml}\n\nModify it based on this instruction: ${prompt}`
    : prompt;

  const response = await fetch(ZAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.ZAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "glm-4.7-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      stream: true,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    return new Response(errorText, { status: response.status });
  }

  // Forward the SSE stream, extracting content deltas
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = response.body!.getReader();

      try {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data:")) continue;

            const data = trimmed.slice(5).trim();
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                controller.enqueue(encoder.encode(content));
              }
            } catch {
              // skip malformed chunks
            }
          }
        }
      } catch (err) {
        controller.error(err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
