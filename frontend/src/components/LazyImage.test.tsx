import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { LazyImage } from "../components/LazyImage";

// Map to store callbacks for observed elements
const observers = new Map<Element, IntersectionObserverCallback>();

// Mock IntersectionObserver
class MockIntersectionObserver {
  callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  observe(element: Element) {
    observers.set(element, this.callback);
  }

  unobserve(element: Element) {
    observers.delete(element);
  }

  disconnect() {
    observers.clear();
  }
}

describe("LazyImage Component", () => {
  beforeEach(() => {
    // Replace global IntersectionObserver
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    // Reset observers map
    observers.clear();
  });

  it("renders placeholder initially", () => {
    render(
      <LazyImage
        src="https://example.com/image.jpg"
        alt="Test image"
        placeholder="https://example.com/placeholder.jpg"
      />,
    );

    const img = screen.getByAltText("Test image");
    expect(img).toHaveAttribute("src", "https://example.com/placeholder.jpg");
  });

  it("loads actual image when intersecting", async () => {
    render(
      <LazyImage
        src="https://example.com/image.jpg"
        alt="Test image"
        placeholder="https://example.com/placeholder.jpg"
      />,
    );

    const img = screen.getByAltText("Test image");

    // Simulate intersection
    const entry = {
      target: img,
      isIntersecting: true,
      intersectionRatio: 1,
    } as unknown as IntersectionObserverEntry;

    // Trigger callback using the stored callback for this element
    const callback = observers.get(img);
    if (callback) {
      callback([entry], {} as IntersectionObserver);
    }

    await waitFor(() => {
      expect(img).toHaveAttribute("src", "https://example.com/image.jpg");
    });
  });

  it("applies custom className", () => {
    render(
      <LazyImage
        src="https://example.com/image.jpg"
        alt="Test image"
        className="custom-class"
      />,
    );

    const img = screen.getByAltText("Test image");
    expect(img).toHaveClass("custom-class");
  });

  it("uses default placeholder when not provided", () => {
    render(<LazyImage src="https://example.com/image.jpg" alt="Test image" />);

    const img = screen.getByAltText("Test image");
    expect(img).toHaveAttribute(
      "src",
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNzUgMTI1SDE1MFYxNzVIMTc1VjEyNVoiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTI1MCAxMjVIMjI1VjE3NUgyNTBWMTI1WiIgZmlsbD0iIzlDQTNBRiIvPgo8L3N2Zz4K",
    );
  });

  it("respects custom threshold", () => {
    render(
      <LazyImage
        src="https://example.com/image.jpg"
        alt="Test image"
        threshold={0.5}
      />,
    );

    // Component should render without errors
    expect(screen.getByAltText("Test image")).toBeInTheDocument();
  });

  it("cleans up observer on unmount", () => {
    const { unmount } = render(
      <LazyImage src="https://example.com/image.jpg" alt="Test image" />,
    );

    const img = screen.getByAltText("Test image");
    // Verify observer was registered
    expect(observers.has(img)).toBe(true);

    unmount();

    // Verify observer was cleaned up (unobserved)
    expect(observers.has(img)).toBe(false);
  });

  it("handles missing IntersectionObserver gracefully", () => {
    // Temporarily remove IntersectionObserver
    const originalIO = globalThis.IntersectionObserver;
    vi.stubGlobal("IntersectionObserver", undefined);

    // Should not throw error
    expect(() => {
      render(
        <LazyImage src="https://example.com/image.jpg" alt="Test image" />,
      );
    }).not.toThrow();

    // Restore IntersectionObserver
    if (originalIO) {
      vi.stubGlobal("IntersectionObserver", originalIO);
    } else {
      vi.stubGlobal("IntersectionObserver", undefined);
    }
  });
});
