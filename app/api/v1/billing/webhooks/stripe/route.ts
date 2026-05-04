import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })
  }

  const stripe = new (await import("stripe")).default(process.env.STRIPE_SECRET_KEY)
  const body = await req.text()
  const headersList = await headers()
  const sig = headersList.get("stripe-signature")!

  let event: import("stripe").Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err: unknown) {
    return NextResponse.json({ error: `Webhook error: ${err instanceof Error ? err.message : "Unknown"}` }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as import("stripe").Stripe.Checkout.Session
    const invoiceId = session.metadata?.invoice_id
    if (invoiceId) {
      const supabase = await createClient()
      await supabase
        .from("invoices")
        .update({ status: "paid", paid_date: new Date().toISOString(), stripe_payment_intent_id: session.payment_intent as string })
        .eq("id", invoiceId)
    }
  }

  return NextResponse.json({ received: true })
}
