import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { statusBadge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/page-layout"
import { ArrowLeft, ExternalLink } from "lucide-react"

export const metadata = { title: "Invoice — DriveReady" }

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: rawInvoice } = await supabase
    .from("invoices")
    .select("*, students(first_name, last_name, email, phone), btw_packages(name), enrollments(id)")
    .eq("id", id)
    .single()

  type InvoiceDetail = {
    id: string; invoice_number: string | null; amount: number; status: string
    due_date: string | null; paid_date: string | null; created_at: string
    stripe_payment_intent_id: string | null
    students: { first_name: string; last_name: string; email: string; phone: string | null } | null
    btw_packages: { name: string } | null
    enrollments: { id: string } | null
  }
  const invoice = rawInvoice as unknown as InvoiceDetail | null

  if (!invoice) notFound()

  return (
    <div className="p-6 space-y-6">
      <div>
        <Link
          href="/billing/invoices"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Invoices
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">
            Invoice #{invoice.invoice_number ?? invoice.id.slice(0, 8)}
          </h1>
          {statusBadge(invoice.status)}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Invoice Details" />
          <CardContent>
            <dl className="space-y-3">
              {[
                ["Student", invoice.students ? `${invoice.students.first_name} ${invoice.students.last_name}` : "—"],
                ["Email", invoice.students?.email ?? "—"],
                ["Package", invoice.btw_packages?.name ?? "—"],
                ["Amount", `$${(invoice.amount / 100).toFixed(2)}`],
                ["Due Date", invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "—"],
                ["Paid Date", invoice.paid_date ? new Date(invoice.paid_date).toLocaleDateString() : "—"],
                ["Created", new Date(invoice.created_at).toLocaleDateString()],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-medium text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Actions" />
          <CardContent className="space-y-3">
            {invoice.status === "pending" && (
              <>
                <Link href={`/pay/${invoice.id}`} target="_blank" className={buttonVariants({ variant: "outline", className: "w-full" })}>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Payment Page
                  </Link>
                <Link href={`/api/v1/billing/invoices/${invoice.id}/send-email`} className={buttonVariants({ variant: "outline", className: "w-full" })}>
                    Send Payment Link via Email
                  </Link>
              </>
            )}
            {invoice.status !== "void" && (
              <form action={`/api/v1/billing/invoices/${invoice.id}`} method="PATCH">
                <input type="hidden" name="_method" value="PATCH" />
                <input type="hidden" name="status" value="void" />
                <Button type="submit" variant="outline" className="w-full text-destructive">
                  Void Invoice
                </Button>
              </form>
            )}
            {invoice.stripe_payment_intent_id && (
              <p className="text-xs text-muted-foreground">
                Stripe PI: {invoice.stripe_payment_intent_id}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
