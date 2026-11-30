"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// Animation features are fetched after hydration instead of shipping in the main bundle.
const loadFeatures = () => import("@/lib/motion-features").then((m) => m.default);

/**
 * Loads the lightweight `domAnimation` feature bundle lazily and makes every
 * animation honour the user's OS-level "reduce motion" preference.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
