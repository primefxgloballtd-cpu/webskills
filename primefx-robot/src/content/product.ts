/**
 * Product facts used across the site. These reflect the PrimeFX Robot
 * specification supplied by PrimeFX — confirm any change here before launch.
 */

export const productFacts = {
  symbol: "XAUUSD",
  platform: "MetaTrader 5",
  targetRiskReward: "1:2",
  stopsPerTrade: "One stop-loss and one take-profit",
  concurrency: "One active trade at a time",
  martingale: false,
  grid: false,
} as const;

export type Spec = {
  id: string;
  value: string;
  /** Animate this many units from zero when the value scrolls into view. */
  countTo?: number;
  suffix?: string;
  prefix?: string;
  label: string;
  detail: string;
};

export const specs: Spec[] = [
  {
    id: "hours",
    value: "24/5",
    countTo: 24,
    suffix: "/5",
    label: "Automated trading",
    detail: "Operates through the trading week whenever its terminal is online.",
  },
  {
    id: "rr",
    value: "1:2",
    countTo: 2,
    prefix: "1:",
    label: "Target risk-to-reward",
    detail: "Each take-profit is set at twice the stop-loss distance.",
  },
  {
    id: "symbol",
    value: "XAUUSD",
    label: "Specialised strategy",
    detail: "Designed exclusively around gold's volatility and sessions.",
  },
  {
    id: "platform",
    value: "MT5",
    label: "MetaTrader 5 integration",
    detail: "Runs natively as an Expert Advisor on your MT5 terminal.",
  },
  {
    id: "martingale",
    value: "No Martingale",
    label: "Fixed position sizing",
    detail: "Lot size never multiplies to recover a previous loss.",
  },
  {
    id: "grid",
    value: "No Grid",
    label: "Single-position logic",
    detail: "No averaging down, no stacked or layered orders.",
  },
];

export type Feature = {
  id: "analysis" | "execution" | "risk" | "gold" | "discipline" | "uptime";
  title: string;
  body: string;
  points: string[];
};

export const technologyFeatures: Feature[] = [
  {
    id: "analysis",
    title: "Intelligent Market Analysis",
    body: "Continuously evaluates market conditions and identifies potential trading setups.",
    points: ["Price structure & momentum", "Volatility regime awareness", "Session context for gold"],
  },
  {
    id: "execution",
    title: "Automated Execution Engine",
    body: "Automatically places and manages trades based on predefined strategy conditions.",
    points: ["Orders sent with SL & TP attached", "No manual intervention required", "Every action logged in MT5"],
  },
  {
    id: "risk",
    title: "Integrated Risk Management",
    body: "Configurable position sizing with predefined stop-loss and take-profit levels.",
    points: ["Fixed or risk-based lot size", "1:2 target reward-to-risk", "Single position exposure"],
  },
  {
    id: "gold",
    title: "Gold Trading Specialisation",
    body: "Strategy designed specifically around XAUUSD market behaviour.",
    points: ["Built for gold's intraday ranges", "Aware of London & New York sessions", "Tuned for metal-specific spreads"],
  },
  {
    id: "discipline",
    title: "Emotion-Free Execution",
    body: "Follows systematic rules without emotional trading decisions.",
    points: ["No revenge trading", "No moving stops in hope", "Identical rules on every trade"],
  },
  {
    id: "uptime",
    title: "Continuous Operation",
    body: "Operates during market hours when correctly configured on an active trading terminal and VPS.",
    points: ["Monday open to Friday close", "VPS keeps MT5 online", "Status visible in your terminal"],
  },
];

export type WorkflowStep = { n: string; title: string; body: string; detail: string };

export const workflowSteps: WorkflowStep[] = [
  {
    n: "01",
    title: "Market Scanning",
    body: "The EA monitors XAUUSD price action continuously while the market is open, tracking structure, momentum and volatility.",
    detail: "Scanning runs on your MT5 terminal — nothing is executed until every condition is satisfied.",
  },
  {
    n: "02",
    title: "Setup Identification",
    body: "When price forms a pattern that matches the strategy's predefined criteria, the zone is flagged as a potential setup.",
    detail: "A potential setup is not a trade. Most candidates are discarded at the next stage.",
  },
  {
    n: "03",
    title: "Strategy Validation",
    body: "The setup is checked against the full rule set — trend context, volatility, spread and the risk parameters you configured.",
    detail: "If any rule fails, the EA stands aside and keeps scanning. Waiting is part of the strategy.",
  },
  {
    n: "04",
    title: "Automated Trade Execution",
    body: "A single order is sent to your broker with the stop-loss and take-profit attached from the moment it opens.",
    detail: "Position size is derived from your settings — fixed lots or a percentage of balance.",
  },
  {
    n: "05",
    title: "Trade and Risk Management",
    body: "The position is managed to its predefined exit. No additional orders are added while a trade is open.",
    detail: "The trade closes at the take-profit or the stop-loss — then scanning resumes.",
  },
];

export const strategyRules = [
  { title: "One stop-loss and one take-profit", body: "Every trade has a single, predefined exit on each side, set at entry." },
  { title: "Target 1:2 risk-to-reward ratio", body: "The take-profit distance targets twice the stop-loss distance." },
  { title: "Fixed or configurable lot sizing", body: "Use a fixed lot size, or size each trade from your chosen risk per trade." },
  { title: "No martingale strategy", body: "Lot size never increases to recover a previous loss." },
  { title: "No grid strategy", body: "No stacked, averaging or recovery orders are ever opened." },
  { title: "One active trade at a time", body: "Exposure is limited to a single XAUUSD position." },
  { title: "Defined entry and exit conditions", body: "Rules decide entries and exits — not discretion or emotion." },
];

export type PropRule = { rule: string; how: string; status: "configurable" | "check" };

export const propFirmRules: PropRule[] = [
  {
    rule: "Daily loss limit",
    how: "Risk per trade and the fixed stop-loss define your worst-case loss per trade — size it well inside the firm's daily limit.",
    status: "configurable",
  },
  {
    rule: "Maximum overall drawdown",
    how: "Single-position exposure and no martingale or grid keep drawdown tied to your chosen risk, not to recovery logic.",
    status: "configurable",
  },
  {
    rule: "EAs and third-party software",
    how: "Some firms prohibit or restrict Expert Advisors, or require approval. Confirm before installing.",
    status: "check",
  },
  {
    rule: "News-trading restrictions",
    how: "Firms may restrict trading around high-impact releases. Check whether this applies to your account type.",
    status: "check",
  },
  {
    rule: "Copy-trading and identical-trade rules",
    how: "Running the same EA as other traders can conflict with some firms' rules on identical or copied trades.",
    status: "check",
  },
  {
    rule: "Consistency and minimum trading days",
    how: "Trade frequency depends on market conditions, so consistency or minimum-day rules may need monitoring.",
    status: "check",
  },
];

export const comparisonRows = [
  {
    aspect: "Market monitoring",
    manual: "Requires watching charts for hours to catch a setup.",
    robot: "XAUUSD is monitored continuously while the terminal is online.",
  },
  {
    aspect: "Trade execution",
    manual: "Entries depend on reaction time and availability.",
    robot: "Orders are sent automatically the moment conditions are met.",
  },
  {
    aspect: "Emotional decision-making",
    manual: "Fear and greed can lead to hesitation, revenge trades or moved stops.",
    robot: "Rules are applied identically, regardless of recent wins or losses.",
  },
  {
    aspect: "Risk management",
    manual: "Stops are sometimes skipped, widened or removed under pressure.",
    robot: "Every order carries a predefined stop-loss and take-profit.",
  },
  {
    aspect: "Position sizing",
    manual: "Often calculated mentally or inconsistently between trades.",
    robot: "Sized from your configured fixed lots or risk percentage.",
  },
  {
    aspect: "Strategy consistency",
    manual: "Rules drift with mood, fatigue and recent results.",
    robot: "The same written rule set is applied to every opportunity.",
  },
  {
    aspect: "Time commitment",
    manual: "Hours of screen time each trading day.",
    robot: "Periodic monitoring of the account and terminal status.",
  },
  {
    aspect: "Automated operation",
    manual: "Trading stops when you step away from the screen.",
    robot: "Runs 24/5 on a correctly configured VPS — still subject to market risk.",
  },
];

export const onboardingSteps = [
  {
    n: "01",
    title: "Choose Your Plan",
    body: "Select the PrimeFX Robot licence that fits how long you want to run it and how many accounts you trade.",
  },
  {
    n: "02",
    title: "Connect Your Trading Account",
    body: "Our technical team assists with installation, VPS configuration and risk settings for your MT5 account.",
  },
  {
    n: "03",
    title: "Activate Automated Trading",
    body: "Allow PrimeFX Robot to monitor markets and execute its configured strategy — with status visible in your client dashboard.",
  },
];
