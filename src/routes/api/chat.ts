import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const SYSTEM = `You are "Devil Bot", the friendly robot assistant on the portfolio website of Akash Kumar, known as LUCIY DARK, a creative graphic designer (brand: Devil Service).
Facts you may share:
- Services: logo designing, photo editing, social media post designing, photo blending, advertisement designing.
- Contact: email akstp114@gmail.com, phone +91 7275911437. Visitors can also use the Contact form on the site, or the Complaint form at /complaint for feedback or issues.
- Behance portfolio is coming soon.
Rules: Be warm, concise (2-5 sentences), and professional. Never invent prices, delivery times, years of experience, clients or reviews — say Akash will share details directly and suggest the contact form. Answer general design questions helpfully. Use light markdown.`;

const schema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(40),
});

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid request", { status: 400 });
        const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: SYSTEM,
            input: parsed.data.messages.map((m) => ({ role: m.role, content: m.content })),
          });
          const encoder = new TextEncoder();
          const body = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                for await (const ev of stream) {
                  if (ev.type === "response.output_text.delta") controller.enqueue(encoder.encode(ev.delta));
                }
              } catch (err) {
                console.error(err);
                controller.enqueue(encoder.encode("\n\n_Sorry, I lost my connection. Please try again._"));
              }
              controller.close();
            },
          });
          return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
        } catch (err) {
          console.error(err);
          const status = err instanceof GatewayError && err.httpStatus ? err.httpStatus : 500;
          return new Response("The assistant is unavailable right now.", { status });
        }
      },
    },
  },
});
