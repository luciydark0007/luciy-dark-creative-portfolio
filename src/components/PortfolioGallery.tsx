import { useState } from "react";
import { X } from "lucide-react";
import { DEFAULT_PROJECTS, PORTFOLIO_CATEGORIES, type PortfolioProject } from "@/lib/portfolio";

export function PortfolioGallery() {
  const [filter, setFilter] = useState<string>("All");
  const [view, setView] = useState<PortfolioProject | null>(null);
  const projects = filter === "All" ? DEFAULT_PROJECTS : DEFAULT_PROJECTS.filter((project) => project.cat === filter);

  return (
    <section id="portfolio" className="mx-auto max-w-6xl px-5 py-24">
      <div className="reveal mb-14">
        <div className="mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-muted-foreground">
          <span className="text-gradient font-display font-extrabold">03</span><span className="bg-brand h-px w-10" />Portfolio
        </div>
        <h2 className="text-3xl font-extrabold uppercase leading-tight sm:text-5xl">Selected <span className="text-gradient">projects</span></h2>
      </div>
      <div className="reveal mb-10 flex flex-wrap items-center gap-2">
        {["All", ...PORTFOLIO_CATEGORIES].map((category) => (
          <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)} className={`rounded-full px-5 py-2 text-sm transition ${filter === category ? "bg-brand glow" : "glass hover:bg-foreground/10"}`}>{category}</button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <article key={project.id} className={`group relative aspect-[4/3] overflow-hidden rounded-3xl border border-border text-left animate-in fade-in zoom-in-95 duration-500 ${index % 5 === 0 ? "lg:row-span-2 lg:aspect-auto" : ""}`}>
            {project.img ? (
              <img src={project.img} alt={project.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            ) : (
              <>
                <div className={`absolute inset-0 bg-gradient-to-br ${project.grad ?? "from-crimson to-violet"} opacity-60 transition duration-700 group-hover:scale-110 group-hover:opacity-90`} />
                <div className="absolute inset-0 grid place-items-center font-display text-6xl font-extrabold text-foreground/10">LD</div>
              </>
            )}
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-background/90 via-transparent p-6">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">{project.cat}</span>
              <span className="font-display text-lg font-semibold">{project.title}</span>
            </div>
            <button type="button" aria-label={`View ${project.title}`} onClick={() => setView(project)} className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-2 focus-visible:outline-violet" />
          </article>
        ))}
      </div>
      {view && (
        <div role="dialog" aria-modal="true" aria-labelledby="portfolio-preview-title" className="fixed inset-0 z-[90] grid place-items-center bg-background/80 p-5 backdrop-blur-xl animate-in fade-in" onClick={() => setView(null)}>
          <div className="glass relative w-full max-w-3xl overflow-hidden rounded-3xl animate-in zoom-in-95" onClick={(event) => event.stopPropagation()}>
            {view.img ? (
              <img src={view.img} alt={view.title} className="max-h-[70vh] w-full object-contain" />
            ) : (
              <div className={`grid aspect-video place-items-center bg-gradient-to-br ${view.grad ?? "from-crimson to-violet"}`}><span className="font-display text-7xl font-extrabold text-foreground/20">LD</span></div>
            )}
            <div className="break-words p-6"><p className="text-xs uppercase tracking-widest text-muted-foreground">{view.cat}</p><h3 id="portfolio-preview-title" className="font-display text-2xl font-semibold">{view.title}</h3>{view.description && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{view.description}</p>}</div>
            <button type="button" aria-label="Close" onClick={() => setView(null)} className="glass absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </section>
  );
}