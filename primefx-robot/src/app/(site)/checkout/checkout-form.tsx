"use client";

import Link from "next/link";
import { useActionState } from "react";
import { LoaderCircle, Lock, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form-controls";
import { startCheckout, type CheckoutState } from "./actions";

export function CheckoutForm({ planId, renew, disabled }: { planId: string; renew?: string; disabled?: boolean }) {
  const [state, action, pending] = useActionState(startCheckout, { status: "idle" } as CheckoutState);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="planId" value={planId} />
      {renew && <input type="hidden" name="renew" value={renew} />}
      <label className="flex items-start gap-3 text-[13.5px] leading-relaxed text-fg-subtle">
        <Checkbox name="agreeTerms" required />
        <span>
          I agree to the{" "}
          <Link href="/terms-and-conditions" target="_blank" className="text-brand-200 underline underline-offset-4">
            Terms and Conditions
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" target="_blank" className="text-brand-200 underline underline-offset-4">
            Refund Policy
          </Link>
          , and I have read the{" "}
          <Link href="/risk-disclosure" target="_blank" className="text-brand-200 underline underline-offset-4">
            Risk Disclosure
          </Link>
          .
        </span>
      </label>
      <label className="flex items-start gap-3 text-[13.5px] leading-relaxed text-fg-subtle">
        <Checkbox name="agreeSupply" required />
        <span>
          I ask for my digital licence to be supplied immediately after payment, and I understand that I lose my 14-day right to
          cancel once supply begins.
        </span>
      </label>
      {state.status === "error" && state.message && (
        <p role="alert" className="flex gap-2 rounded-[8px] border border-down/30 bg-down/[0.07] p-3 text-[13.5px] text-down">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {state.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending || disabled}>
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Lock className="size-4" />}
        {pending ? "Opening secure payment…" : "Continue to secure payment"}
      </Button>
      <p className="text-center text-[12px] text-fg-faint">
        You&apos;ll be redirected to Stripe to pay by card. PrimeFX never sees or stores your card details.
      </p>
    </form>
  );
}
