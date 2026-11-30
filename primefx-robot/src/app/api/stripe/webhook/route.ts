import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Stripe webhook. Verifies the signature on the raw body, then records the
 * payment and issues/extends the licence through the idempotent
 * `fulfil_order` database function. Configure these events in Stripe:
 * checkout.session.completed, checkout.session.async_payment_succeeded,
 * checkout.session.async_payment_failed, checkout.session.expired, charge.refunded.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const supabase = createSupabaseAdminClient();
  if (!stripe || !secret || !supabase) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const { data: seen } = await supabase.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen) return NextResponse.json({ received: true, duplicate: true });

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        if (session.payment_status !== "paid") break; // async methods confirm later
        const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
        // Safety net: link the order to this session if the post-create update never landed.
        if (session.metadata?.order_id) {
          await supabase
            .from("orders")
            .update({ stripe_session_id: session.id })
            .eq("id", session.metadata.order_id)
            .is("stripe_session_id", null);
        }
        const { error } = await supabase.rpc("fulfil_order", {
          p_session_id: session.id,
          p_payment_intent: paymentIntent,
          p_amount_cents: session.amount_total ?? 0,
          p_currency: session.currency ?? "usd",
        });
        if (error) throw new Error(`fulfil_order failed: ${error.message}`);
        if (paymentIntent) {
          const pi = await stripe.paymentIntents.retrieve(paymentIntent, { expand: ["latest_charge"] });
          const charge = pi.latest_charge as Stripe.Charge | null;
          if (charge?.receipt_url) {
            await supabase.from("orders").update({ receipt_url: charge.receipt_url }).eq("stripe_session_id", session.id);
          }
        }
        break;
      }
      case "checkout.session.async_payment_failed": {
        await supabase.from("orders").update({ status: "failed" }).eq("stripe_session_id", event.data.object.id).eq("status", "pending");
        break;
      }
      case "checkout.session.expired": {
        await supabase.from("orders").update({ status: "expired" }).eq("stripe_session_id", event.data.object.id).eq("status", "pending");
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object;
        const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        // Only a full refund suspends the licence; partial refunds are left for staff review.
        if (pi && charge.amount_refunded >= charge.amount) {
          const { error } = await supabase.rpc("refund_order", { p_payment_intent: pi });
          if (error) throw new Error(`refund_order failed: ${error.message}`);
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error("[stripe-webhook]", event.type, err);
    // Non-2xx makes Stripe retry; fulfil_order is idempotent so retries are safe.
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  await supabase.from("stripe_events").insert({ id: event.id, type: event.type });
  return NextResponse.json({ received: true });
}
