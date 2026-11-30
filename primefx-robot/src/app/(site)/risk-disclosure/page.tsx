import type { Metadata } from "next";
import { LegalDocument } from "@/components/layout/legal-document";
import { buildMetadata } from "@/lib/seo";
import { riskWarning, site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Risk Disclosure",
  description:
    "The risks of trading gold and other leveraged products with an automated Expert Advisor, including market, leverage, execution, technical and prop-firm risks.",
  path: "/risk-disclosure",
});

export default function RiskDisclosurePage() {
  return (
    <LegalDocument
      title="Risk Disclosure"
      path="/risk-disclosure"
      updated="2026-11-29"
      intro={<p>{riskWarning}</p>}
      sections={[
        {
          id: "leverage",
          title: "Leveraged trading",
          body: (
            <p>
              Gold (XAUUSD) is usually traded as a leveraged CFD or spot contract. Leverage magnifies both gains and losses: a
              small price move can produce a large change in your account. Depending on your broker and jurisdiction, losses can
              exceed your deposit.
            </p>
          ),
        },
        {
          id: "automation",
          title: "Automated trading does not remove risk",
          body: (
            <p>
              PrimeFX Robot executes a predefined strategy without emotion, but it cannot predict the market. Losing trades,
              losing streaks and drawdowns are normal. A stop-loss limits the planned loss on a trade; it does not guarantee
              the actual loss.
            </p>
          ),
        },
        {
          id: "execution",
          title: "Execution, spreads and gaps",
          body: (
            <p>
              Spreads can widen sharply around news and at session opens. Orders may fill at worse prices than requested
              (slippage), and prices can gap over stop-loss levels — for example over a weekend — causing larger losses than
              planned. Broker conditions differ and directly affect results.
            </p>
          ),
        },
        {
          id: "technical",
          title: "Technical risks",
          body: (
            <p>
              An EA only operates while its MetaTrader 5 terminal runs and is connected. VPS outages, internet failures,
              platform updates, broker server issues or incorrect settings can stop trading, prevent trade management or cause
              unexpected behaviour. You should monitor your account regularly.
            </p>
          ),
        },
        {
          id: "performance",
          title: "Past performance",
          body: (
            <p>
              Performance figures, including results verified by third parties such as Myfxbook, describe the past on specific
              accounts with specific brokers and settings. They are not a reliable indicator of future results, and your results
              will differ.
            </p>
          ),
        },
        {
          id: "prop",
          title: "Prop firm accounts",
          body: (
            <p>
              Prop firms set their own rules, which can change. Breaching any rule can end an evaluation or funded account. We do
              not guarantee compatibility with any firm or the passing of any evaluation.
            </p>
          ),
        },
        {
          id: "advice",
          title: "No investment advice",
          body: (
            <p>
              {site.company.legalName} provides software and technical services, not personal investment advice, and is not
              authorised or regulated by the UK Financial Conduct Authority as an investment firm. If you are unsure whether
              trading is suitable for you, seek independent advice from a qualified professional.
            </p>
          ),
        },
      ]}
    />
  );
}
