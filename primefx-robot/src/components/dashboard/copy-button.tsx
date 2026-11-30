"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

/** Shows a masked secret with reveal + copy controls. */
export function SecretValue({ value, masked }: { value: string; masked: string }) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1.5">
      <code className="rounded-[5px] border border-line bg-bg px-2 py-1 font-mono text-[12px] text-fg-muted">{shown ? value : masked}</code>
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        className="grid size-7 place-items-center rounded-[6px] text-fg-subtle hover:bg-white/5 hover:text-fg"
        aria-label={shown ? "Hide licence key" : "Show licence key"}
      >
        {shown ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            /* clipboard unavailable */
          }
        }}
        className="grid size-7 place-items-center rounded-[6px] text-fg-subtle hover:bg-white/5 hover:text-fg"
        aria-label="Copy licence key"
      >
        {copied ? <Check className="size-3.5 text-up" /> : <Copy className="size-3.5" />}
      </button>
    </span>
  );
}
