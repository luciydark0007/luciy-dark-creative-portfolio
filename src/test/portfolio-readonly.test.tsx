import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PortfolioGallery } from "@/components/PortfolioGallery";

describe("public portfolio gallery", () => {
  it("shows projects without visitor upload, edit, or delete controls", () => {
    const { container } = render(<PortfolioGallery />);

    expect(screen.getByRole("button", { name: "View Logo Design 01" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add photos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Edit / })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Delete / })).not.toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(container.querySelector("form")).toBeNull();
  });

  it("still lets visitors filter and preview projects", () => {
    render(<PortfolioGallery />);

    fireEvent.click(screen.getByRole("button", { name: "Photo Editing", exact: true }));
    expect(screen.getByRole("button", { name: "View Photo Editing 01" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View Logo Design 01" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "View Photo Editing 01" }));
    expect(screen.getByRole("dialog", { name: "Photo Editing 01" })).toBeInTheDocument();
  });
});