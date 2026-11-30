import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { cn, safeRedirectPath } from "@/lib/utils";
import { ResetForm, SignInForm, SignUpForm } from "./auth-forms";

export const metadata: Metadata = buildMetadata({
  title: "Client Login",
  description: "Sign in to the PrimeFX Robot client portal to manage licences, trading accounts, VPS, downloads and support.",
  path: "/login",
  noIndex: true,
});

type Mode = "signin" | "signup" | "reset";

async function AuthPanel({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams;
  const mode: Mode = sp.mode === "signup" ? "signup" : sp.mode === "reset" ? "reset" : "signin";
  const next = safeRedirectPath(typeof sp.next === "string" ? sp.next : null, "/dashboard");
  const q = (m: Mode) => `/login?mode=${m}&next=${encodeURIComponent(next)}`;

  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-[12px] border border-warn/30 bg-warn/[0.06] p-6">
        <p className="text-[15px] font-medium text-fg">The client portal isn&apos;t available right now.</p>
        <p className="mt-2 text-[14px] leading-relaxed text-fg-subtle">
          Please contact support for help with your licence or installation.
        </p>
        <a href={`mailto:${site.contact.email}`} className="mt-4 inline-flex items-center gap-2 text-[14px] text-brand-200">
          <Mail className="size-4" /> {site.contact.email}
        </a>
      </div>
    );
  }

  const titles: Record<Mode, [string, string]> = {
    signin: ["Welcome back", "Sign in to manage your PrimeFX Robot licences."],
    signup: ["Create your account", "You'll use this account to purchase and manage licences."],
    reset: ["Reset your password", "We'll email you a secure link to set a new password."],
  };

  return (
    <div>
      <h1 className="font-display text-[2rem] font-semibold tracking-[-0.035em] text-fg">{titles[mode][0]}</h1>
      <p className="mt-2 text-[14.5px] text-fg-subtle">{titles[mode][1]}</p>

      {sp.error === "link" && (
        <p role="alert" className="mt-5 rounded-[8px] border border-down/30 bg-down/[0.07] p-3 text-[13.5px] text-down">
          That link is invalid or has expired. Please request a new one.
        </p>
      )}
      {sp.signed_out === "1" && (
        <p role="status" className="mt-5 rounded-[8px] border border-line bg-surface-2 p-3 text-[13.5px] text-fg-subtle">
          You have been signed out.
        </p>
      )}

      {mode !== "reset" && (
        <div role="tablist" aria-label="Account" className="mt-8 grid grid-cols-2 rounded-[9px] border border-line bg-surface-1 p-1">
          {(["signin", "signup"] as const).map((m) => (
            <Link
              key={m}
              role="tab"
              aria-selected={mode === m}
              href={q(m)}
              className={cn(
                "rounded-[6px] py-2 text-center text-[13.5px] font-medium transition-colors",
                mode === m ? "bg-surface-4 text-fg shadow-[inset_0_0_0_1px_rgb(210_208_217/0.12)]" : "text-fg-subtle hover:text-fg",
              )}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        {mode === "signin" && <SignInForm next={next} />}
        {mode === "signup" && <SignUpForm next={next} />}
        {mode === "reset" && <ResetForm />}
      </div>

      {mode === "reset" && (
        <p className="mt-6 text-center text-[13.5px] text-fg-subtle">
          Remembered it?{" "}
          <Link href={q("signin")} className="text-brand-200 hover:text-brand-100">
            Back to sign in
          </Link>
        </p>
      )}
    </div>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-[12px] bg-surface-1" />}>
      <AuthPanel searchParams={props.searchParams} />
    </Suspense>
  );
}
