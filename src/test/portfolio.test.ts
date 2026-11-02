import { describe, expect, it } from "vitest";
import { DEFAULT_PROJECTS, deleteProject, editProject } from "@/lib/portfolio";

describe("portfolio project management", () => {
  it("deletes a default project without deleting other cards", () => {
    const result = deleteProject(DEFAULT_PROJECTS, "0-0");
    expect(result).toHaveLength(19);
    expect(result.some((project) => project.id === "0-0")).toBe(false);
    expect(result.some((project) => project.id === "0-1")).toBe(true);
  });
  it("edits associated details while preserving the project identity", () => {
    const first = DEFAULT_PROJECTS[0];
    if (!first) throw new Error("Missing default project");
    const result = editProject(DEFAULT_PROJECTS, { ...first, title: "New identity", cat: "Photo Editing", description: "Portrait retouch", img: "data:image/jpeg;base64,photo" });
    expect(result[0]).toEqual({ ...first, title: "New identity", cat: "Photo Editing", description: "Portrait retouch", img: "data:image/jpeg;base64,photo" });
    expect(result[1]).toEqual(DEFAULT_PROJECTS[1]);
  });
  it("deletes an uploaded project independently", () => {
    const projects = [...DEFAULT_PROJECTS, { id: "u-1", title: "Portrait", cat: "Photo Editing", img: "photo" }];
    expect(deleteProject(projects, "u-1")).toEqual(DEFAULT_PROJECTS);
  });
});