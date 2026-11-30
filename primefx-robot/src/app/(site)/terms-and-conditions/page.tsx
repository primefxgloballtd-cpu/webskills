import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/layout/legal-document";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Terms and Conditions",
  description: "The terms that govern use of the PrimeFX Robot website, software licences, installation services and client dashboard.",
  path: "/terms-and-conditions",
});

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms and Conditions"
      path="/terms-and-conditions"
      updated="2026-11-29"
      intro={
        <p>
          These terms govern your use of this website and your purchase and use of PrimeFX Robot licences and related
          services. By creating an account or making a purchase you agree to them.
        </p>
      }
      sections={[
        {
          id: "about",
          title: "About us",
          body: (
            <p>
              PrimeFX Robot is provided by {site.company.legalName}, a company registered in {site.company.jurisdiction}{" "}
              (&ldquo;PrimeFX&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). Contact: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
            </p>
          ),
        },
        {
          id: "product",
          title: "What PrimeFX Robot is — and is not",
          body: (
            <>
              <p>
                PrimeFX Robot is trading software (an Expert Advisor) for MetaTrader 5 that executes a predefined strategy on
                XAUUSD in an account you control with a broker you choose.
              </p>
              <p>
                We do not provide investment advice, portfolio management or brokerage services, and we never hold or control
                your funds. {site.company.legalName} is not authorised or regulated by the UK Financial Conduct Authority as an
                investment firm. Nothing on this website is a recommendation to buy or sell any financial instrument.
              </p>
            </>
          ),
        },
        {
          id: "eligibility",
          title: "Eligibility",
          body: (
            <p>
              You must be at least 18 and legally able to enter into contracts and trade leveraged products in your country of
              residence. You are responsible for ensuring your use of the software and your broker is lawful where you live.
            </p>
          ),
        },
        {
          id: "licence",
          title: "Your licence",
          body: (
            <>
              <p>
                On payment, we grant you a personal, non-exclusive, non-transferable licence to use PrimeFX Robot for the period
                and number of trading accounts stated in your plan. Lifetime licences last for as long as we continue to provide
                the product.
              </p>
              <p>You must not resell, share, copy, decompile, reverse-engineer or redistribute the software or EA files.</p>
            </>
          ),
        },
        {
          id: "services",
          title: "Installation and support",
          body: (
            <p>
              Installation assistance, configuration and support are provided remotely as described in your plan. You agree to
              give us the non-financial information needed to install the EA (such as your MT5 login number and server) and to
              review and approve the configuration before activation.
            </p>
          ),
        },
        {
          id: "responsibilities",
          title: "Your responsibilities",
          body: (
            <ul>
              <li>Choosing a suitably regulated broker, account type and leverage.</li>
              <li>Choosing your risk per trade and lot size, and only risking money you can afford to lose.</li>
              <li>Keeping your terminal or VPS running and monitoring your account regularly.</li>
              <li>Checking that use of an EA is permitted by your broker or prop firm.</li>
              <li>Keeping your dashboard login secure.</li>
            </ul>
          ),
        },
        {
          id: "no-guarantee",
          title: "No guarantee of results",
          body: (
            <p>
              Trading results depend on market conditions, broker execution, costs and your settings. Past performance, including
              independently verified results, is not a reliable indicator of future results. We do not guarantee any profit, any
              level of performance or the passing of any prop firm evaluation. Please read our{" "}
              <Link href="/risk-disclosure">Risk Disclosure</Link>.
            </p>
          ),
        },
        {
          id: "payments",
          title: "Prices and payment",
          body: (
            <>
              <p>
                Prices are shown in US dollars and may change; the price at checkout applies to your order. Payments are
                processed securely by Stripe. Licences are one-time purchases for the stated period and do not renew
                automatically — you can renew or upgrade from your dashboard.
              </p>
              <p>
                Because licences are digital content supplied immediately, you are asked at checkout to agree to immediate supply
                and to acknowledge that you lose your statutory 14-day right to cancel once supply begins. Refunds are covered by
                our <Link href="/refund-policy">Refund Policy</Link>. Your statutory rights are not affected.
              </p>
            </>
          ),
        },
        {
          id: "availability",
          title: "Availability and changes",
          body: (
            <p>
              We aim to keep the website, dashboard and software available and up to date, but we cannot guarantee uninterrupted
              operation. We may update the software, the website and these terms; material changes to these terms will be
              notified by email or on this page.
            </p>
          ),
        },
        {
          id: "termination",
          title: "Suspension and termination",
          body: (
            <p>
              We may suspend or terminate a licence if you materially breach these terms — for example by sharing or reselling
              the software, or by chargeback fraud. You may stop using the software at any time.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Limitation of liability",
          body: (
            <p>
              To the extent permitted by law, we are not liable for trading losses, loss of profit or opportunity, or indirect
              or consequential loss arising from use of the software or website. Our total liability to you is limited to the
              fees you paid for the licence concerned. Nothing in these terms limits liability that cannot be limited by law,
              including for death or personal injury caused by negligence, or fraud.
            </p>
          ),
        },
        {
          id: "law",
          title: "Governing law",
          body: (
            <p>
              These terms are governed by the laws of England and Wales. The courts of England and Wales have jurisdiction,
              although consumers living elsewhere in the UK may bring proceedings in their local courts.
            </p>
          ),
        },
      ]}
    />
  );
}
