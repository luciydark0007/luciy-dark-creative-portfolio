import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useUser } from "@/lib/account";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Luciy Dark" },
      { name: "description", content: "Sign in or create an account to keep your portfolio edits and chats saved on Luciy Dark." },
      { property: "og:title", content: "Sign in — Luciy Dark" },
      { property: "og:description", content: "Create an account to save your data across visits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const field = "w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-ring";

function AuthPage() {
  const nav = useNavigate();
  const { user } = useUser();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (user) void nav({ to: "/", replace: true });
  }, [nav, user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (mode === "up" && !name.trim()) return setMsg({ ok: false, text: "Please enter a display name." });
    if (password.length < 6) return setMsg({ ok: false, text: "Password must be at least 6 characters." });
    setBusy(true);
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim().slice(0, 60) } } });
      setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Check your email to confirm your account, then sign in." });
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setMsg({ ok: false, text: error.message });
    }
    setBusy(false);
  }

  async function social(provider: "google" | "lovable") {
    setMsg(null);
    setBusy(true);
    try {
      const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (r.error) setMsg({ ok: false, text: "Sign-in failed. Please try again." });
    } catch { setMsg({ ok: false, text: "Sign-in failed. Please try again." }); }
    finally { setBusy(false); }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to portfolio</Link>
      <h1 className="mt-6 font-display text-3xl font-extrabold">{mode === "in" ? "Welcome " : "Create "}<span className="text-gradient">{mode === "in" ? "back" : "account"}</span></h1>
      <p className="mt-2 text-sm text-muted-foreground">Your portfolio edits and chat history are saved to your account.</p>
      <div className="glass mt-6 space-y-4 rounded-2xl p-6">
        <Button variant="outline" disabled={busy} className="w-full" onClick={() => void social("google")}>Continue with Google</Button>
        <Button variant="outline" disabled={busy} className="w-full" onClick={() => void social("lovable")}>Sign in with Lovable</Button>
        <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
        <form onSubmit={submit} className="space-y-3">
          {mode === "up" && <input aria-label="Display name" placeholder="Display name" className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />}
          <input aria-label="Email" type="email" required placeholder="Email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
          <input aria-label="Password" type="password" required placeholder="Password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} />
          {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-primary" : "text-destructive"}`}>{msg.text}</p>}
          <Button type="submit" disabled={busy} className="w-full bg-brand">{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Sign up"}</Button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          {mode === "in" ? "New here? " : "Already have an account? "}
          <Button variant="link" disabled={busy} onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(null); }}>{mode === "in" ? "Create an account" : "Sign in"}</Button>
        </p>
      </div>
    </main>
  );
}
