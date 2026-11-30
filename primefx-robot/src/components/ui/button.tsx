import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-[8px] font-medium tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_0_0_1px_rgb(162_75_220/0.6)] hover:bg-brand-500 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_1px_rgb(200_121_253/0.7),0_10px_34px_-10px_rgb(162_75_220/0.85)]",
        secondary:
          "border border-line-strong bg-white/[0.03] text-fg hover:border-white/25 hover:bg-white/[0.07]",
        ghost: "text-fg-muted hover:bg-white/[0.06] hover:text-fg",
        light: "bg-fg text-bg shadow-[inset_0_-1px_0_rgb(0_0_0/0.12)] hover:bg-white",
        link: "h-auto rounded-none px-0 text-brand-200 underline-offset-4 hover:text-brand-100 hover:underline",
        danger: "border border-down/40 bg-down/10 text-down hover:bg-down/20",
      },
      size: {
        sm: "h-9 px-3.5 text-[13px]",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-[15px]",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
