import type { Metadata } from "next";
import { ArrowUpRight, Clock, Mail, Users } from "lucide-react";
import { Container } from "@/components/layout/primitives";
import { PageHero } from "@/components/layout/page-hero";
import { TelegramIcon } from "@/components/layout/footer";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = buildMetadata({
  title: "Contact — Speak With a PrimeFX Robot Expert",
  description:
    "Questions about PrimeFX Robot, installation, VPS setup, prop firms or billing? Contact our team by form, email or Telegram. We reply within 24 hours.",
  path: "/contact",
  keywords: ["PrimeFX contact", "PrimeFX support"],
});

const channels = [
  {
    icon: TelegramIcon,
    title: "Telegram support",
    body: "Fastest for setup questions and live help.",
    href: site.contact.telegramSupport,
    cta: "Start a chat",
    external: true,
  },
  {
    icon: Mail,
    title: "Email",
    body: site.contact.email,
    href: `mailto:${site.contact.email}`,
    cta: "Send an email",
    external: false,
  },
  {
    icon: Users,
    title: "Community",
    body: "Join the PrimeFX Telegram community.",
    href: site.contact.telegramCommunity,
    cta: "Join the channel",
    external: true,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Contact", href: "/contact" }]}
        eyebrow="Contact"
        title={
          <>
            Speak with <span className="text-gradient-brand">an expert.</span>
          </>
        }
        lede="Ask anything before you buy — about installation, VPS hosting, risk settings or whether PrimeFX Robot suits your account. Existing clients can also open tickets from the dashboard."
      />

      <section className="py-16 lg:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="rounded-[14px] border border-line-strong bg-surface-1 p-6 sm:p-9 lg:col-span-7">
              <h2 className="display-md">Send us a message</h2>
              <p className="mt-2 text-[14.5px] text-fg-subtle">All fields are required.</p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>

            <aside className="space-y-4 lg:col-span-5">
              {channels.map(({ icon: Icon, title, body, href, cta, external }) => (
                <a
                  key={title}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-start gap-5 rounded-[12px] border border-line bg-surface-1 p-6 transition-colors hover:border-brand-300/40"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-[9px] border border-line bg-bg text-brand-300">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[15.5px] font-medium text-fg">{title}</span>
                    <span className="mt-1 block text-[14px] text-fg-subtle">{body}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-brand-200">
                      {cta} <ArrowUpRight className="size-3.5" />
                    </span>
                  </span>
                </a>
              ))}
              <div className="flex items-start gap-5 rounded-[12px] border border-line bg-bg p-6">
                <Clock className="mt-0.5 size-5 shrink-0 text-fg-subtle" />
                <div className="text-[14px] leading-relaxed text-fg-subtle">
                  <p className="font-medium text-fg">Response time</p>
                  <p className="mt-1">{site.contact.responseTime}, every day.</p>
                  <p className="mt-4 font-medium text-fg">Company</p>
                  <p className="mt-1">
                    {site.company.legalName}, registered in {site.company.jurisdiction}.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
