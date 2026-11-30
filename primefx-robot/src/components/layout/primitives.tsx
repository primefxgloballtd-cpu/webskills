import * as React from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-5 sm:px-8", className)} {...props} />;
}

/** Eyebrow label with an optional section index, e.g. "03 — Technology". */
export function Eyebrow({
  index,
  children,
  className,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("eyebrow flex items-center gap-2.5", className)}>
      <span aria-hidden className="inline-block size-1.5 rounded-[1px] bg-brand-300" />
      {index && <span className="text-fg-faint">{index}</span>}
      {index && <span aria-hidden className="h-px w-5 bg-line-strong" />}
      <span>{children}</span>
    </p>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = "left",
  className,
  as: Heading = "h2",
  children,
}: {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center" | "split";
  className?: string;
  as?: "h1" | "h2";
  children?: React.ReactNode;
}) {
  if (align === "split") {
    return (
      <div className={cn("grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
        <div className="lg:col-span-7">
          {eyebrow && <Eyebrow index={index}>{eyebrow}</Eyebrow>}
          <Heading className="display-lg mt-5">{title}</Heading>
        </div>
        <div className="lg:col-span-5">
          {description && <p className="lede">{description}</p>}
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl", className)}>
      {eyebrow && (
        <Eyebrow index={index} className={align === "center" ? "justify-center" : undefined}>
          {eyebrow}
        </Eyebrow>
      )}
      <Heading className="display-lg mt-5">{title}</Heading>
      {description && <p className={cn("lede mt-5", align === "center" && "mx-auto max-w-2xl")}>{description}</p>}
      {children}
    </div>
  );
}

/** Engineering-drawing style crosshair marks for panel corners. */
export function CornerMarks({ className }: { className?: string }) {
  const mark = "absolute size-2.5 border-brand-300/50";
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <span className={cn(mark, "-left-px -top-px border-l border-t")} />
      <span className={cn(mark, "-right-px -top-px border-r border-t")} />
      <span className={cn(mark, "-bottom-px -left-px border-b border-l")} />
      <span className={cn(mark, "-bottom-px -right-px border-b border-r")} />
    </span>
  );
}

/** A hairline section divider with a coordinate label. */
export function Rule({ label, className }: { label?: string; className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center gap-4", className)}>
      <span className="h-px flex-1 bg-line" />
      {label && <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-faint">{label}</span>}
      <span className="h-px w-10 bg-line" />
    </div>
  );
}

export function Disclaimer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 text-[12.5px] leading-relaxed text-fg-faint", className)}>
      <svg aria-hidden viewBox="0 0 16 16" className="mt-[3px] size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 7.2v4M8 4.9v.2" strokeLinecap="round" />
      </svg>
      <span>{children}</span>
    </p>
  );
}
