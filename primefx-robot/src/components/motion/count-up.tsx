"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

/**
 * Renders the final value on the server (crawlers and no-JS users see the real
 * number). When the element scrolls into view for the first time, it counts up.
 */
export function CountUp({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.4,
  className,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const fmt = (v: number) => `${prefix}${v.toFixed(decimals)}${suffix}`;
    const rect = node.getBoundingClientRect();
    // Already visible on load: keep the final value, no animation.
    if (rect.top < window.innerHeight && rect.bottom > 0) return;
    node.textContent = fmt(0);
    let controls: ReturnType<typeof animate> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        controls = animate(0, to, {
          duration,
          ease: [0.16, 1, 0.3, 1],
          onUpdate: (v) => {
            node.textContent = fmt(v);
          },
        });
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      controls?.stop();
      node.textContent = fmt(to);
    };
  }, [to, decimals, prefix, suffix, duration, reduced]);

  return (
    <span ref={ref} className={className}>
      {`${prefix}${to.toFixed(decimals)}${suffix}`}
    </span>
  );
}
