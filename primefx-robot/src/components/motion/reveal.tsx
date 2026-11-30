import { cn } from "@/lib/utils";

type RevealProps = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "li" | "section" | "article";
  /** Kept for API compatibility; scroll-driven reveals are position-based. */
  delay?: number;
};

/**
 * Scroll-linked entrance using CSS scroll-driven animations (animation-timeline: view()).
 * Zero JavaScript; content is always present in the HTML. Browsers without support,
 * and visitors who prefer reduced motion, simply see the content without animation.
 */
export function Reveal({ as = "div", delay, className, children, ...props }: RevealProps) {
  void delay;
  const Comp = as;
  return (
    <Comp className={cn("reveal", className)} {...props}>
      {children}
    </Comp>
  );
}
