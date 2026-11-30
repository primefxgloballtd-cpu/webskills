"use client";

import { useActionState } from "react";
import { CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ActionState = { status: "idle" | "success" | "error"; message?: string };

/**
 * Generic form wrapper for Server Actions with pending + result feedback.
 * Children are the (uncontrolled) fields.
 */
export function ActionForm({
  action,
  submitLabel,
  pendingLabel = "Saving…",
  children,
  className,
  resetOnSuccess = false,
  variant = "primary",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  pendingLabel?: string;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  variant?: "primary" | "secondary";
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as ActionState);
  return (
    <form
      action={formAction}
      className={cn("space-y-4", className)}
      key={resetOnSuccess && state.status === "success" ? state.message : undefined}
    >
      {children}
      {state.status !== "idle" && state.message && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={cn(
            "flex gap-2 rounded-[8px] border p-3 text-[13px]",
            state.status === "error" ? "border-down/30 bg-down/[0.07] text-down" : "border-up/30 bg-up/[0.07] text-up",
          )}
        >
          {state.status === "error" ? <TriangleAlert className="mt-0.5 size-4 shrink-0" /> : <CircleCheck className="mt-0.5 size-4 shrink-0" />}
          {state.message}
        </p>
      )}
      <Button type="submit" variant={variant} disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
