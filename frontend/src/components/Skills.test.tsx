import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { HTMLAttributes } from "react";
import Skills from "../components/Skills";

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
    h2: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h2 {...props}>{children}</h2>
    ),
  },
}));

describe("Skills Component", () => {
  it("renders skills section with title", () => {
    render(<Skills />);

    expect(screen.getByText(/Technical Skills/i)).toBeInTheDocument();
  });

  it("renders all skill categories", () => {
    render(<Skills />);

    // Check for Frontend skills
    expect(screen.getByText(/Frontend/i)).toBeInTheDocument();
    expect(screen.getByText(/React/i)).toBeInTheDocument();
    expect(screen.getByText(/TypeScript/i)).toBeInTheDocument();

    // Check for Backend skills
    expect(screen.getByText(/Backend/i)).toBeInTheDocument();
    expect(screen.getByText(/Node.js/i)).toBeInTheDocument();
    expect(screen.getByText(/Express/i)).toBeInTheDocument();

    // Check for Database skills
    expect(screen.getByText(/Database/i)).toBeInTheDocument();
    expect(screen.getByText(/MongoDB/i)).toBeInTheDocument();
    expect(screen.getByText(/PostgreSQL/i)).toBeInTheDocument();

    // Check for Tools skills
    expect(screen.getByText(/Tools/i)).toBeInTheDocument();
    expect(screen.getByText(/Git/i)).toBeInTheDocument();
    expect(screen.getByText(/Docker/i)).toBeInTheDocument();
  });

  it("renders skill progress bars", () => {
    render(<Skills />);

    // Check that progress bars are rendered (they should have width styles)
    const progressBars = screen.getAllByRole("progressbar");
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it("displays correct skill levels", () => {
    render(<Skills />);

    // Check that skill percentages are shown (based on current implementation)
    const all90Percent = screen.getAllByText(/90%/i);
    expect(all90Percent.length).toBeGreaterThan(0); // React and Git both have 90%

    const all85Percent = screen.getAllByText(/85%/i);
    expect(all85Percent.length).toBeGreaterThan(0); // TypeScript and Express both have 85%

    const all80Percent = screen.getAllByText(/80%/i);
    expect(all80Percent.length).toBeGreaterThan(0); // Node.js has 80%
  });

  it("renders skills in grid layout", () => {
    render(<Skills />);

    // Check that skills are rendered in a grid layout
    const skillCards = screen.getAllByTestId("skill-card");
    expect(skillCards.length).toBeGreaterThan(0);

    // Check that the grid container exists with correct classes
    const gridContainers = document.querySelectorAll(
      ".grid.grid-cols-1.md\\:grid-cols-2.gap-6",
    );
    expect(gridContainers.length).toBeGreaterThan(0);
  });

  it("applies correct styling to skill cards", () => {
    render(<Skills />);

    const skillCards = screen.getAllByTestId("skill-card");
    skillCards.forEach((card) => {
      expect(card).toHaveClass("space-y-2");
    });
  });

  it("handles dark mode styling", () => {
    render(<Skills />);

    const skillsSection = screen.getByTestId("skills-section");
    expect(skillsSection).toHaveClass("dark:bg-gray-900");
  });
});
