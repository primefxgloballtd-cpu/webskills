"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";

export type AuthState = { status: "idle" | "error" | "success"; message?: string };

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
}

const email = z.string().trim().toLowerCase().email("Enter a valid email address.");

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z
    .object({ email, password: z.string().min(1, "Enter your password.") })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  if (!rateLimit(`signin:${await clientIp()}`, 10, 10 * 60_000)) {
    return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Sign-in is temporarily unavailable." };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", message: "Incorrect email or password, or the email isn't confirmed yet." };
  redirect(safeRedirectPath(String(formData.get("next") ?? ""), "/dashboard"));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z
    .object({
      fullName: z.string().trim().min(2, "Enter your name.").max(120),
      email,
      password: z
        .string()
        .min(10, "Use at least 10 characters.")
        .max(128)
        .regex(/[A-Za-z]/, "Include at least one letter.")
        .regex(/[0-9]/, "Include at least one number."),
      terms: z.literal("on", { message: "Please accept the terms and privacy policy." }),
    })
    .safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
      terms: formData.get("terms"),
    });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  if (!rateLimit(`signup:${await clientIp()}`, 5, 30 * 60_000)) {
    return { status: "error", message: "Too many sign-up attempts. Please try again later." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Account creation is temporarily unavailable." };

  const next = safeRedirectPath(String(formData.get("next") ?? ""), "/dashboard");
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${site.url}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { status: "error", message: error.message };
  if (data.session) redirect(next);
  return {
    status: "success",
    message: `We've sent a confirmation link to ${parsed.data.email}. Open it to activate your account, then sign in.`,
  };
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  if (!rateLimit(`reset:${await clientIp()}`, 5, 30 * 60_000)) {
    return { status: "error", message: "Too many requests. Please try again later." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Password reset is temporarily unavailable." };
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${site.url}/auth/callback?next=${encodeURIComponent("/dashboard/settings?reset=1")}`,
  });
  // Same response whether or not the address exists (prevents account enumeration).
  return { status: "success", message: "If an account exists for that email, a reset link is on its way." };
}
