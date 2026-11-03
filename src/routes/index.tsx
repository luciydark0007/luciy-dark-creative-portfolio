import { createFileRoute, Link } from "@tanstack/react-router";
import { ChatWidget } from "@/components/ChatWidget";
import { useUser, loadUserField, saveUserField } from "@/lib/account";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  PenTool, ImageIcon, Share2, Layers, Megaphone, BadgePercent, Sparkles, Eye, Zap,
  Lightbulb, Heart, ShieldCheck, Mail, Phone, Menu, X, Camera, ArrowUpRight, Instagram, Linkedin, Send,
  Plus, Trash2, Pencil, Briefcase,
} from "lucide-react";
import profileImg from "@/assets/profile.png.asset.json";
import { Button } from "@/components/ui/button";
import * as Dialog from "@radix-ui/react-dialog";
import { DEFAULT_PROJECTS, PORTFOLIO_CATEGORIES, editProject, deleteProject, type PortfolioProject } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Luciy Dark — Akash Kumar | Graphic Designer" },
      { name: "description", content: "Portfolio of Akash Kumar (Luciy Dark), a creative graphic designer for logos, photo editing, social media posts and ad design." },
      { property: "og:title", content: "Luciy Dark — Akash Kumar | Graphic Designer" },
      { property: "og:description", content: "Turning creative ideas into powerful visual experiences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV = ["Home", "About", "Skills", "Portfolio", "Services", "Contact"];
const EMAIL = "akstp114@gmail.com";
const PHONE = "+91 7275911437";

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let x = 0, y = 0, rx = 0, ry = 0, raf = 0;
    const move = (e: MouseEvent) => { x = e.clientX; y = e.clientY; };
    const tick = () => {
      rx += (x - rx) * 0.15; ry += (y - ry) * 0.15;
      if (dot.current) dot.current.style.transform = `translate(${x - 3}px,${y - 3}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx - 18}px,${ry - 18}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", move); tick();
    dot.current?.classList.remove("hidden"); ring.current?.classList.remove("hidden");
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-1.5 w-1.5 rounded-full bg-foreground" />
      <div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-9 w-9 rounded-full border border-violet/70 mix-blend-screen" />
    </>
  );
}

function Background() {
  const parts = Array.from({ length: 22 }, (_, i) => i);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-floaty absolute -left-40 top-10 h-[32rem] w-[32rem] rounded-full bg-crimson/40 blur-[120px]" />
      <div className="animate-floaty absolute right-[-10rem] top-1/3 h-[28rem] w-[28rem] rounded-full bg-violet/30 blur-[120px] [animation-delay:-4s]" />
      <div className="animate-floaty absolute bottom-[-8rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-electric/25 blur-[120px] [animation-delay:-8s]" />
      {parts.map((i) => (
        <span key={i} className="animate-rise absolute bottom-0 h-1 w-1 rounded-full bg-foreground/60"
          style={{ left: `${(i * 37) % 100}%`, animationDuration: `${14 + (i % 7) * 3}s`, animationDelay: `-${i * 1.3}s` }} />
      ))}
    </div>
  );
}

function AccountButton() {
  const { user, ready } = useUser();
  const [name, setName] = useState("");
  useEffect(() => {
    if (!user) { setName(""); return; }
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle().then(({ data }) => setName(data?.display_name ?? user.email?.split("@")[0] ?? ""));
  }, [user]);
  if (!ready) return null;
  if (!user) return <Link to="/auth" className="rounded-full border border-border px-4 py-2 text-sm transition hover:border-ring">Sign in</Link>;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="hidden max-w-32 truncate text-muted-foreground sm:inline">Hi, {name}</span>
      <button onClick={() => void supabase.auth.signOut()} className="rounded-full border border-border px-4 py-2 transition hover:border-ring">Sign out</button>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "py-3" : "py-5"}`}>
      <nav className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-3 transition-all ${scrolled ? "glass mx-4 md:mx-auto" : ""}`}>
        <a href="#home" className="font-display text-lg font-extrabold tracking-wider">LUCIY<span className="text-gradient"> DARK</span></a>
        <ul className="hidden gap-7 md:flex">
          {NAV.map((n) => (
            <li key={n}><a href={`#${n.toLowerCase()}`} className="group relative text-sm text-muted-foreground transition hover:text-foreground">
              {n}<span className="bg-brand absolute -bottom-1 left-0 h-px w-0 transition-all group-hover:w-full" /></a></li>
          ))}
        </ul>
        <div className="flex items-center gap-3"><AccountButton />
        <a href="#contact" className="bg-brand glow hidden rounded-full px-5 py-2 text-sm font-semibold transition hover:scale-105 md:inline-block">Contact Me</a>
        <button aria-label="Menu" className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div>
      </nav>
      <div className={`glass mx-4 mt-2 overflow-hidden rounded-3xl transition-all duration-500 md:hidden ${open ? "max-h-96 p-5" : "max-h-0 border-0 p-0"}`}>
        {NAV.map((n) => (
          <a key={n} onClick={() => setOpen(false)} href={`#${n.toLowerCase()}`} className="block py-2 font-display text-lg">{n}</a>
        ))}
      </div>
    </header>
  );
}

function SectionHead({ num, kicker, title }: { num: string; kicker: string; title: ReactNode }) {
  return (
    <div className="reveal mb-14">
      <div className="mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-muted-foreground">
        <span className="text-gradient font-display font-extrabold">{num}</span><span className="bg-brand h-px w-10" />{kicker}
      </div>
      <h2 className="text-3xl font-extrabold uppercase leading-tight sm:text-5xl">{title}</h2>
    </div>
  );
}

const ROLES = ["Logo Designer", "Photo Editor", "Visual Storyteller", "Brand Creator"];

function Typewriter() {
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const word = ROLES[idx % ROLES.length] ?? "";
    let i = 0, del = false;
    let t = window.setTimeout(function step() {
      if (!del) {
        i++; setText(word.slice(0, i));
        if (i === word.length) { del = true; t = window.setTimeout(step, 1600); return; }
      } else {
        i--; setText(word.slice(0, i));
        if (i === 0) { setIdx((v) => v + 1); return; }
      }
      t = window.setTimeout(step, del ? 45 : 90);
    }, 300);
    return () => clearTimeout(t);
  }, [idx]);
  return <span className="text-gradient">{text}<span className="animate-pulse text-foreground">|</span></span>;
}

function ProfilePhoto() {
  const [src, setSrc] = useState<string>(profileImg.url);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => { const v = localStorage.getItem("ld-profile"); if (v) setSrc(v); }, []);
  const onFile = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { const v = r.result as string; setSrc(v); try { localStorage.setItem("ld-profile", v); } catch { /* too large */ } };
    r.readAsDataURL(f);
  };
  const tilt = (e: React.MouseEvent) => {
    const el = wrap.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  const reset = () => { if (wrap.current) wrap.current.style.transform = ""; };
  return (
    <div className="relative mx-auto aspect-square w-full max-w-xs sm:max-w-sm">
      <div className="animate-spin-slow absolute -inset-6 rounded-full border border-dashed border-violet/40" />
      <div className="bg-brand absolute -inset-1 rounded-full opacity-70 blur-md" />
      <div ref={wrap} onMouseMove={tilt} onMouseLeave={reset} className="h-full transition-transform duration-300 will-change-transform">
        <label className="glass group relative flex h-full cursor-pointer items-center justify-center overflow-hidden rounded-full bg-background/80">
          <img src={src} alt="Luciy Dark — Devil Service logo" className="h-full w-full object-cover" />
          <span className="glass absolute bottom-6 rounded-full px-4 py-1.5 text-xs opacity-0 transition group-hover:opacity-100">Replace photo</span>
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
      </div>
      <div className="glass animate-floaty absolute -left-4 bottom-10 rounded-2xl px-4 py-3 text-xs"><span className="text-gradient font-display font-bold">Graphic</span><br />Designer</div>
      <div className="glass animate-floaty absolute -right-3 top-8 rounded-2xl px-4 py-3 text-xs [animation-delay:-6s]"><span className="text-gradient font-display font-bold">Creative</span><br />Mind</div>
    </div>
  );
}

const TICKER = ["Logo Design", "Photo Editing", "Social Media Posts", "Advertisement Design", "Photo Blending", "Brand Identity"];

function Hero() {
  return (
    <section id="home" className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-5 pb-28 pt-32 md:grid-cols-[1.2fr_1fr]">
      <div className="absolute inset-x-5 top-24 hidden justify-between text-[10px] uppercase tracking-[0.3em] text-muted-foreground md:flex">
        <span>Luciy Dark</span><span>2026</span><span>Portfolio</span>
      </div>
      <div className="reveal">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.25em]"><Sparkles className="h-3.5 w-3.5 text-violet" /> Luciy Dark</p>
        <h1 className="text-4xl font-extrabold uppercase leading-[1.05] sm:text-6xl lg:text-7xl">Hello, I'm<br /><span className="text-gradient">Akash Kumar</span></h1>
        <p className="mt-5 font-display text-lg text-muted-foreground">Creative <Typewriter /></p>
        <p className="mt-4 max-w-lg text-xl font-semibold">Turning Creative Ideas Into Powerful Visual Experiences.</p>
        <p className="mt-3 max-w-lg text-muted-foreground">I design logos, edit and blend photos, and craft social media and advertising creatives that help brands stand out.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#portfolio" className="bg-brand glow inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition hover:scale-105">Explore My Work <ArrowUpRight className="h-4 w-4" /></a>
          <a href="#contact" className="glow inline-flex items-center gap-2 rounded-full border border-violet/60 bg-violet/10 px-7 py-3.5 font-semibold backdrop-blur transition hover:scale-105 hover:border-violet hover:bg-violet/20">Hire Me <Briefcase className="h-4 w-4" /></a>
          <a href="#contact" className="glass rounded-full px-7 py-3.5 font-semibold transition hover:bg-foreground/10">Contact Me</a>
        </div>
        <div className="mt-10 flex gap-8 sm:gap-12">
          {[["5+", "Design Skills"], ["2026", "Portfolio"], ["100%", "Passion"]].map(([v, l]) => (
            <div key={l}>
              <p className="text-gradient font-display text-2xl font-extrabold sm:text-3xl">{v}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="reveal"><ProfilePhoto /></div>
      <div className="absolute inset-x-0 bottom-0 overflow-hidden border-y border-border py-3">
        <div className="animate-marquee flex w-max whitespace-nowrap font-display text-xs uppercase tracking-[0.3em] text-muted-foreground">
          {[0, 1].map((k) => (
            <span key={k} className="flex items-center">
              {TICKER.map((s) => <span key={s} className="flex items-center gap-8 pr-8">{s}<Sparkles className="h-3 w-3 text-violet" /></span>)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  const facts = [["01", "Education", "Intermediate completed · Pursuing graduation at NID"], ["02", "Status", "Fresher — building a strong portfolio"], ["03", "Goal", "Grow into a successful designer & launch my own design studio"]];
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead num="01" kicker="About me" title={<>Designing with <span className="text-gradient">purpose</span></>} />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="reveal space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>I'm <span className="font-semibold text-foreground">Akash Kumar</span>, known creatively as <span className="font-semibold text-foreground">Luciy Dark</span> — a graphic designer driven by a deep passion for visual storytelling.</p>
          <p>I approach every project with creative thinking, turning simple ideas into bold, memorable visuals. I'm a fast learner who keeps exploring new tools, trends and techniques.</p>
          <p>Having completed my intermediate studies, I'm now pursuing graduation at NID while sharpening my graphic design craft every day.</p>
        </div>
        <div className="space-y-4">
          {facts.map(([n, t, d]) => (
            <div key={n} className="reveal glass flex gap-5 rounded-2xl p-6 transition hover:-translate-y-1 hover:glow">
              <span className="text-gradient font-display text-4xl font-extrabold">{n}</span>
              <div><h3 className="font-display font-semibold">{t}</h3><p className="text-sm text-muted-foreground">{d}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const SKILLS = [
  { i: PenTool, t: "Logo Designing", d: "Distinctive marks that capture a brand's identity." },
  { i: ImageIcon, t: "Photo Editing", d: "Retouching, colour grading and clean enhancements." },
  { i: Share2, t: "Social Media Post Designing", d: "Scroll-stopping posts tailored to each platform." },
  { i: Layers, t: "Photo Blending", d: "Creative composites that merge images seamlessly." },
  { i: Megaphone, t: "Advertisement Designing", d: "Persuasive ad creatives built to grab attention." },
];

function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead num="02" kicker="My skills" title={<>What I <span className="text-gradient">create</span></>} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map(({ i: I, t, d }, k) => (
          <div key={t} className="reveal glass group relative overflow-hidden rounded-3xl p-7 transition duration-500 hover:-translate-y-2 hover:glow" style={{ transitionDelay: `${k * 60}ms` }}>
            <div className="bg-brand absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-3xl transition group-hover:opacity-60" />
            <div className="bg-brand mb-6 grid h-14 w-14 place-items-center rounded-2xl transition group-hover:rotate-6 group-hover:scale-110"><I /></div>
            <h3 className="font-display text-lg font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const CATS = PORTFOLIO_CATEGORIES;
type Tile = PortfolioProject;
const PHOTOS_KEY = "luciy-portfolio-photos";
const PROJECTS_KEY = "luciy-portfolio-projects";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}


function Portfolio() {
  const [filter, setFilter] = useState<string>("All");
  const [view, setView] = useState<Tile | null>(null);
  const [projects, setProjects] = useState<Tile[]>(DEFAULT_PROJECTS);
  const [editing, setEditing] = useState<Tile | null>(null);
  const [deleting, setDeleting] = useState<Tile | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { user } = useUser();

  useEffect(() => {
    if (!user) return;
    void loadUserField(user.id, "portfolio").then((v) => {
      if (Array.isArray(v) && v.length) setProjects(v as Tile[]);
      else void saveUserField(user.id, "portfolio", projects);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_KEY);
      const raw = localStorage.getItem(PHOTOS_KEY);
      const parsed: unknown = saved ? JSON.parse(saved) : raw ? [...JSON.parse(raw), ...DEFAULT_PROJECTS] : DEFAULT_PROJECTS;
      if (Array.isArray(parsed) && parsed.every((p) => p && typeof p.id === "string" && typeof p.title === "string" && typeof p.cat === "string")) setProjects(parsed);
    } catch { /* ignore corrupt data */ }
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setView(null);
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);

  const persist = (next: Tile[]) => {
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
      localStorage.removeItem(PHOTOS_KEY);
      setProjects(next);
      if (user) void saveUserField(user.id, "portfolio", next);
      setUploadErr(null);
      return true;
    } catch {
      setUploadErr("Storage is full — try fewer or smaller images.");
      return false;
    }
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const cat = filter === "All" ? "Logo Design" : filter;
    const added: Tile[] = [];
    for (const f of Array.from(files)) {
      try {
        const img = await fileToDataUrl(f);
        added.push({ id: `u-${Date.now()}-${added.length}`, cat, title: f.name.replace(/\.[^.]+$/, "") || "My work", img });
      } catch { /* skip unreadable files */ }
    }
    if (added.length) persist([...projects, ...added]);
  };

  const all = projects;
  const list = filter === "All" ? all : all.filter((p) => p.cat === filter);

  return (
    <section id="portfolio" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead num="03" kicker="Portfolio" title={<>Selected <span className="text-gradient">projects</span></>} />
      <div className="reveal mb-10 flex flex-wrap items-center gap-2">
        {["All", ...CATS].map((c) => (
          <button key={c} onClick={() => setFilter(c)} className={`rounded-full px-5 py-2 text-sm transition ${filter === c ? "bg-brand glow" : "glass hover:bg-foreground/10"}`}>{c}</button>
        ))}
        <button onClick={() => fileRef.current?.click()} className="glass flex items-center gap-2 rounded-full px-5 py-2 text-sm text-violet transition hover:bg-foreground/10 hover:glow">
          <Plus className="h-4 w-4" /> Add photos
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <article key={p.id} className={`group relative aspect-[4/3] overflow-hidden rounded-3xl border border-border text-left animate-in fade-in zoom-in-95 duration-500 ${i % 5 === 0 ? "lg:row-span-2 lg:aspect-auto" : ""}`}>
            {p.img ? (
              <img src={p.img} alt={p.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            ) : (
              <>
                <div className={`absolute inset-0 bg-gradient-to-br ${p.grad} opacity-60 transition duration-700 group-hover:scale-110 group-hover:opacity-90`} />
                <div className="absolute inset-0 grid place-items-center font-display text-6xl font-extrabold text-foreground/10">LD</div>
              </>
            )}
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-background/90 via-transparent p-6">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">{p.cat}</span>
              <span className="font-display text-lg font-semibold">{p.title}</span>
            </div>
            <Button aria-label={`View ${p.title}`} onClick={() => setView(p)} className="absolute inset-0 h-full w-full rounded-3xl" />
            <div className="absolute right-3 top-3 z-10 flex gap-2">
              <Button aria-label={`Edit ${p.title}`} title="Edit project" onClick={() => { setUploadErr(null); setEditing({ ...p }); }} className="glass h-10 w-10 rounded-full"><Pencil className="h-4 w-4" /></Button>
              <Button aria-label={`Delete ${p.title}`} title="Delete project" onClick={() => { setUploadErr(null); setDeleting(p); }} className="glass h-10 w-10 rounded-full text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {uploadErr ?? "Project changes are saved only in this browser."}
      </p>
      <Dialog.Root open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-background/80 backdrop-blur-xl" />
          <Dialog.Content className="glass fixed left-1/2 top-1/2 z-[91] max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg p-6">
            <Dialog.Title className="font-display text-2xl font-semibold">Edit project</Dialog.Title>
            <Dialog.Description className="sr-only">Update project details and photo.</Dialog.Description>
            {editing && <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); if (editing.title.trim() && persist(editProject(projects, editing))) setEditing(null); }}>
              <label className="block text-sm">Title<input autoFocus required maxLength={120} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-2 w-full rounded-lg border border-border bg-background p-3 text-foreground" /></label>
              <label className="block text-sm">Category<select aria-label="Category" value={editing.cat} onChange={(e) => setEditing({ ...editing, cat: e.target.value })} className="mt-2 w-full rounded-lg border border-border bg-background p-3 text-foreground">{CATS.map((cat) => <option key={cat}>{cat}</option>)}</select></label>
              <label className="block text-sm">Description<textarea maxLength={2000} rows={3} value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="mt-2 w-full resize-y rounded-lg border border-border bg-background p-3 text-foreground" /></label>
              {editing.img && <img src={editing.img} alt={editing.title} className="h-36 w-full rounded-lg object-contain" />}
              <label className="block text-sm">Photo<input type="file" accept="image/*" disabled={replacing} className="mt-2 block w-full text-sm" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setReplacing(true); try { const img = await fileToDataUrl(file); setEditing((current) => current ? { ...current, img } : null); } catch { setUploadErr("This image could not be opened. Please choose another."); } finally { setReplacing(false); } }} /></label>
              {uploadErr && <p role="alert" className="text-sm text-destructive">{uploadErr}</p>}
              <div className="flex justify-end gap-3"><Button onClick={() => setEditing(null)} className="glass rounded-lg px-4 py-2">Cancel</Button><Button type="submit" disabled={replacing || !editing.title.trim()} className="bg-brand rounded-lg px-4 py-2">{replacing ? "Loading photo…" : "Save changes"}</Button></div>
            </form>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={Boolean(deleting)} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-background/80 backdrop-blur-xl" />
          <Dialog.Content className="glass fixed left-1/2 top-1/2 z-[91] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg p-6">
            <Dialog.Title className="font-display text-xl font-semibold">Delete project?</Dialog.Title>
            <Dialog.Description className="mt-3 break-words text-sm text-muted-foreground">“{deleting?.title}” will be removed. This cannot be undone.</Dialog.Description>
            {uploadErr && <p role="alert" className="mt-3 text-sm text-destructive">{uploadErr}</p>}
            <div className="mt-6 flex justify-end gap-3"><Button onClick={() => setDeleting(null)} className="glass rounded-lg px-4 py-2">Cancel</Button><Button onClick={() => { if (deleting && persist(deleteProject(projects, deleting.id))) setDeleting(null); }} className="rounded-lg bg-destructive px-4 py-2 text-destructive-foreground">Delete project</Button></div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {view && (
        <div role="dialog" aria-modal className="fixed inset-0 z-[90] grid place-items-center bg-background/80 p-5 backdrop-blur-xl animate-in fade-in" onClick={() => setView(null)}>
          <div className="glass relative w-full max-w-3xl overflow-hidden rounded-3xl animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            {view.img ? (
              <img src={view.img} alt={view.title} className="max-h-[70vh] w-full object-contain" />
            ) : (
              <div className={`grid aspect-video place-items-center bg-gradient-to-br ${view.grad}`}><span className="font-display text-7xl font-extrabold text-foreground/20">LD</span></div>
            )}
            <div className="break-words p-6"><p className="text-xs uppercase tracking-widest text-muted-foreground">{view.cat}</p><h3 className="font-display text-2xl font-semibold">{view.title}</h3>{view.description && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{view.description}</p>}</div>
            <button aria-label="Close" onClick={() => setView(null)} className="glass absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </section>
  );
}

const SERVICES = [
  { i: PenTool, t: "Custom Logo Design", d: "Unique, memorable logos crafted around your brand story." },
  { i: ImageIcon, t: "Professional Photo Editing", d: "Retouching, background cleanup and colour correction." },
  { i: Share2, t: "Social Media Post Design", d: "Consistent, engaging posts for Instagram, Facebook and more." },
  { i: Megaphone, t: "Advertisement Design", d: "Eye-catching ads for print and digital campaigns." },
  { i: BadgePercent, t: "Promotional Ad Design", d: "Offer banners, sale posters and launch creatives." },
];

function Services() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead num="04" kicker="Services" title={<>How I can <span className="text-gradient">help</span></>} />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map(({ i: I, t, d }, k) => (
          <div key={t} className="reveal glass group flex flex-col rounded-3xl p-7 transition duration-500 hover:-translate-y-2 hover:border-violet/50 hover:glow">
            <div className="mb-6 flex items-center justify-between"><I className="h-9 w-9 text-violet transition group-hover:text-electric" /><span className="font-display text-sm text-muted-foreground">0{k + 1}</span></div>
            <h3 className="font-display text-lg font-semibold">{t}</h3>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{d}</p>
            <a href={`#contact`} onClick={() => sessionStorage.setItem("ld-service", t)} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold transition group-hover:gap-3">Inquire now <ArrowUpRight className="h-4 w-4" /></a>
          </div>
        ))}
      </div>
    </section>
  );
}

function Why() {
  const items = [[Lightbulb, "Creative Approach"], [Eye, "Attention to Detail"], [Zap, "Fast Learning"], [Sparkles, "Modern Design Concepts"], [Heart, "Passion for Creativity"], [ShieldCheck, "Commitment to Quality"]] as const;
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead num="05" kicker="Why choose me" title={<>Fresh eyes, <span className="text-gradient">full effort</span></>} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {items.map(([I, t]) => (
          <div key={t} className="reveal glass rounded-2xl p-6 transition hover:bg-foreground/10">
            <I className="mb-4 h-6 w-6 text-electric" /><h3 className="font-display text-sm font-semibold sm:text-base">{t}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}

const SOCIALS = [
  { i: Instagram, l: "Instagram", h: "#" },
  { i: Linkedin, l: "LinkedIn", h: "#" },
  { i: Send, l: "WhatsApp", h: "https://wa.me/917275911437" },
];

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", msg: "" });
  const [err, setErr] = useState("");
  useEffect(() => {
    const onHash = () => { const s = sessionStorage.getItem("ld-service"); if (s) { setForm((f) => ({ ...f, msg: f.msg || `Hi Akash, I'm interested in ${s}.` })); sessionStorage.removeItem("ld-service"); } };
    window.addEventListener("hashchange", onHash); return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim(), email = form.email.trim(), msg = form.msg.trim();
    if (!name || name.length > 100) return setErr("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("Please enter a valid email.");
    if (!msg || msg.length > 2000) return setErr("Please describe your project.");
    setErr(""); setStatus("sending");
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: "service_z9m0uiy", template_id: "template_872mi6r", user_id: "ilimmXWBCyLlHwEUO",
          template_params: { name, from_name: name, email, from_email: email, reply_to: email, message: msg, title: `Project inquiry from ${name}` },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setStatus("sent"); setForm({ name: "", email: "", msg: "" });
    } catch {
      setStatus("idle"); setErr("Couldn't send your message. Please try again or email me directly.");
    }
  };
  const input = "w-full rounded-xl border border-input bg-background/40 px-4 py-3 outline-none transition focus:border-violet focus:glow";
  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead num="06" kicker="Contact" title={<>Let's build <span className="text-gradient">something bold</span></>} />
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <div className="reveal space-y-4">
          <a href={`mailto:${EMAIL}`} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:glow"><Mail className="text-violet" /><span className="min-w-0 truncate">{EMAIL}</span></a>
          <a href="tel:+917275911437" className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:glow"><Phone className="text-electric" />{PHONE}</a>
          <div className="glass flex items-center gap-4 rounded-2xl p-5 text-muted-foreground"><span className="font-display font-bold text-foreground">Bē</span>Behance — coming soon</div>
          <div className="flex gap-3 pt-2">
            {SOCIALS.map(({ i: I, l, h }) => (
              <a key={l} href={h} aria-label={l} className="glass grid h-12 w-12 place-items-center rounded-full transition hover:bg-brand hover:scale-110"><I className="h-5 w-5" /></a>
            ))}
          </div>
        </div>
        <form onSubmit={submit} className="reveal glass space-y-4 rounded-3xl p-7" noValidate>
          <input className={input} placeholder="Your name" maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Name" />
          <input className={input} type="email" placeholder="Your email" maxLength={255} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-label="Email" />
          <textarea className={`${input} min-h-36 resize-y`} placeholder="Tell me about your project" maxLength={2000} value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} aria-label="Project description" />
          {err && <p className="text-sm text-destructive">{err}</p>}
          {status === "sent" && <p className="text-sm text-electric">Thank you! Akash will get back to you shortly.</p>}
          <button disabled={status === "sending"} className="bg-brand glow w-full rounded-full py-3.5 font-semibold transition hover:scale-[1.02] disabled:opacity-60">{status === "sending" ? "Sending…" : "Send Message"}</button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3">
        <div><p className="font-display text-2xl font-extrabold">LUCIY <span className="text-gradient">DARK</span></p><p className="mt-2 text-muted-foreground">Creative Vision. Powerful Designs.</p></div>
        <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">{NAV.map((n) => <li key={n}><a href={`#${n.toLowerCase()}`} className="hover:text-foreground">{n}</a></li>)}</ul>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>{EMAIL}</p><p>{PHONE}</p>
          <div className="flex gap-3 pt-2">{SOCIALS.map(({ i: I, l, h }) => <a key={l} href={h} aria-label={l} className="hover:text-foreground"><I className="h-5 w-5" /></a>)}</div>
        </div>
      </div>
      <p className="border-t border-border py-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Luciy Dark — Akash Kumar. All rights reserved. · <Link to="/complaint" className="underline hover:text-foreground">Feedback & complaints</Link></p>
    </footer>
  );
}

function Index() {
  useReveal();
  return (
    <div className="relative animate-in fade-in duration-700">
      <Background /><Cursor /><Nav />
      <main><Hero /><About /><Skills /><Portfolio /><Services /><Why /><Contact /></main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
