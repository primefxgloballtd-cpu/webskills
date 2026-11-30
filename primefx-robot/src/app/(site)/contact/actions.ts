"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type ContactState = { status: "idle" | "success" | "error"; message?: string; fieldErrors?: Record<string, string> };

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  topic: z.enum(["pre-sales", "installation", "billing", "prop-firms", "other"]),
  message: z.string().trim().min(10, "Please add a little more detail (10+ characters).").max(4000),
});

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(formData.get("company") ?? "").length > 0) return { status: "success", message: "Thanks — we'll be in touch." };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000)) {
    return { status: "error", message: "Too many messages in a short time. Please try again in a few minutes." };
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return {
      status: "error",
      message: `The contact form is temporarily unavailable. Please email ${site.contact.email} or message us on Telegram.`,
    };
  }

  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    topic: parsed.data.topic,
    message: parsed.data.message,
    user_agent: h.get("user-agent")?.slice(0, 300) ?? null,
  });
  if (error) {
    console.error("[contact] insert failed", error.message);
    return { status: "error", message: `We couldn't send your message. Please email ${site.contact.email} instead.` };
  }
  return { status: "success", message: "Thanks — your message has reached our team. We usually reply within 24 hours." };
}
