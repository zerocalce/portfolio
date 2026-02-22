import { useEffect } from "react";

declare const gtag: (...args: any[]) => void;

interface PerformanceMetrics {
  TTFB?: number;
  FCP?: number;
  LCP?: number;
  FID?: number;
  CLS?: number;
}

interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

interface PerformanceEventTiming extends PerformanceEntry {
  processingStart: number;
}

export const PerformanceMonitor = () => {
  useEffect(() => {
    if ("PerformanceObserver" in window) {
      const metrics: PerformanceMetrics = {};

      // Monitor Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        metrics.LCP = lastEntry.startTime;
        console.log("LCP:", lastEntry.startTime, "ms");
      });
      lcpObserver.observe({ entryTypes: ["largest-contentful-paint"] });

      // Monitor First Input Delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstInput = entries[0] as PerformanceEventTiming;
        metrics.FID = firstInput.processingStart - firstInput.startTime;
        console.log("FID:", metrics.FID, "ms");
      });
      fidObserver.observe({ entryTypes: ["first-input"] });

      // Monitor Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as LayoutShift).hadRecentInput) {
            clsValue += (entry as LayoutShift).value;
          }
        }
        metrics.CLS = clsValue;
        console.log("CLS:", clsValue);
      });
      clsObserver.observe({ entryTypes: ["layout-shift"] });

      // Monitor Navigation Timing
      window.addEventListener("load", () => {
        setTimeout(() => {
          const navigation = performance.getEntriesByType(
            "navigation",
          )[0] as PerformanceNavigationTiming;
          if (navigation) {
            metrics.TTFB = navigation.responseStart - navigation.fetchStart;
            console.log("TTFB:", metrics.TTFB, "ms");
          }

          // Monitor First Contentful Paint (FCP)
          const paint = performance.getEntriesByType("paint");
          const fcp = paint.find(
            (entry) => entry.name === "first-contentful-paint",
          );
          if (fcp) {
            metrics.FCP = fcp.startTime;
            console.log("FCP:", fcp.startTime, "ms");
          }

          // Log all metrics
          console.log("Performance Metrics:", metrics);

          // Send to analytics (you can replace this with your analytics service)
          if (Object.keys(metrics).length > 0) {
            // Example: send to Google Analytics
            if (typeof gtag !== "undefined") {
              gtag("event", "page_performance", metrics);
            }
          }
        }, 0);
      });

      // Cleanup function
      return () => {
        lcpObserver.disconnect();
        fidObserver.disconnect();
        clsObserver.disconnect();
      };
    }
  }, []);

  return null;
};
