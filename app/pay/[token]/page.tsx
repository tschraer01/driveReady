import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import PayPageClient from "./pay-client"

export const metadata = { title: "Pay Invoice — DriveReady" }

interface Props {
  params: Promise<{ token: string }>
}

export default async function PayPage({ params }: Props) {
  const { token } = await params
  const supabase = await createClient()

  // Public page — look up invoice by ID (token = invoice ID)
  const { data: rawInvoice, error } = await supabase
    .from("invoices")
    .select("id, invoice_number, amount, status, due_date, btw_packages(name), students(first_name, last_name), org_id")
    .eq("id", token)
    .maybeSingle()

  type PayInvoice = {
    id: string; invoice_number: string | null; amount: number; status: string
    due_date: string | null; org_id: string
    btw_packages: { name: string } | null
    students: { first_name: string; last_name: string } | null
  }
  const invoice = rawInvoice as unknown as PayInvoice | null

  if (error || !invoice) notFound()
  if (invoice.status === "paid" || invoice.status === "void") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-3">
          <h1 className="text-2xl font-bold">
            {invoice.status === "paid" ? "Invoice Already Paid" : "Invoice Voided"}
          </h1>
          <p className="text-muted-foreground">
            {invoice.status === "paid"
              ? "This invoice has already been paid. Thank you!"
              : "This invoice has been voided. Please contact your driving school."}
          </p>
        </div>
      </div>
    )
  }

  const { data: org } = invoice.org_id
    ? await supabase.from("organizations").select("name").eq("id", invoice.org_id).single()
    : { data: null }

  return <PayPageClient invoice={invoice as Parameters<typeof PayPageClient>[0]["invoice"]} org={org} />
}
