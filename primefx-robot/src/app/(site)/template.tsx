import { ViewTransition } from "react";

/**
 * Templates re-mount on every navigation, so the enter/exit view transitions
 * fire for client-side route changes only (never on the initial page load).
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
