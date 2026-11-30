"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/primitives";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="py-40">
      <Container className="text-center">
        <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-warn">Something went wrong</p>
        <h1 className="display-md mx-auto mt-5 max-w-xl">We couldn&apos;t load this page.</h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] text-fg-subtle">Please try again. If the problem continues, contact support.</p>
        {error.digest && <p className="mt-3 font-mono text-[11px] text-fg-faint">Reference: {error.digest}</p>}
        <Button onClick={reset} size="lg" className="mt-8">
          <RotateCcw className="size-4" /> Try again
        </Button>
      </Container>
    </section>
  );
}
