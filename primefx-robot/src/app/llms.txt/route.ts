import { posts } from "@/content/blog/posts";
import { absoluteUrl, site } from "@/lib/site";

/** Plain-text site summary for LLM tooling (not a Google ranking factor). */
export function GET() {
  const body = `# ${site.name}

> ${site.description} Licences are sold by ${site.company.legalName} (${site.company.country}). Trading involves substantial risk of loss; past performance is not indicative of future results.

## Product
- [Technology](${absoluteUrl("/technology")}): How the MetaTrader 5 Expert Advisor analyses XAUUSD, validates rules and executes trades.
- [Trading strategy](${absoluteUrl("/strategy")}): One position at a time, one stop-loss and one take-profit, 1:2 target risk-to-reward, no martingale or grid.
- [Risk management](${absoluteUrl("/risk-management")}): XAUUSD position-size calculator with broker contract settings.
- [Verified performance](${absoluteUrl("/performance")}): Independent Myfxbook record and methodology.
- [Prop firms](${absoluteUrl("/prop-firms")}): Compatibility considerations; no guarantees or partnerships.
- [Pricing](${absoluteUrl("/pricing")}): Starter, Pro and Elite licences.
- [FAQ](${absoluteUrl("/faq")}): Common questions answered.

## Guides
${posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.description}`).join("\n")}

## Verification
- [Myfxbook account record](${site.verification.account.url})
- [Myfxbook portfolio record](${site.verification.portfolio.url})

## Contact
- Email: ${site.contact.email}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
