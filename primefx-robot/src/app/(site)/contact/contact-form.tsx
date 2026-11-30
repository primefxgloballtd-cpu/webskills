"use client";

import { useActionState } from "react";
import { CircleCheck, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { submitContact, type ContactState } from "./actions";

const initial: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initial);
  const err = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[12px] border border-up/30 bg-up/[0.06] p-8">
        <CircleCheck className="size-7 text-up" />
        <p className="text-[1.15rem] font-semibold text-fg">Message received</p>
        <p className="text-[14.5px] leading-relaxed text-fg-subtle">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-name">Name</Label>
          <Input id="c-name" name="name" autoComplete="name" required className="mt-2" aria-invalid={!!err.name || undefined} />
          {err.name && <FieldError>{err.name}</FieldError>}
        </div>
        <div>
          <Label htmlFor="c-email">Email</Label>
          <Input id="c-email" name="email" type="email" autoComplete="email" required className="mt-2" aria-invalid={!!err.email || undefined} />
          {err.email && <FieldError>{err.email}</FieldError>}
        </div>
      </div>
      <div>
        <Label htmlFor="c-topic">Topic</Label>
        <div className="mt-2">
          <NativeSelect id="c-topic" name="topic" defaultValue="pre-sales">
            <option value="pre-sales">Question before buying</option>
            <option value="installation">Installation &amp; setup</option>
            <option value="billing">Billing &amp; licences</option>
            <option value="prop-firms">Prop firm compatibility</option>
            <option value="other">Something else</option>
          </NativeSelect>
        </div>
      </div>
      <div>
        <Label htmlFor="c-message">Message</Label>
        <Textarea id="c-message" name="message" required rows={6} className="mt-2" aria-invalid={!!err.message || undefined} />
        {err.message && <FieldError>{err.message}</FieldError>}
      </div>
      {/* Honeypot (hidden from people, visible to naive bots) */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="flex gap-2 rounded-[8px] border border-down/30 bg-down/[0.06] p-3 text-[13.5px] text-down">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[12.5px] text-fg-faint">
          We use your details only to reply. See our{" "}
          <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-fg-subtle">
            privacy policy
          </Link>
          .
        </p>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
