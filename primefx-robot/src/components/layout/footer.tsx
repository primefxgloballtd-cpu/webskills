import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/layout/primitives";
import { footerNav, riskWarning, site } from "@/lib/site";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getUTCFullYear()}</>;
}

export function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M21.94 4.3a1.2 1.2 0 0 0-1.62-1.33L2.9 9.6c-1.06.42-1.05 1.92.02 2.31l4.2 1.53 1.62 5.2c.27.86 1.35 1.12 1.98.47l2.36-2.42 4.33 3.2c.77.57 1.88.15 2.08-.79L21.94 4.3ZM9.62 14.3l-.55 3.34-1.12-3.6 9.66-6.1-7.99 6.36Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-auto border-t border-line bg-surface-1/40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-300/40 to-transparent"
      />
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-5 max-w-sm text-[14.5px] leading-relaxed text-fg-subtle">
              Automated XAUUSD trading software for MetaTrader&nbsp;5 — one stop-loss and one take-profit per trade,
              configurable risk, no martingale and no grid.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 text-[14px]">
              <a
                href={`mailto:${site.contact.email}`}
                className="inline-flex items-center gap-2 text-fg-muted transition-colors hover:text-fg"
              >
                <Mail className="size-4 text-brand-300" />
                {site.contact.email}
              </a>
              <a
                href={site.contact.telegramSupport}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-fg-muted transition-colors hover:text-fg"
              >
                <TelegramIcon className="size-4 text-brand-300" />
                Telegram support
                <ArrowUpRight className="size-3.5 text-fg-faint" />
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {footerNav.map((group) => (
              <div key={group.title}>
                <p className="eyebrow text-fg-faint">{group.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-[14px] text-fg-subtle transition-colors hover:text-fg"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 rounded-[10px] border border-line bg-bg/60 p-5 sm:p-6">
          <p className="eyebrow text-warn/90">Risk warning</p>
          <p className="mt-3 text-[13px] leading-relaxed text-fg-subtle">{riskWarning}</p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-8 text-[12.5px] text-fg-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {site.company.legalName}. PrimeFX is a trading name of {site.company.legalName}, a
            company registered in {site.company.jurisdiction}.
          </p>
          <p className="font-mono uppercase tracking-[0.14em]">MT5 · XAUUSD · Automated</p>
        </div>
      </Container>
    </footer>
  );
}
