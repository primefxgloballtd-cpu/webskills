"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Label } from "@/components/ui/form-controls";
import { requestPasswordReset, signIn, signUp, type AuthState } from "./actions";

const initial: AuthState = { status: "idle" };

function Feedback({ state }: { state: AuthState }) {
  if (state.status === "idle" || !state.message) return null;
  const ok = state.status === "success";
  return (
    <p
      role={ok ? "status" : "alert"}
      className={
        ok
          ? "flex gap-2 rounded-[8px] border border-up/30 bg-up/[0.07] p-3 text-[13.5px] text-up"
          : "flex gap-2 rounded-[8px] border border-down/30 bg-down/[0.07] p-3 text-[13.5px] text-down"
      }
    >
      {ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" />}
      {state.message}
    </p>
  );
}

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, initial);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <Label htmlFor="si-email">Email</Label>
        <Input id="si-email" name="email" type="email" autoComplete="email" required className="mt-2" />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="si-password">Password</Label>
          <Link href={`/login?mode=reset&next=${encodeURIComponent(next)}`} className="text-[12.5px] text-brand-200 hover:text-brand-100">
            Forgot password?
          </Link>
        </div>
        <Input id="si-password" name="password" type="password" autoComplete="current-password" required className="mt-2" />
      </div>
      <Feedback state={state} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signUp, initial);
  if (state.status === "success") return <Feedback state={state} />;
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <Label htmlFor="su-name">Full name</Label>
        <Input id="su-name" name="fullName" autoComplete="name" required className="mt-2" />
      </div>
      <div>
        <Label htmlFor="su-email">Email</Label>
        <Input id="su-email" name="email" type="email" autoComplete="email" required className="mt-2" />
      </div>
      <div>
        <Label htmlFor="su-password">Password</Label>
        <Input id="su-password" name="password" type="password" autoComplete="new-password" minLength={10} required className="mt-2" />
        <p className="mt-1.5 text-[12px] text-fg-faint">At least 10 characters, with a letter and a number.</p>
      </div>
      <label className="flex items-start gap-3 text-[13px] leading-relaxed text-fg-subtle">
        <Checkbox name="terms" required />
        <span>
          I agree to the{" "}
          <Link href="/terms-and-conditions" className="text-brand-200 underline underline-offset-4">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="text-brand-200 underline underline-offset-4">
            privacy policy
          </Link>
          , and I have read the{" "}
          <Link href="/risk-disclosure" className="text-brand-200 underline underline-offset-4">
            risk disclosure
          </Link>
          .
        </span>
      </label>
      <Feedback state={state} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  return (
    <form action={action} className="space-y-5">
      <div>
        <Label htmlFor="rs-email">Email</Label>
        <Input id="rs-email" name="email" type="email" autoComplete="email" required className="mt-2" />
      </div>
      <Feedback state={state} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
