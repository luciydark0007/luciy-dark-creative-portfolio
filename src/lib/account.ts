import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Json, TablesInsert } from "@/integrations/supabase/types";

const AccountContext = createContext<{ user: User | null; ready: boolean }>({ user: null, ready: false });

export function AccountProvider({ children, onChange }: { children: ReactNode; onChange: (event: string) => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    let revision = 0;
    const refresh = async () => {
      const current = ++revision;
      const { data } = await supabase.auth.getUser();
      if (active && revision === current) { setUser(data.user); setReady(true); }
    };
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") { revision++; setUser(null); setReady(true); onChange(event); return; }
      if (!["INITIAL_SESSION", "SIGNED_IN", "USER_UPDATED", "PASSWORD_RECOVERY"].includes(event)) return;
      queueMicrotask(() => { void refresh().then(() => { if (active && event !== "INITIAL_SESSION") onChange(event); }); });
    });
    void refresh();
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [onChange]);
  return createElement(AccountContext.Provider, { value: { user, ready } }, children);
}

export function useUser() { return useContext(AccountContext); }

export async function loadUserField(userId: string, field: "portfolio" | "chat"): Promise<unknown> {
  const { data, error } = await supabase.from("user_data").select(field).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return (data as Record<string, unknown> | null)?.[field] ?? null;
}

export async function saveUserField(userId: string, field: "portfolio" | "chat", value: unknown) {
  const row: TablesInsert<"user_data"> = field === "portfolio"
    ? { user_id: userId, portfolio: value as Json, updated_at: new Date().toISOString() }
    : { user_id: userId, chat: value as Json, updated_at: new Date().toISOString() };
  const { error } = await supabase.from("user_data").upsert(row, { onConflict: "user_id" });
  if (error) { console.error(error); return false; }
  return true;
}

export function useAccountField<T>(field: "portfolio" | "chat", key: string, initial: T, valid: (value: unknown) => value is T) {
  const { user, ready } = useUser();
  const scope = user?.id ?? "guest";
  const [state, setState] = useState<{ scope: string; value: T } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    let active = true;
    setState(null); setError(null);
    const load = async () => {
      try {
        const value: unknown = user ? await loadUserField(user.id, field) : JSON.parse(localStorage.getItem(key) ?? "null");
        if (active) setState({ scope, value: valid(value) ? value : initial });
      } catch {
        if (active) setError("Your saved data could not be loaded. Please refresh to try again.");
      }
    };
    void load();
    return () => { active = false; };
  }, [ready, scope, field, key]);
  const loaded = ready && state?.scope === scope;
  const save = async (value: T) => {
    if (!loaded) return false;
    try {
      if (user) { if (!await saveUserField(user.id, field, value)) throw new Error("save failed"); }
      else localStorage.setItem(key, JSON.stringify(value));
      setState({ scope, value }); setError(null); return true;
    } catch { setError("Your changes could not be saved. Please try again."); return false; }
  };
  return { value: loaded && state ? state.value : initial, loaded, error, save };
}
