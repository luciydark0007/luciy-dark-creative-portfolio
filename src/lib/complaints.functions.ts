import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { complaintSchema } from "./complaint-schema";

export const submitComplaint = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => complaintSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const id = crypto.randomUUID();
    const { error } = await client.from("complaints").insert({ id, ...data });
    if (error) {
      console.error("complaint insert failed", error);
      throw new Error("Could not save your complaint. Please try again.");
    }
    return { reference: id.slice(0, 8).toUpperCase() };
  });
