import type { Metadata } from "next";
import { LegalDocument } from "@/components/layout/legal-document";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Refund Policy & Billing Issues",
  description:
    "PrimeFX Robot refund policy: digital licences are supplied immediately and are non-refundable except where the law requires, with fixes for billing errors.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <LegalDocument
      title="Refund Policy"
      path="/refund-policy"
      updated="2026-11-29"
      intro={
        <p>
          PrimeFX Robot licences are digital products. This policy explains when a refund is available and how to request one.
        </p>
      }
      sections={[
        {
          id: "digital",
          title: "Digital licences",
          body: (
            <p>
              Your licence is issued as soon as payment is confirmed. At checkout you are asked to agree to immediate supply of
              digital content and to acknowledge that your statutory 14-day cancellation right ends once supply begins.
            </p>
          ),
        },
        {
          id: "general-rule",
          title: "General rule",
          body: (
            <p>
              Payments for PrimeFX Robot licences are non-refundable, except where this policy or applicable consumer law
              requires otherwise. Trading losses, market conditions or results that differ from past performance are not grounds
              for a refund.
            </p>
          ),
        },
        {
          id: "when-refunded",
          title: "When we will refund",
          body: (
            <ul>
              <li>You were charged more than once for the same order.</li>
              <li>You were charged an incorrect amount.</li>
              <li>We are unable to provide the licence you paid for.</li>
              <li>Where you are entitled to a remedy under consumer law, for example if the software is faulty and we cannot fix it.</li>
            </ul>
          ),
        },
        {
          id: "how",
          title: "How to request a refund",
          body: (
            <p>
              Email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> within 30 days of the charge, with the email
              address on your account and the order reference from your dashboard&apos;s payment history. We reply within 24 hours
              and aim to resolve requests within 5 business days.
            </p>
          ),
        },
        {
          id: "processing",
          title: "Processing",
          body: (
            <p>
              Approved refunds are returned to the original payment method via Stripe. Banks typically take 5–10 business days to
              show the credit. A refunded licence is deactivated, and any EA files supplied under it must be deleted.
            </p>
          ),
        },
        {
          id: "chargebacks",
          title: "Chargebacks",
          body: (
            <p>
              Please contact us before raising a chargeback — most billing issues are resolved quickly. Licences subject to a
              chargeback may be suspended while it is reviewed.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your statutory rights",
          body: <p>Nothing in this policy affects your statutory rights as a consumer.</p>,
        },
      ]}
    />
  );
}
