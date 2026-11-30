import Link from "next/link";

export type Guide = { slug: string; title: string; summary: string; minutes: number; Body: () => React.ReactNode };

export const guides: Guide[] = [
  {
    slug: "install-on-mt5",
    title: "Installing PrimeFX Robot on MetaTrader 5",
    summary: "Add the EA to your terminal and attach it to an XAUUSD chart.",
    minutes: 6,
    Body: () => (
      <>
        <p>
          Our technical team normally completes installation with you. If your licence includes the EA files and you are
          installing it yourself, follow these steps.
        </p>
        <h2 id="files">1. Copy the EA into MetaTrader 5</h2>
        <ol>
          <li>Download the current release from <Link href="/dashboard/downloads">Downloads</Link>.</li>
          <li>
            In MetaTrader 5, open <strong>File → Open Data Folder</strong>.
          </li>
          <li>
            Open <code>MQL5 → Experts</code> and copy the EA file into that folder.
          </li>
          <li>
            Back in MetaTrader 5, right-click <strong>Expert Advisors</strong> in the Navigator panel and choose{" "}
            <strong>Refresh</strong>. PrimeFX Robot now appears in the list.
          </li>
        </ol>
        <h2 id="chart">2. Attach it to an XAUUSD chart</h2>
        <ol>
          <li>Open a chart for your broker&apos;s gold symbol (XAUUSD, GOLD or a suffixed variant).</li>
          <li>Drag PrimeFX Robot from the Navigator onto the chart.</li>
          <li>
            In the dialog&apos;s <strong>Common</strong> tab, tick <strong>Allow Algo Trading</strong>.
          </li>
          <li>
            In the <strong>Inputs</strong> tab, enter the lot size or risk settings agreed with our team, then click{" "}
            <strong>OK</strong>.
          </li>
        </ol>
        <h2 id="check">3. Confirm it is running</h2>
        <p>
          The EA&apos;s name appears in the top-right corner of the chart. Continue with{" "}
          <Link href="/dashboard/guides/enable-algo-trading">enabling Algo Trading</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "enable-algo-trading",
    title: "Enabling Algo Trading and checking the EA is active",
    summary: "The terminal-level switch, the chart-level permission and where to look for errors.",
    minutes: 4,
    Body: () => (
      <>
        <h2 id="toolbar">1. Terminal-level switch</h2>
        <p>
          Click <strong>Algo Trading</strong> in the MetaTrader 5 toolbar. When enabled, the button shows a green play icon. If
          it is off, no Expert Advisor in the terminal can trade.
        </p>
        <h2 id="options">2. Terminal options</h2>
        <p>
          Open <strong>Tools → Options → Expert Advisors</strong> and make sure <strong>Allow algorithmic trading</strong> is
          ticked. Leave the other options as advised by our team.
        </p>
        <h2 id="logs">3. Check the logs</h2>
        <ul>
          <li>
            The <strong>Experts</strong> tab (in the Toolbox) shows messages from the EA itself.
          </li>
          <li>
            The <strong>Journal</strong> tab shows terminal-level events such as connection status and order errors.
          </li>
        </ul>
        <p>
          If you see errors, open a <Link href="/dashboard/support/new">support ticket</Link> with a screenshot of both tabs.
        </p>
      </>
    ),
  },
  {
    slug: "prepare-your-vps",
    title: "Preparing a VPS for PrimeFX Robot",
    summary: "Requirements and settings for running the EA on your own Windows VPS.",
    minutes: 5,
    Body: () => (
      <>
        <p>Elite licences include six months of VPS hosting set up by our team. If you use your own VPS:</p>
        <h2 id="requirements">Requirements</h2>
        <ul>
          <li>Windows Server or Windows 10/11 with a stable connection.</li>
          <li>Enough memory for MetaTrader 5 (2–4 GB is typical for one or two terminals).</li>
          <li>A data centre close to your broker&apos;s trade servers for lower latency.</li>
        </ul>
        <h2 id="settings">Recommended settings</h2>
        <ul>
          <li>Install MetaTrader 5 from your broker&apos;s own download link.</li>
          <li>Disable automatic restarts for Windows Update during market hours.</li>
          <li>Set MetaTrader 5 to start automatically if the server reboots, and keep the terminal logged in.</li>
          <li>Use a strong, unique password for the VPS and do not share it by email.</li>
        </ul>
        <h2 id="handover">Handover</h2>
        <p>
          When the VPS is ready, open a ticket and our team will arrange a secure way to complete installation with you.
        </p>
      </>
    ),
  },
  {
    slug: "risk-settings",
    title: "Choosing your lot size and risk settings",
    summary: "How to decide between a fixed lot and a percentage of balance — and what to tell our team.",
    minutes: 5,
    Body: () => (
      <>
        <h2 id="options">Two ways to size trades</h2>
        <ul>
          <li>
            <strong>Fixed lot</strong> — every trade uses the same lot size. Simple and predictable, but risk as a percentage
            changes as your balance changes.
          </li>
          <li>
            <strong>Percentage of balance</strong> — each trade is sized so the stop-loss risks a set share of the balance.
          </li>
        </ul>
        <h2 id="choose">Choosing a level</h2>
        <p>
          Use the <Link href="/risk-management#calculator">risk calculator</Link> with your broker&apos;s contract settings to see
          what a single losing trade would cost. Many traders keep risk between 0.5% and 2% per trade. Prop firm accounts often
          need lower settings to stay within daily loss limits.
        </p>
        <h2 id="confirm">Confirming with our team</h2>
        <p>
          Tell us your chosen setting in a <Link href="/dashboard/support/new">support ticket</Link>. We will configure it and
          ask you to confirm before activation. You can change it later by opening a new ticket.
        </p>
      </>
    ),
  },
];

export function getGuide(slug: string) {
  return guides.find((g) => g.slug === slug) ?? null;
}
