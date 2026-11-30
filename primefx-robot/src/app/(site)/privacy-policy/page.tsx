import type { Metadata } from "next";
import { LegalDocument } from "@/components/layout/legal-document";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How Primefx Global Ltd collects, uses and protects personal data for PrimeFX Robot customers and website visitors under UK GDPR.",
  path: "/privacy-policy",
});

const email = site.contact.email;

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      path="/privacy-policy"
      updated="2026-11-29"
      intro={
        <p>
          This policy explains how {site.company.legalName} (&ldquo;PrimeFX&rdquo;, &ldquo;we&rdquo;) handles personal data when
          you visit this website, buy a PrimeFX Robot licence or use the client dashboard.
        </p>
      }
      sections={[
        {
          id: "controller",
          title: "Who we are",
          body: (
            <p>
              {site.company.legalName}, a company registered in {site.company.jurisdiction}, is the data controller for the
              personal data described here. Contact us about privacy at <a href={`mailto:${email}`}>{email}</a>.
            </p>
          ),
        },
        {
          id: "data",
          title: "Data we collect",
          body: (
            <ul>
              <li>
                <strong>Account data</strong> — name, email address and password (stored only as a secure hash by our
                authentication provider).
              </li>
              <li>
                <strong>Purchase data</strong> — plan, amount, currency, dates and payment status. Card details are entered on
                Stripe&apos;s secure checkout and are never received or stored by us.
              </li>
              <li>
                <strong>Trading account identifiers</strong> — MetaTrader 5 login number, broker and server name, used to
                install and support the EA. We do not ask you to store trading passwords in the dashboard.
              </li>
              <li>
                <strong>Support data</strong> — messages you send through the contact form, tickets or email.
              </li>
              <li>
                <strong>Technical data</strong> — IP address, browser type and request logs kept by our hosting and
                security providers.
              </li>
            </ul>
          ),
        },
        {
          id: "use",
          title: "How we use it and our lawful bases",
          body: (
            <ul>
              <li>To create your account, issue licences, install the EA and provide support — <em>performance of a contract</em>.</li>
              <li>To keep financial records and meet tax and legal obligations — <em>legal obligation</em>.</li>
              <li>To secure the service, prevent fraud and abuse and improve the website — <em>legitimate interests</em>.</li>
              <li>To send optional marketing, only where you have opted in — <em>consent</em>, which you can withdraw at any time.</li>
            </ul>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <>
              <p>We use carefully selected processors who act on our instructions:</p>
              <ul>
                <li>Stripe — payment processing.</li>
                <li>Supabase — database, authentication and file storage.</li>
                <li>Our website hosting provider — serving the website and application.</li>
                <li>VPS hosting providers — where your plan includes VPS hosting.</li>
              </ul>
              <p>We do not sell personal data. We may disclose data where required by law or to protect our legal rights.</p>
            </>
          ),
        },
        {
          id: "transfers",
          title: "International transfers",
          body: (
            <p>
              Some providers process data outside the UK. Where they do, we rely on adequacy regulations or appropriate
              safeguards such as the UK International Data Transfer Addendum or standard contractual clauses.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <p>
              We keep account and licence data while your account is active. Financial records are kept for six years to meet UK
              tax requirements. Support and contact messages are kept for up to two years after the last interaction, unless
              needed for a legal claim.
            </p>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          body: (
            <p>
              This website uses strictly necessary cookies to keep you signed in to the client dashboard and to protect forms.
              We do not use advertising cookies on this website. If we add optional analytics in future, we will ask for your
              consent first.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <>
              <p>
                Under UK GDPR you can ask to access, correct, delete or restrict your data, object to processing, and receive
                your data in a portable format. Email <a href={`mailto:${email}`}>{email}</a> — we respond within one month.
              </p>
              <p>
                You can also complain to the Information Commissioner&apos;s Office (ico.org.uk), although we would appreciate the
                chance to resolve your concern first.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: (
            <p>
              Data is encrypted in transit, access to customer records is restricted by role, and database rules ensure each
              client can only read their own records. No system is perfectly secure; please use a strong, unique password.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: <p>We will post any changes on this page and update the date above. Significant changes will be notified by email.</p>,
        },
      ]}
    />
  );
}
