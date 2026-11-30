import Link from "next/link";

export type Post = {
  slug: string;
  title: string;
  /** Shorter <title> for search results (the H1 keeps the full title). */
  seoTitle?: string;
  description: string;
  category: "Risk" | "Strategy" | "Education" | "Setup" | "Prop firms";
  published: string;
  updated: string;
  readMins: number;
  keywords: string[];
  toc: { id: string; label: string }[];
  Body: () => React.ReactNode;
};

export const posts: Post[] = [
  {
    slug: "how-to-calculate-xauusd-lot-size",
    title: "How to Calculate Lot Size for Gold (XAUUSD)",
    description:
      "Size XAUUSD positions from your balance, risk per trade and stop-loss distance, step by step, including contract size, tick value and the minimum-lot trap.",
    category: "Risk",
    published: "2026-11-03",
    updated: "2026-11-24",
    readMins: 6,
    keywords: ["XAUUSD lot size", "gold position size", "how to calculate lot size gold"],
    toc: [
      { id: "why", label: "Why lot size matters" },
      { id: "inputs", label: "The four inputs" },
      { id: "formula", label: "The formula" },
      { id: "example", label: "A worked example" },
      { id: "pitfalls", label: "Common pitfalls" },
    ],
    Body: () => (
      <>
        <h2 id="why">Why lot size matters more than entries</h2>
        <p>
          Two traders can take the same gold trade with the same stop-loss and end up with completely different outcomes.
          The difference is position size. Lot size converts a price distance — say, a $5 stop — into money, and therefore
          into a percentage of your account. Get it wrong and a normal losing streak becomes a serious drawdown.
        </p>
        <h2 id="inputs">The four inputs you need</h2>
        <ul>
          <li>
            <strong>Account balance</strong> — the capital the risk percentage applies to.
          </li>
          <li>
            <strong>Risk per trade</strong> — the share of that balance you accept losing if the stop is hit (for example 1%).
          </li>
          <li>
            <strong>Stop-loss distance</strong> — in price units. A stop at 4,150.00 on an entry of 4,155.00 is a $5.00 distance.
          </li>
          <li>
            <strong>Value per $1 move per lot</strong> — from your broker&apos;s contract specification. On a standard 100-ounce
            contract, a $1 move is worth $100 per 1.00 lot.
          </li>
        </ul>
        <p>
          You can find the contract size, tick size and tick value in MetaTrader 5: right-click XAUUSD in Market Watch and
          choose <em>Specification</em>. Value per $1 move equals tick value divided by tick size.
        </p>
        <h2 id="formula">The formula</h2>
        <p>
          <code>lots = (balance × risk%) ÷ (stop distance × value per $1 move)</code>
        </p>
        <p>
          Always round the result <strong>down</strong> to your broker&apos;s lot step. Rounding up quietly increases the risk
          above what you chose.
        </p>
        <h2 id="example">A worked example</h2>
        <p>
          Balance $10,000, risk 1% ($100), stop distance $5.00, standard contract ($100 per $1 move per lot):
        </p>
        <p>
          <code>100 ÷ (5 × 100) = 0.20 lots</code>
        </p>
        <p>
          If the stop is hit, the loss is about $100 plus spread and commission. With a 1:2 take-profit at $10.00, the
          target profit is about $200 before costs.
        </p>
        <h2 id="pitfalls">Common pitfalls</h2>
        <ul>
          <li>
            <strong>The minimum-lot trap.</strong> On small balances, even 0.01 lots can exceed your chosen risk. With $300 and
            a $6 stop, 0.01 lots risks $6 — that&apos;s 2%, not 1%.
          </li>
          <li>
            <strong>Ignoring costs.</strong> Spread and commission are paid on every trade and should be included in the
            sizing.
          </li>
          <li>
            <strong>Assuming every broker is the same.</strong> Some quote gold with three decimals or use smaller contracts.
            Always check the specification.
          </li>
        </ul>
        <p>
          The <Link href="/risk-management#calculator">PrimeFX risk calculator</Link> applies all of this automatically,
          including broker-specific contract settings, spread and commission.
        </p>
      </>
    ),
  },
  {
    slug: "risk-to-reward-ratio-1-2-explained",
    title: "What a 1:2 Risk-to-Reward Ratio Really Means",
    description:
      "How a 1:2 risk-to-reward ratio changes the win rate a strategy needs, why costs matter, and what the ratio can and cannot do for an automated gold strategy.",
    category: "Strategy",
    published: "2026-10-27",
    updated: "2026-11-20",
    readMins: 5,
    keywords: ["1:2 risk reward", "risk to reward ratio explained", "break-even win rate"],
    toc: [
      { id: "definition", label: "The definition" },
      { id: "break-even", label: "Break-even win rate" },
      { id: "costs", label: "Costs move the line" },
      { id: "limits", label: "What it doesn't do" },
    ],
    Body: () => (
      <>
        <h2 id="definition">The definition</h2>
        <p>
          A 1:2 risk-to-reward ratio means the take-profit is twice as far from the entry as the stop-loss. If a trade risks
          $100 (one &ldquo;R&rdquo;), it targets $200 (two R). PrimeFX Robot sets both levels when the order is placed, so the
          ratio is defined before the outcome is known.
        </p>
        <h2 id="break-even">The break-even win rate</h2>
        <p>
          With a fixed ratio, the share of winning trades needed to break even is <code>1 ÷ (1 + reward/risk)</code>. At 1:1
          that is 50%. At 1:2 it falls to roughly 33.3%: one winner pays for two losers.
        </p>
        <p>
          This is the main reason fixed-ratio strategies can tolerate losing streaks better than strategies that take small
          profits and large losses — the maths doesn&apos;t require being right most of the time.
        </p>
        <h2 id="costs">Costs move the line</h2>
        <p>
          Spreads, commission and slippage make wins slightly smaller and losses slightly larger. In practice, the real
          break-even win rate sits a little above the theoretical one. A broker with tight gold spreads matters more for
          strategies with shorter stop distances.
        </p>
        <h2 id="limits">What the ratio does not do</h2>
        <ul>
          <li>It does not guarantee profitability — that depends on the actual win rate over time.</li>
          <li>It does not prevent losing streaks. Even a strategy that wins 40% of the time will sometimes lose many in a row.</li>
          <li>It does not set your risk. Risk per trade is a separate decision about position size.</li>
        </ul>
        <p>
          See how the ratio is applied on a chart in the <Link href="/strategy">strategy overview</Link>, and check real
          outcomes on the <Link href="/performance">verified performance</Link> page.
        </p>
      </>
    ),
  },
  {
    slug: "martingale-vs-grid-ea-explained",
    title: "Martingale and Grid EAs Explained — and Why PrimeFX Robot Uses Neither",
    seoTitle: "Martingale vs Grid EAs Explained",
    description:
      "How martingale and grid Expert Advisors work, why their equity curves can look smooth until they don't, and how a single-position, fixed-stop design differs.",
    category: "Education",
    published: "2026-10-14",
    updated: "2026-11-18",
    readMins: 6,
    keywords: ["martingale EA", "grid EA risk", "no martingale EA", "no grid EA"],
    toc: [
      { id: "martingale", label: "Martingale" },
      { id: "grid", label: "Grid" },
      { id: "smooth-curves", label: "Why the curves look smooth" },
      { id: "alternative", label: "The alternative" },
    ],
    Body: () => (
      <>
        <h2 id="martingale">Martingale: doubling to recover</h2>
        <p>
          A martingale system increases position size after each loss so that the next win recovers everything lost so far.
          After four losses in a row, position size might be sixteen times the original. The method relies on a win arriving
          before the account — or the broker&apos;s margin limits — runs out.
        </p>
        <h2 id="grid">Grid: layering orders</h2>
        <p>
          A grid EA opens additional positions at fixed price intervals as the market moves, often without stop-losses,
          averaging into a move in the expectation of a pullback. In ranging markets this can close baskets of trades in
          profit repeatedly. In a strong trend, exposure keeps growing in the wrong direction.
        </p>
        <h2 id="smooth-curves">Why their equity curves can look smooth</h2>
        <p>
          Both techniques tend to turn many small, frequent gains into one rare, very large loss. Until that loss occurs, a
          balance curve can look remarkably steady. That is why it is important to review <strong>maximum drawdown</strong>{" "}
          and <strong>floating equity</strong>, not just closed-trade growth, when assessing any robot.
        </p>
        <h2 id="alternative">The alternative: one position, one stop</h2>
        <p>PrimeFX Robot takes a different approach:</p>
        <ul>
          <li>Each trade has one stop-loss and one take-profit, set when the order is placed.</li>
          <li>Position size does not change after a loss.</li>
          <li>Only one XAUUSD position is open at a time — no layering or averaging.</li>
        </ul>
        <p>
          This makes the worst case for each trade known in advance. It does not eliminate losses; it stops them from
          compounding through recovery logic. Read more on the <Link href="/technology">technology page</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "ea-vps-setup-checklist",
    title: "Running an Expert Advisor on a VPS: A Practical Checklist",
    seoTitle: "EA VPS Setup: A Practical Checklist",
    description:
      "Why EAs need an always-on terminal, how to choose a Windows VPS for MetaTrader 5, and a checklist for keeping an automated XAUUSD strategy running reliably.",
    category: "Setup",
    published: "2026-09-30",
    updated: "2026-11-15",
    readMins: 5,
    keywords: ["EA VPS", "MT5 VPS setup", "forex VPS for expert advisor"],
    toc: [
      { id: "why-vps", label: "Why a VPS" },
      { id: "choosing", label: "Choosing one" },
      { id: "checklist", label: "Setup checklist" },
      { id: "monitoring", label: "Ongoing monitoring" },
    ],
    Body: () => (
      <>
        <h2 id="why-vps">Why an EA needs a VPS</h2>
        <p>
          An Expert Advisor only runs while its MetaTrader terminal is open and connected to the broker. Close the laptop,
          lose Wi-Fi or let Windows restart for an update, and the EA stops monitoring the market. A Virtual Private Server
          is a remote Windows machine that stays online around the clock.
        </p>
        <h2 id="choosing">Choosing a VPS</h2>
        <ul>
          <li>
            <strong>Location:</strong> close to your broker&apos;s trade servers to keep latency low.
          </li>
          <li>
            <strong>Resources:</strong> one or two MT5 terminals typically need modest CPU and 2–4 GB of RAM.
          </li>
          <li>
            <strong>Reliability:</strong> look for a clear uptime commitment and automatic restarts.
          </li>
        </ul>
        <p>The PrimeFX Elite plan includes six months of VPS hosting, set up by our team.</p>
        <h2 id="checklist">Setup checklist</h2>
        <ol>
          <li>Install MetaTrader 5 from your broker and log in to the trading account.</li>
          <li>Add the EA to the terminal and attach it to an XAUUSD chart.</li>
          <li>
            Enable <em>Algo Trading</em> in the toolbar and allow algorithmic trading in the EA&apos;s settings.
          </li>
          <li>Confirm lot size or risk settings match what you agreed.</li>
          <li>Disable automatic Windows restarts during market hours.</li>
          <li>Check the Experts and Journal tabs for errors after the first market session.</li>
        </ol>
        <h2 id="monitoring">Ongoing monitoring</h2>
        <p>
          Automation does not mean ignoring the account. Check that the terminal is connected, that Algo Trading is still
          enabled, and that results on your verification record match the terminal. PrimeFX clients can see licence and VPS
          status in the <Link href="/dashboard">client dashboard</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "how-to-read-myfxbook",
    title: "How to Read a Myfxbook Report Before Trusting Any Trading Robot",
    seoTitle: "How to Read a Myfxbook Report",
    description:
      "The Myfxbook figures that matter when assessing an Expert Advisor: verification, drawdown, gain vs absolute gain, trade history and the red flags to watch for.",
    category: "Education",
    published: "2026-09-16",
    updated: "2026-11-12",
    readMins: 7,
    keywords: ["how to read Myfxbook", "Myfxbook verified", "EA track record"],
    toc: [
      { id: "verification", label: "Verification first" },
      { id: "growth", label: "Gain vs absolute gain" },
      { id: "drawdown", label: "Drawdown" },
      { id: "history", label: "Trade history" },
      { id: "red-flags", label: "Red flags" },
    ],
    Body: () => (
      <>
        <h2 id="verification">Start with verification</h2>
        <p>
          Myfxbook can verify that a track record comes directly from a broker account and that the account owner has given
          Myfxbook access to the trading history. Look for these verification indicators on the account page before reading
          any performance number.
        </p>
        <h2 id="growth">Gain versus absolute gain</h2>
        <p>
          Myfxbook&apos;s headline <strong>gain</strong> is time-weighted, so deposits and withdrawals don&apos;t distort it.{" "}
          <strong>Absolute gain</strong> compares profit with the total deposited. Large differences between the two usually
          mean money was added or removed at significant moments — worth understanding.
        </p>
        <h2 id="drawdown">Drawdown is the risk number</h2>
        <p>
          Maximum drawdown shows the deepest fall from a peak. A high return with a very deep drawdown tells you the path to
          that return was rough — and that a similar decline could happen again. Compare drawdown with the risk you are
          prepared to take.
        </p>
        <h2 id="history">Read the trade history</h2>
        <ul>
          <li>Are trades closed with stop-losses, or do losers stay open for a long time?</li>
          <li>Does lot size rise after losses (a martingale signature)?</li>
          <li>Are there many positions open at once in the same direction (a grid signature)?</li>
        </ul>
        <h2 id="red-flags">Red flags</h2>
        <ul>
          <li>Very short track records presented as proof of long-term performance.</li>
          <li>Demo accounts presented as live results.</li>
          <li>Equity regularly far below balance, which suggests large floating losses.</li>
        </ul>
        <p>
          PrimeFX Robot&apos;s records are linked from our <Link href="/performance">performance page</Link> so you can apply
          every one of these checks yourself.
        </p>
      </>
    ),
  },
  {
    slug: "prop-firm-ea-rules",
    title: "Using an EA on a Prop Firm Account: The Rules to Check First",
    seoTitle: "Prop Firm EA Rules to Check First",
    description:
      "Daily loss limits, maximum drawdown, EA policies, news and identical-trade rules: what to check before running an Expert Advisor on a prop firm account.",
    category: "Prop firms",
    published: "2026-09-02",
    updated: "2026-11-10",
    readMins: 5,
    keywords: ["prop firm EA rules", "EA prop firm challenge", "funded account expert advisor"],
    toc: [
      { id: "policy", label: "EA policy" },
      { id: "limits", label: "Loss limits" },
      { id: "sizing", label: "Sizing for a challenge" },
      { id: "other", label: "Other rules" },
    ],
    Body: () => (
      <>
        <h2 id="policy">1. Check whether EAs are allowed</h2>
        <p>
          Prop firms differ widely. Some allow any Expert Advisor, some only allow EAs you developed yourself, and some require
          approval. Read the current terms for your exact account type — rules can change between programmes.
        </p>
        <h2 id="limits">2. Know the loss limits</h2>
        <p>
          Most firms set a <strong>daily loss limit</strong> and a <strong>maximum overall drawdown</strong>. Breaching either
          usually ends the account, regardless of what happens next. Find out whether the limits are measured on balance or
          equity, and whether the daily limit resets at a specific time.
        </p>
        <h2 id="sizing">3. Size risk for the worst realistic streak</h2>
        <p>
          With a fixed stop-loss on every trade, the loss per trade is known in advance. Choose a risk per trade that would
          survive a long losing streak without approaching the limits. At 0.5% per trade, ten consecutive losses produce a
          drawdown of roughly 4.9%. Our <Link href="/risk-management">risk management page</Link> shows the arithmetic.
        </p>
        <h2 id="other">4. Read the less obvious rules</h2>
        <ul>
          <li>Restrictions on trading around high-impact news releases.</li>
          <li>Rules against identical trades across many accounts or traders.</li>
          <li>Consistency rules that limit how much of the profit can come from one day.</li>
          <li>Minimum numbers of trading days.</li>
        </ul>
        <p>
          PrimeFX Robot&apos;s single-position, fixed-stop design suits many of these rules, but compatibility always depends
          on your firm. We don&apos;t guarantee challenge results. See our <Link href="/prop-firms">prop firm guide</Link>.
        </p>
      </>
    ),
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug) ?? null;
}
