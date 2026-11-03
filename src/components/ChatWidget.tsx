import { useEffect, useRef, useState } from "react";
import { Bot, Send, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { useUser, loadUserField, saveUserField } from "@/lib/account";

type Msg = { role: "user" | "assistant"; content: string };
const KEY = "luciy-chat";
const GREETING: Msg = { role: "assistant", content: "Hi! I'm **Devil Bot** 🤖 — ask me about Akash's design services or how to get in touch." };

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const { user } = useUser();
  useEffect(() => {
    if (!user) return;
    void loadUserField(user.id, "chat").then((v) => { if (Array.isArray(v) && v.length) setMsgs(v as Msg[]); });
  }, [user]);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setMsgs(JSON.parse(s)); } catch { /* ignore */ }
  }, []);
  useEffect(() => { if (open) ta.current?.focus(); }, [open, busy]);

  const save = (m: Msg[]) => { setMsgs(m); try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* ignore */ } if (user) void saveUserField(user.id, "chat", m); };

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next = [...msgs, { role: "user" as const, content: text }];
    save(next); setInput(""); setBusy(true);
    let reply = "";
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next.slice(-30) }) });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader(); const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: reply }]);
      }
      save([...next, { role: "assistant", content: reply || "Sorry, I couldn't answer that." }]);
    } catch {
      save([...next, { role: "assistant", content: "_Sorry, I'm unavailable right now. Please use the contact form._" }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      <button aria-label={open ? "Close chat" : "Open chat"} onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-brand text-foreground shadow-lg glow transition hover:scale-105">
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
      {open && (
        <div role="dialog" aria-label="Devil Bot chat" className="glass fixed bottom-24 right-5 z-50 flex h-[min(560px,75vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border animate-in fade-in slide-in-from-bottom-4">
          <header className="flex items-center gap-3 border-b border-border px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand"><Bot className="h-5 w-5" /></div>
            <div className="flex-1"><p className="font-display text-sm font-bold">Devil Bot</p><p className="text-xs text-muted-foreground">Akash's design assistant</p></div>
            <Button variant="ghost" size="icon-sm" aria-label="New conversation" onClick={() => save([GREETING])}><RotateCcw className="h-4 w-4" /></Button>
          </header>
          <Conversation>
            <ConversationContent className="gap-4">
              {msgs.map((m, i) => (
                <Message key={i} from={m.role}>
                  <MessageContent className="group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                    <MessageResponse>{m.content}</MessageResponse>
                  </MessageContent>
                </Message>
              ))}
              {busy && msgs[msgs.length - 1]?.role === "user" && <Shimmer className="text-sm">Thinking…</Shimmer>}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
          <form className="flex items-end gap-2 border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); void send(); }}>
            <textarea ref={ta} value={input} onChange={(e) => setInput(e.target.value)} rows={1} maxLength={2000}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
              placeholder="Ask about services, contact…" aria-label="Message"
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-border bg-background/60 px-3 py-2 text-sm outline-none focus:border-ring" />
            <Button type="submit" size="icon" aria-label="Send" disabled={busy || !input.trim()} className="shrink-0 rounded-xl bg-brand"><Send className="h-4 w-4" /></Button>
          </form>
        </div>
      )}
    </>
  );
}
