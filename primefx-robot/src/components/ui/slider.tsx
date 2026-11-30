"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export function Slider({ className, ...props }: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root
      className={cn("relative flex h-5 w-full touch-none select-none items-center", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-white/10">
        <SliderPrimitive.Range className="absolute h-full bg-gradient-to-r from-brand-600 to-brand-300" />
      </SliderPrimitive.Track>
      {(props.value ?? props.defaultValue ?? [0]).map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={props["aria-label"]}
          className="block size-4 rounded-full border-2 border-brand-300 bg-bg shadow-[0_0_0_4px_rgb(200_121_253/0.12)] transition-[box-shadow,transform] hover:scale-110 focus-visible:outline-none focus-visible:shadow-[0_0_0_6px_rgb(200_121_253/0.3)]"
        />
      ))}
    </SliderPrimitive.Root>
  );
}
