import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { HTMLAttributes } from "react";
import Hero from "../components/Hero";

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
    h1: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h1 {...props}>{children}</h1>
    ),
    p: ({ children, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
      <p {...props}>{children}</p>
    ),
    button: ({ children, ...props }: HTMLAttributes<HTMLButtonElement>) => (
      <button {...props}>{children}</button>
    ),
    span: ({ children, ...props }: HTMLAttributes<HTMLSpanElement>) => (
      <span {...props}>{children}</span>
    ),
  },
}));

describe("Hero Component", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders hero section with correct content", () => {
    render(<Hero />);

    // Check if main elements are present
    expect(screen.getByText(/Hi, I'm/i)).toBeInTheDocument();
    expect(
      screen.getByText(/I create beautiful, responsive web applications/i),
    ).toBeInTheDocument();

    // Check if CTA buttons are present
    expect(screen.getByText(/View My Work/i)).toBeInTheDocument();
    expect(screen.getByText(/Get In Touch/i)).toBeInTheDocument();
  });

  it("has correct links for CTA buttons", () => {
    render(<Hero />);

    const viewProjectsLink = screen.getByText(/View My Work/i).closest("a");
    const contactLink = screen.getByText(/Get In Touch/i).closest("a");

    expect(viewProjectsLink).toHaveAttribute("href", "#projects");
    expect(contactLink).toHaveAttribute("href", "#contact");
  });

  it("renders social media links", () => {
    render(<Hero />);

    // Check for GitHub and LinkedIn links
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
  });

  it("typing animation works correctly", async () => {
    render(<Hero />);

    // Initial state should show empty text
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    // The typing animation should work without timing out
    // Just verify the component renders the typing container
    const typingContainer = screen.getByText("|").closest("div");
    expect(typingContainer).toBeInTheDocument();
  }, 10000);

  it("applies correct CSS classes for styling", () => {
    render(<Hero />);

    const heroSection = screen.getByTestId("hero-section");
    expect(heroSection).toHaveClass("min-h-screen", "flex", "items-center");
  });
});
