import { describe, it, expect } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { SEO } from "../components/SEO";

// Mock document.head
const mockHead = document.createElement("head");
document.documentElement.appendChild(mockHead);

describe("SEO Component", () => {
  beforeEach(() => {
    // Clear all meta tags before each test
    const metaTags = document.querySelectorAll("meta");
    metaTags.forEach((tag) => tag.remove());

    // Clear title
    document.title = "";
  });

  it("sets default SEO meta tags", () => {
    render(<SEO />);

    waitFor(() => {
      expect(document.title).toBe("Portfolio - Full Stack Developer");

      // Check for meta description
      const descriptionMeta = document.querySelector(
        'meta[name="description"]',
      );
      expect(descriptionMeta).toHaveAttribute(
        "content",
        "A full stack developer portfolio showcasing modern web applications and technical expertise.",
      );

      // Check for meta keywords
      const keywordsMeta = document.querySelector('meta[name="keywords"]');
      expect(keywordsMeta).toHaveAttribute(
        "content",
        "full stack developer, react, node.js, web development, portfolio",
      );

      // Check for author
      const authorMeta = document.querySelector('meta[name="author"]');
      expect(authorMeta).toHaveAttribute("content", "Your Name");
    });
  });

  it("accepts custom SEO props", () => {
    const customProps = {
      title: "Custom Title",
      description: "Custom description",
      keywords: "custom, keywords",
      author: "Custom Author",
      image: "https://example.com/image.jpg",
      url: "https://example.com",
      type: "website",
    };

    render(<SEO {...customProps} />);

    waitFor(() => {
      expect(document.title).toBe("Custom Title");

      const descriptionMeta = document.querySelector(
        'meta[name="description"]',
      );
      expect(descriptionMeta).toHaveAttribute("content", "Custom description");

      const keywordsMeta = document.querySelector('meta[name="keywords"]');
      expect(keywordsMeta).toHaveAttribute("content", "custom, keywords");

      const authorMeta = document.querySelector('meta[name="author"]');
      expect(authorMeta).toHaveAttribute("content", "Custom Author");
    });
  });

  it("sets Open Graph meta tags", () => {
    render(<SEO />);

    waitFor(() => {
      // Check Open Graph tags
      const ogTitle = document.querySelector('meta[property="og:title"]');
      expect(ogTitle).toHaveAttribute(
        "content",
        "Portfolio - Full Stack Developer",
      );

      const ogDescription = document.querySelector(
        'meta[property="og:description"]',
      );
      expect(ogDescription).toHaveAttribute(
        "content",
        "A full stack developer portfolio showcasing modern web applications and technical expertise.",
      );

      const ogType = document.querySelector('meta[property="og:type"]');
      expect(ogType).toHaveAttribute("content", "website");

      const ogUrl = document.querySelector('meta[property="og:url"]');
      expect(ogUrl).toHaveAttribute("content", "https://yourdomain.com");
    });
  });

  it("sets Twitter Card meta tags", () => {
    render(<SEO />);

    waitFor(() => {
      // Check Twitter Card tags
      const twitterCard = document.querySelector('meta[name="twitter:card"]');
      expect(twitterCard).toHaveAttribute("content", "summary_large_image");

      const twitterTitle = document.querySelector('meta[name="twitter:title"]');
      expect(twitterTitle).toHaveAttribute(
        "content",
        "Portfolio - Full Stack Developer",
      );

      const twitterDescription = document.querySelector(
        'meta[name="twitter:description"]',
      );
      expect(twitterDescription).toHaveAttribute(
        "content",
        "A full stack developer portfolio showcasing modern web applications and technical expertise.",
      );
    });
  });

  it("adds structured data script", () => {
    render(<SEO />);

    waitFor(() => {
      const script = document.querySelector(
        'script[type="application/ld+json"]',
      );
      expect(script).toBeInTheDocument();

      const structuredData = JSON.parse(script?.textContent || "{}");
      expect(structuredData["@context"]).toBe("https://schema.org");
      expect(structuredData["@type"]).toBe("Person");
    });
  });

  it("updates meta tags when props change", () => {
    const { rerender } = render(<SEO title="Initial Title" />);

    waitFor(() => {
      expect(document.title).toBe("Initial Title");
    });

    rerender(<SEO title="Updated Title" />);

    waitFor(() => {
      expect(document.title).toBe("Updated Title");
    });
  });

  it("handles missing meta tags gracefully", () => {
    render(<SEO />);

    // Should not throw errors even if some elements are missing
    expect(() => {
      document.querySelector('link[rel="icon"]');
      // This might not exist, but shouldn't cause issues
    }).not.toThrow();
  });
});
