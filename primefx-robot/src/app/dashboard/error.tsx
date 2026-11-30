"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-[12px] border border-warn/30 bg-warn/[0.05] p-8 text-center">
      <p className="text-[16px] font-medium text-fg">This section couldn&apos;t be loaded.</p>
      <p className="mt-2 text-[14px] text-fg-subtle">Please try again. If it keeps happening, contact support with the reference below.</p>
      {error.digest && <p className="mt-3 font-mono text-[11px] text-fg-faint">Reference: {error.digest}</p>}
      <Button onClick={reset} className="mt-6">
        <RotateCcw className="size-4" /> Retry
      </Button>
    </div>
  );
}
