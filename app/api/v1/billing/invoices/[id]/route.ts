import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

// PATCH /api/v1/billing/invoices/[id] — update invoice status (void, paid, etc.)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const body = await req.json()

  const { data, error } = await supabase
    .from("invoices")
    .update(body)
    .eq("id", id)
    .eq("org_id", profile?.org_id ?? "")
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data })
}

// POST /api/v1/billing/invoices/[id]/pay — create Stripe checkout session
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rawInvoice } = await supabase
    .from("invoices")
    .select("id, amount, invoice_number, org_id, students(email, first_name, last_name), btw_packages(name)")
    .eq("id", id)
    .single()

  type InvoiceWithJoins = {
    id: string; amount: number; invoice_number: string | null; org_id: string
    students: { email: string; first_name: string; last_name: string } | null
    btw_packages: { name: string } | null
  }
  const invoice = rawInvoice as unknown as InvoiceWithJoins | null

  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })
  }

  const stripe = new (await import("stripe")).default(process.env.STRIPE_SECRET_KEY)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: { name: invoice.btw_packages?.name ?? "Driving Package" },
        unit_amount: invoice.amount,
      },
      quantity: 1,
    }],
    mode: "payment",
    success_url: `${appUrl}/pay/${id}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pay/${id}`,
    metadata: { invoice_id: id },
  })

  // Store checkout session ID
  await supabase.from("invoices").update({ stripe_payment_intent_id: session.id }).eq("id", id)

  return NextResponse.json({ url: session.url })
}
