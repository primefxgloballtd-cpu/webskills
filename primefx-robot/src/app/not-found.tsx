import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Container } from "@/components/layout/primitives";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="relative flex flex-1 items-center overflow-hidden py-40">
        <div aria-hidden className="absolute inset-0 -z-10 bg-grid opacity-50 mask-radial" />
        <Container className="text-center">
          <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-brand-200">Error 404 · Position not found</p>
          <h1 className="display-lg mx-auto mt-6 max-w-2xl">This page has been stopped out.</h1>
          <p className="lede mx-auto mt-5 max-w-lg">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/">
                Back to home <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/faq">Read the FAQ</Link>
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
