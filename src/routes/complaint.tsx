import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMPLAINT_CATEGORIES, complaintSchema, type Complaint } from "@/lib/complaint-schema";
import { submitComplaint } from "@/lib/complaints.functions";

export const Route = createFileRoute("/complaint")({
  head: () => ({
    meta: [
      { title: "Submit Feedback or a Complaint — Luciy Dark" },
      { name: "description", content: "Share feedback or raise an issue with Akash Kumar (Luciy Dark). Every submission is stored securely and reviewed personally." },
      { property: "og:title", content: "Feedback & Complaints — Luciy Dark" },
      { property: "og:description", content: "Raise an issue or share feedback about a design project with Luciy Dark." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ComplaintPage,
});

const empty: Complaint = { name: "", email: "", category: "service", subject: "", message: "" };
const field = "w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-ring";

function ComplaintPage() {
  const submit = useServerFn(submitComplaint);
  const [form, setForm] = useState<Complaint>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Complaint, string>>>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");
  const [ref, setRef] = useState("");

  const set = (k: keyof Complaint) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setFail("");
    const r = complaintSchema.safeParse(form);
    if (!r.success) {
      const errs: typeof errors = {};
      for (const i of r.error.issues) errs[i.path[0] as keyof Complaint] ??= i.message;
      setErrors(errs); return;
    }
    setErrors({}); setBusy(true);
    try { const res = await submit({ data: r.data }); setRef(res.reference); setForm(empty); }
    catch { setFail("Could not send your complaint. Please try again."); }
    finally { setBusy(false); }
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-16">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to portfolio</Link>
      <h1 className="mt-6 font-display text-4xl font-extrabold">Feedback & <span className="text-gradient">Complaints</span></h1>
      <p className="mt-3 text-muted-foreground">Something not right? Tell me what happened and I'll personally review it and reply by email.</p>
      <div className="glass mt-8 rounded-2xl p-6 md:p-8">
        {ref ? (
          <div className="py-8 text-center" role="status">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 font-display text-2xl font-bold">Complaint received</h2>
            <p className="mt-2 text-muted-foreground">Your reference number is <strong className="text-foreground">#{ref}</strong>. Keep it for follow-ups.</p>
            <Button className="mt-6" variant="outline" onClick={() => setRef("")}>Submit another</Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <F label="Your name" err={errors.name}><input className={field} value={form.name} onChange={set("name")} maxLength={100} /></F>
              <F label="Email" err={errors.email}><input type="email" className={field} value={form.email} onChange={set("email")} maxLength={255} /></F>
            </div>
            <F label="Category" err={errors.category}>
              <select className={field} value={form.category} onChange={set("category")}>
                {COMPLAINT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </F>
            <F label="Subject" err={errors.subject}><input className={field} value={form.subject} onChange={set("subject")} maxLength={150} /></F>
            <F label="Describe the issue" err={errors.message}><textarea rows={6} className={field} value={form.message} onChange={set("message")} maxLength={3000} /></F>
            {fail && <p className="text-sm text-destructive" role="alert">{fail}</p>}
            <Button type="submit" disabled={busy} className="w-full bg-brand" size="lg">{busy ? "Submitting…" : "Submit complaint"}</Button>
            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Stored securely — only Akash can read submissions.</p>
          </form>
        )}
      </div>
    </main>
  );
}

function F({ label, err, children }: { label: string; err?: string | undefined; children: React.ReactNode }) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>{children}
      {err && <span className="block text-xs text-destructive">{err}</span>}
    </label>
  );
}
