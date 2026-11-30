export type Faq = { id: string; question: string; answer: string; category: "product" | "setup" | "risk" | "billing" };

/**
 * Plain-text answers so they can be rendered on the page AND emitted verbatim
 * as FAQPage structured data (visible text must match the schema).
 */
export const faqs: Faq[] = [
  {
    id: "what-is-primefx-robot",
    category: "product",
    question: "What is PrimeFX Robot?",
    answer:
      "PrimeFX Robot is an Expert Advisor (EA) — trading software that runs inside MetaTrader 5 and trades gold (XAUUSD) automatically. It follows a predefined, rules-based strategy: every trade is placed with one stop-loss and one take-profit, targeting a 1:2 risk-to-reward ratio, and position size follows the risk settings you choose. It does not use martingale or grid techniques and holds one position at a time. Our technical team handles installation and configuration with you.",
  },
  {
    id: "how-does-automated-trading-work",
    category: "product",
    question: "How does automated trading work?",
    answer:
      "Once installed on a MetaTrader 5 terminal connected to your broker account, the EA monitors XAUUSD and evaluates its predefined entry conditions. When every condition is met it sends an order with the stop-loss and take-profit attached, and the position then runs until one of those levels is reached. Because an EA only operates while its terminal is open and connected, most clients run it on a VPS so it can work throughout the trading week.",
  },
  {
    id: "mt4-or-mt5",
    category: "setup",
    question: "Does it support MT4 or MT5?",
    answer:
      "PrimeFX Robot is built for MetaTrader 5, and installation support is provided for MT5 accounts. If your broker only offers MetaTrader 4, contact us before purchasing so we can confirm what is available for your setup.",
  },
  {
    id: "instruments",
    category: "product",
    question: "Which instruments does the robot trade?",
    answer:
      "Gold against the US dollar (XAUUSD) only. The strategy was designed around gold's behaviour, so it is not intended to run on other symbols. Brokers sometimes name the instrument differently — for example GOLD or XAUUSD.m — and we configure the correct symbol for your broker during setup.",
  },
  {
    id: "starting-balance",
    category: "risk",
    question: "What is the recommended starting balance?",
    answer:
      "There is no single figure that suits every account. The practical minimum depends on your broker's smallest lot size (usually 0.01), the stop-loss distance and the percentage you are willing to risk per trade. If even the minimum lot would risk more than your chosen percentage, the balance is too small for that risk setting. Use the risk calculator to check, and we will confirm a suitable lot size with you before activation.",
  },
  {
    id: "risk-per-trade",
    category: "risk",
    question: "What is the recommended risk per trade?",
    answer:
      "That is your decision, and it should only ever involve money you can afford to lose. Many disciplined traders keep risk per trade between 0.5% and 2% of their balance, so that a run of losing trades — which every strategy experiences — does not cause an outsized drawdown. Prop-firm accounts often need lower settings to stay inside daily loss limits. We will walk through the options with you during setup.",
  },
  {
    id: "martingale-grid",
    category: "risk",
    question: "Does PrimeFX Robot use martingale or grid trading?",
    answer:
      "No. PrimeFX Robot never increases position size to recover a loss (martingale), and it never opens stacked, averaging or recovery orders (grid). It holds one position at a time, and each trade has a single predefined stop-loss and take-profit.",
  },
  {
    id: "vps-required",
    category: "setup",
    question: "Is a VPS required?",
    answer:
      "It is strongly recommended. An EA only trades while its MetaTrader 5 terminal is running and connected, and a Virtual Private Server keeps the terminal online through the trading week without relying on your own computer or home internet. The Elite plan includes six months of VPS hosting.",
  },
  {
    id: "own-vps",
    category: "setup",
    question: "Can I use my own VPS?",
    answer:
      "Yes. Any reliable Windows VPS that can run MetaTrader 5 is suitable — ideally one located close to your broker's trade servers to keep execution latency low. Our team will review the setup with you during installation.",
  },
  {
    id: "prop-firms",
    category: "risk",
    question: "Is it compatible with prop firms?",
    answer:
      "PrimeFX Robot's fixed stop-loss, single-position approach and configurable risk make it worth considering for prop-firm accounts, but compatibility depends entirely on each firm's current rules. Some firms restrict EAs, third-party software, news trading or identical trades across accounts. Always read your firm's terms before running any EA. We do not guarantee that a challenge or evaluation will be passed, and we have no official partnership with any prop firm.",
  },
  {
    id: "multiple-accounts",
    category: "billing",
    question: "Can I connect multiple trading accounts?",
    answer:
      "Yes, on the Elite licence, which lets you connect up to three trading accounts. Starter and Pro licences are for a single trading account. If you need more accounts, contact us to discuss options.",
  },
  {
    id: "verify-performance",
    category: "product",
    question: "How can I verify historical performance?",
    answer:
      "PrimeFX Robot's trading is tracked on Myfxbook, an independent third-party analytics platform that reads results directly from the trading account. Use the Verify on Myfxbook links on our Performance page to see the full record — growth, drawdown, trade history and verification status — on Myfxbook itself. Past performance does not guarantee future results.",
  },
  {
    id: "can-it-lose",
    category: "risk",
    question: "Can the robot experience losses?",
    answer:
      "Yes. Every trading strategy has losing trades and losing periods, and PrimeFX Robot is no exception. Each trade has a predefined stop-loss that limits the planned loss, but spreads, slippage and price gaps can cause a loss to exceed the planned amount. Only trade with capital you can afford to lose.",
  },
  {
    id: "installation-included",
    category: "setup",
    question: "Is installation included?",
    answer:
      "Yes. Installation assistance and initial configuration are included with every plan. After purchase, our technical team helps you connect your MetaTrader 5 account, set up the EA on a VPS and confirm your lot size and risk settings before activation.",
  },
  {
    id: "refund-policy",
    category: "billing",
    question: "What is the refund policy?",
    answer:
      "PrimeFX Robot licences are digital products supplied immediately after purchase, so payments are non-refundable except where the law requires otherwise. If you were charged in error or charged twice, contact us and we will correct it. The full refund policy explains the details, including how to raise a billing issue.",
  },
];
