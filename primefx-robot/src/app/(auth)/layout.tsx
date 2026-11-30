import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { HeroTerminal } from "@/components/viz/hero-terminal";
import { riskWarning } from "@/lib/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg">
            <ArrowLeft className="size-4" /> Back to site
          </Link>
        </div>
        <main id="main" className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>
        <p className="mx-auto max-w-lg text-center text-[11px] leading-relaxed text-fg-faint">{riskWarning}</p>
      </div>
      <aside
        aria-hidden
        className="relative hidden overflow-hidden border-l border-line bg-surface-1 lg:flex lg:flex-col lg:justify-center lg:px-14"
      >
        <div className="absolute inset-0 bg-grid opacity-60 mask-radial" />
        <div className="absolute left-1/2 top-1/3 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-brand-700/25 blur-[120px]" />
        <div className="relative">
          <p className="eyebrow">Client portal</p>
          <p className="display-md mt-4 max-w-md">Your licences, accounts and support — in one secure place.</p>
          <HeroTerminal className="mt-12 max-w-[560px]" />
        </div>
      </aside>
    </div>
  );
}
