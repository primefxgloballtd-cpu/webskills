"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Renders `fallback` until the element comes within `rootMargin` of the viewport,
 * then mounts `children`. Used to defer heavy, below-the-fold interactive widgets
 * (and, with next/dynamic, their JavaScript) until they are about to be seen.
 */
export function WhenVisible({
  children,
  fallback,
  rootMargin = "600px 0px",
  className,
}: {
  children: React.ReactNode;
  fallback: React.ReactNode;
  rootMargin?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window.IntersectionObserver !== "function") {
      const t = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className={className}>
      {visible ? children : fallback}
    </div>
  );
}

export function ChartSkeleton({ className, label = "Loading interactive chart" }: { className?: string; label?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`panel-raised relative grid place-items-center overflow-hidden ${className ?? ""}`}
    >
      <div aria-hidden className="absolute inset-0 bg-grid-fine opacity-60" />
      <span className="relative font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-faint">Loading chart…</span>
    </div>
  );
}
