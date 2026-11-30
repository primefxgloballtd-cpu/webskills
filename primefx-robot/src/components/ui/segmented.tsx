"use client";

import * as React from "react";
import { ToggleGroup } from "radix-ui";
import { cn } from "@/lib/utils";

/** Accessible segmented control (single selection) built on Radix ToggleGroup. */
export function Segmented<T extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
  size = "md",
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: React.ReactNode; disabled?: boolean }[];
  label: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(v) => v && onValueChange(v as T)}
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-[8px] border border-line bg-surface-1 p-0.5",
        className,
      )}
    >
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          className={cn(
            "rounded-[6px] font-mono uppercase tracking-[0.08em] text-fg-subtle transition-colors hover:text-fg disabled:opacity-40 data-[state=on]:bg-surface-4 data-[state=on]:text-fg data-[state=on]:shadow-[inset_0_0_0_1px_rgb(210_208_217/0.14)]",
            size === "sm" ? "px-2.5 py-1 text-[10.5px]" : "px-3 py-1.5 text-[11px]",
          )}
        >
          {o.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
