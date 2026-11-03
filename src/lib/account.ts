import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setUser(s?.user ?? null); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  return { user, ready };
}

export async function loadUserField(userId: string, field: "portfolio" | "chat"): Promise<unknown> {
  const { data, error } = await supabase.from("user_data").select(field).eq("user_id", userId).maybeSingle();
  if (error) { console.error(error); return null; }
  return (data as Record<string, unknown> | null)?.[field] ?? null;
}

export async function saveUserField(userId: string, field: "portfolio" | "chat", value: unknown) {
  const row = field === "portfolio"
    ? { user_id: userId, portfolio: value as Json, updated_at: new Date().toISOString() }
    : { user_id: userId, chat: value as Json, updated_at: new Date().toISOString() };
  const { error } = await supabase.from("user_data").upsert(row, { onConflict: "user_id" });
  if (error) { console.error(error); return false; }
  return true;
}
