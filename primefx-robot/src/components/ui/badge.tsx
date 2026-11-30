import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[5px] border px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase leading-[1.5] tracking-[0.12em]",
  {
    variants: {
      tone: {
        neutral: "border-line-strong bg-white/[0.03] text-fg-subtle",
        brand: "border-brand-300/30 bg-brand-600/15 text-brand-200",
        up: "border-up/30 bg-up/10 text-up",
        down: "border-down/30 bg-down/10 text-down",
        warn: "border-warn/30 bg-warn/10 text-warn",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export function StatusDot({ tone = "up", pulse = true, className }: { tone?: "up" | "down" | "warn" | "brand"; pulse?: boolean; className?: string }) {
  const color = { up: "bg-up", down: "bg-down", warn: "bg-warn", brand: "bg-brand-300" }[tone];
  return (
    <span aria-hidden className={cn("relative inline-flex size-1.5", className)}>
      {pulse && <span className={cn("absolute inset-0 rounded-full opacity-60 animate-pulse-dot", color)} />}
      <span className={cn("relative inline-flex size-1.5 rounded-full", color)} />
    </span>
  );
}
