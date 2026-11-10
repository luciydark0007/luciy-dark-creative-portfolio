import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
  dur: 26 + (i % 9) * 6,
  delay: -(i * 2.4),
  dx: ((i % 5) - 2) * 26,
  tone: i % 4 === 0 ? "text-electric" : i % 4 === 1 ? "text-crimson" : "text-violet",
  tw: 0.4 + (i % 4) * 0.15,
}));

/** Dark purple-to-black studio backdrop: faint geometry, drifting glow particles, grain. */
export function StudioBackground() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = root.current;
    if (!el) return;
    const move = (e: MouseEvent) => {
      el.style.setProperty("--mx", `${e.clientX}px`);
      el.style.setProperty("--my", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      className="studio-base pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* geometry */}
      <div className="studio-grid absolute inset-0" />
      <div className="studio-floor absolute inset-x-[-30%] bottom-0 h-[46vh]" />
      <div className="studio-rings animate-spin-slow absolute -right-56 top-[16%] h-[46rem] w-[46rem] rounded-full" />
      <div className="absolute -left-28 top-24 h-72 w-72 rotate-45 border border-foreground/5" />
      <div className="absolute left-[12%] top-[58%] h-40 w-40 rounded-full border border-violet/10" />
      <div className="absolute bottom-[22%] right-[16%] h-24 w-24 rotate-12 border border-electric/10" />
      <div className="absolute left-6 top-6 h-10 w-10 border-l border-t border-foreground/10" />
      <div className="absolute right-6 top-6 h-10 w-10 border-r border-t border-foreground/10" />
      <div className="absolute bottom-6 left-6 h-10 w-10 border-b border-l border-foreground/10" />
      <div className="absolute bottom-6 right-6 h-10 w-10 border-b border-r border-foreground/10" />

      {/* ambient light */}
      <div className="animate-floaty absolute -left-40 top-10 h-[32rem] w-[32rem] rounded-full bg-crimson/15 blur-[130px]" />
      <div className="animate-floaty absolute right-[-10rem] top-1/3 h-[28rem] w-[28rem] rounded-full bg-violet/20 blur-[130px] [animation-delay:-4s]" />
      <div className="animate-floaty absolute bottom-[-8rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-electric/12 blur-[130px] [animation-delay:-8s]" />
      <div className="studio-spot absolute inset-0" />
      <div className="animate-sheen absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-foreground/5 to-transparent" />

      {/* glowing particles */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className={cn("animate-drift glow-dot absolute bottom-0 rounded-full bg-current opacity-0", p.tone)}
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              "--dx": `${p.dx}px`,
              "--tw": p.tw,
            } as CSSProperties
          }
        />
      ))}

      <div className="studio-vignette absolute inset-0" />
      <div className="studio-grain absolute inset-0" />
    </div>
  );
}
