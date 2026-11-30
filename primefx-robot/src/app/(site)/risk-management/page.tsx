import type { Metadata } from "next";
import { Ban, Gauge, Layers, ShieldCheck, Target, UserCog } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { RiskSection } from "@/components/sections/risk-section";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Risk Management & XAUUSD Position Size Calculator",
  description:
    "Free XAUUSD lot size calculator with broker contract and tick-value settings, plus how PrimeFX Robot's fixed stops and single position contain risk.",
  path: "/risk-management",
  keywords: ["XAUUSD lot size calculator", "gold position size calculator", "risk per trade calculator"],
});

const builtIn = [
  { icon: ShieldCheck, title: "Stop-loss on every order", body: "Sent with the order itself — never added later, never removed." },
  { icon: Target, title: "1:2 target structure", body: "Take-profit at twice the stop distance on every trade." },
  { icon: Layers, title: "One position at a time", body: "Exposure never stacks across multiple open XAUUSD trades." },
  { icon: Ban, title: "No martingale or grid", body: "Position size never escalates to chase a recovery." },
];

const youControl = [
  { icon: Gauge, title: "Risk per trade", body: "Choose a fixed lot or a percentage of balance per trade." },
  { icon: UserCog, title: "Account & broker", body: "You pick the broker, account type and leverage — the EA adapts to the symbol specification." },
];

const streaks = [3, 5, 8, 10];
const risks = [0.5, 1, 2];
const dd = (r: number, n: number) => (1 - (1 - r / 100) ** n) * 100;
const recovery = [5, 10, 20, 30, 50].map((d) => ({ d, need: (d / (100 - d)) * 100 }));

export default function RiskManagementPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Risk management", href: "/risk-management" }]}
        eyebrow="Risk management"
        title={
          <>
            Risk is decided <span className="text-gradient-brand">before the trade.</span>
          </>
        }
        lede="PrimeFX Robot contains risk structurally — fixed stops, a single position and no recovery logic — and leaves the most important setting, how much you risk, in your hands."
      />

      <RiskSection />

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Built-in controls" title="What the robot enforces." />
              <ul className="mt-10 grid gap-4 sm:grid-cols-2">
                {builtIn.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="rounded-[12px] border border-line bg-surface-1 p-6">
                    <Icon className="size-5 text-brand-300" />
                    <p className="mt-4 text-[15.5px] font-medium text-fg">{title}</p>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-fg-subtle">{body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="Your settings" title="What you decide." />
              <ul className="mt-10 space-y-4">
                {youControl.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-4 rounded-[12px] border border-brand-300/25 bg-brand-950/40 p-6">
                    <Icon className="mt-0.5 size-5 shrink-0 text-brand-200" />
                    <div>
                      <p className="text-[15.5px] font-medium text-fg">{title}</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-fg-subtle">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="The maths of drawdown"
            title="Why risk per trade matters most."
            description="Every strategy has losing streaks. These tables show pure arithmetic — not PrimeFX Robot results — for consecutive losses at different risk settings, and the gain needed to recover a drawdown."
            align="split"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            <div className="overflow-x-auto rounded-[12px] border border-line-strong lg:col-span-7">
              <table className="w-full min-w-[480px] text-left text-[14px]">
                <caption className="px-6 pt-5 text-left text-[13px] font-medium text-fg">Account drawdown after consecutive losses</caption>
                <thead className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-faint">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-normal">Losses in a row</th>
                    {risks.map((r) => (
                      <th key={r} scope="col" className="px-6 py-4 font-normal">
                        {r}% risk
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {streaks.map((n) => (
                    <tr key={n}>
                      <th scope="row" className="px-6 py-3.5 font-mono font-normal text-fg">
                        {n}
                      </th>
                      {risks.map((r) => (
                        <td key={r} className="tabular px-6 py-3.5 font-mono text-fg-muted">
                          −{dd(r, n).toFixed(2)}%
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="overflow-x-auto rounded-[12px] border border-line-strong lg:col-span-5">
              <table className="w-full min-w-[300px] text-left text-[14px]">
                <caption className="px-6 pt-5 text-left text-[13px] font-medium text-fg">Gain required to recover</caption>
                <thead className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-faint">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-normal">Drawdown</th>
                    <th scope="col" className="px-6 py-4 font-normal">Needed to recover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recovery.map(({ d, need }) => (
                    <tr key={d}>
                      <th scope="row" className="px-6 py-3.5 font-mono font-normal text-fg">
                        −{d}%
                      </th>
                      <td className="tabular px-6 py-3.5 font-mono text-fg-muted">+{need.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Settled on a risk level?"
        body="Our team will configure PrimeFX Robot with the lot size or risk percentage you choose, and confirm it with you before activation."
      />
    </>
  );
}
