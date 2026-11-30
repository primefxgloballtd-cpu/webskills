import * as React from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-[8px] border border-line-strong bg-surface-2 px-3.5 text-[15px] text-fg placeholder:text-fg-faint transition-[border-color,box-shadow,background-color] duration-150 hover:border-white/20 focus-visible:border-brand-300/70 focus-visible:bg-surface-3 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-400/20 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-down/60";

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return <input type={type} className={cn(fieldBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-32 py-3 leading-relaxed", className)} {...props} />;
}

export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          fieldBase,
          "h-11 appearance-none pr-10 [&>option]:bg-surface-2 [&>option]:text-fg",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m4 6 4 4 4-4" />
      </svg>
    </div>
  );
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("block text-[13px] font-medium text-fg-muted", className)} {...props} />;
}

export function FieldHint({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("mt-1.5 text-[12.5px] leading-snug text-fg-faint", className)} {...props} />;
}

export function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return <p role="alert" className={cn("mt-1.5 text-[12.5px] leading-snug text-down", className)} {...props} />;
}

export function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-[4px] border border-line-strong bg-surface-2 transition-colors checked:border-brand-400 checked:bg-brand-600 checked:bg-[url(\"data:image/svg+xml,%3Csvg viewBox='0 0 16 16' fill='none' stroke='white' stroke-width='2.2' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='m4 8.5 2.5 2.5L12 5'/%3E%3C/svg%3E\")] bg-center bg-no-repeat focus-visible:outline-2 focus-visible:outline-brand-300",
        className,
      )}
      {...props}
    />
  );
}
