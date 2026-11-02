export const PORTFOLIO_CATEGORIES = ["Logo Design", "Photo Editing", "Social Media Posts", "Advertisement Design"] as const;
const GRADIENTS = ["from-crimson to-violet", "from-violet to-electric", "from-electric to-crimson", "from-crimson via-background to-electric"];
export type PortfolioProject = { id: string; cat: string; title: string; img?: string; grad?: string; description?: string };
export const DEFAULT_PROJECTS: PortfolioProject[] = PORTFOLIO_CATEGORIES.flatMap((cat, ci) => Array.from({ length: 5 }, (_, i) => ({ id: `${ci}-${i}`, cat, title: `${cat} ${String(i + 1).padStart(2, "0")}`, grad: GRADIENTS[(ci + i) % 4] ?? "from-crimson to-violet" })));
export function editProject(projects: PortfolioProject[], updated: PortfolioProject) {
  return projects.map((project) => project.id === updated.id ? { ...updated, title: updated.title.trim(), description: updated.description?.trim() ?? "" } : project);
}
export function deleteProject(projects: PortfolioProject[], id: string) {
  return projects.filter((project) => project.id !== id);
}