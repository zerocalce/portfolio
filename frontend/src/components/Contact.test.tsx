import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { HTMLAttributes } from "react";
import Contact from "../components/Contact";

// Mock axios
vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
  },
}));

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
    h2: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h2 {...props}>{children}</h2>
    ),
    p: ({ children, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
      <p {...props}>{children}</p>
    ),
  },
}));

describe("Contact Component", () => {
  it("renders contact form with all fields", () => {
    render(<Contact />);

    expect(screen.getByPlaceholderText(/Your Name/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/your\.email@example\.com/i),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Tell me about your project/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Send Message/i }),
    ).toBeInTheDocument();
  });

  it("shows validation errors for empty form submission", async () => {
    render(<Contact />);

    const submitButton = screen.getByRole("button", { name: /Send Message/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Please fill in all fields/i),
      ).toBeInTheDocument();
    });
  });

  it("validates email format", async () => {
    render(<Contact />);

    const emailInput = screen.getByPlaceholderText(/your\.email@example\.com/i);
    const nameInput = screen.getByPlaceholderText(/Your Name/i);
    const messageInput = screen.getByPlaceholderText(
      /Tell me about your project/i,
    );
    const submitButton = screen.getByRole("button", { name: /Send Message/i });

    // Fill other required fields
    fireEvent.change(nameInput, { target: { value: "John Doe" } });
    fireEvent.change(messageInput, { target: { value: "Test message" } });

    // Enter invalid email
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Please enter a valid email/i),
      ).toBeInTheDocument();
    });
  });

  it("submits form successfully with valid data", async () => {
    const { default: axios } = await import("axios");
    const mockPost = axios.post as ReturnType<typeof vi.fn>;
    mockPost.mockResolvedValue({ data: { success: true } });

    render(<Contact />);

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText(/Your Name/i), {
      target: { value: "John Doe" },
    });
    fireEvent.change(screen.getByPlaceholderText(/your\.email@example\.com/i), {
      target: { value: "john@example.com" },
    });
    fireEvent.change(
      screen.getByPlaceholderText(/Tell me about your project/i),
      {
        target: { value: "This is a test message" },
      },
    );

    // Submit the form
    fireEvent.click(screen.getByRole("button", { name: /Send Message/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Message sent successfully/i),
      ).toBeInTheDocument();
    });
  });

  it("handles form submission errors gracefully", async () => {
    const { default: axios } = await import("axios");
    const mockPost = axios.post as ReturnType<typeof vi.fn>;
    mockPost.mockRejectedValue(new Error("Network error"));

    render(<Contact />);

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText(/Your Name/i), {
      target: { value: "John Doe" },
    });
    fireEvent.change(screen.getByPlaceholderText(/your\.email@example\.com/i), {
      target: { value: "john@example.com" },
    });
    fireEvent.change(
      screen.getByPlaceholderText(/Tell me about your project/i),
      {
        target: { value: "This is a test message" },
      },
    );

    // Submit the form
    fireEvent.click(screen.getByRole("button", { name: /Send Message/i }));

    await waitFor(() => {
      expect(screen.getByText(/Failed to send message/i)).toBeInTheDocument();
    });
  });

  it("resets form after successful submission", async () => {
    const { default: axios } = await import("axios");
    const mockPost = axios.post as ReturnType<typeof vi.fn>;
    mockPost.mockResolvedValue({ data: { success: true } });

    render(<Contact />);

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText(/Your Name/i), {
      target: { value: "John Doe" },
    });
    fireEvent.change(screen.getByPlaceholderText(/your\.email@example\.com/i), {
      target: { value: "john@example.com" },
    });
    fireEvent.change(
      screen.getByPlaceholderText(/Tell me about your project/i),
      {
        target: { value: "This is a test message" },
      },
    );

    // Submit the form
    fireEvent.click(screen.getByRole("button", { name: /Send Message/i }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Your Name/i)).toHaveValue("");
      expect(
        screen.getByPlaceholderText(/your\.email@example\.com/i),
      ).toHaveValue("");
      expect(
        screen.getByPlaceholderText(/Tell me about your project/i),
      ).toHaveValue("");
    });
  });
});
