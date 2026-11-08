import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { buildPortfolioChatInstructions } from "@/lib/portfolio-info";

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
            instructions: buildPortfolioChatInstructions(),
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
