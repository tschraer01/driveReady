import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { Receipt, ExternalLink } from "lucide-react"
import Link from "next/link"

export const metadata = { title: "My Invoices — DriveReady" }

export default async function StudentInvoicesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("org_id", profile?.org_id ?? "")
    .eq("email", user.email!)
    .maybeSingle()

  const { data: invoices } = student
    ? await supabase
        .from("invoices")
        .select("id, invoice_number, amount, status, due_date, paid_date, btw_packages(name)")
        .eq("student_id", student.id)
        .order("created_at", { ascending: false })
    : { data: [] }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="My Invoices" description="View and pay your invoices" />
      <Card>
        {!invoices || invoices.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-10 w-10" />}
            title="No invoices"
            description="Your invoices will appear here"
          />
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Invoice</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Package</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Due</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv: {
                  id: string
                  invoice_number: string | null
                  amount: number
                  status: string
                  due_date: string | null
                  paid_date: string | null
                  btw_packages: { name: string } | null
                }) => (
                  <tr key={inv.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{inv.invoice_number ?? inv.id.slice(0, 8)}</td>
                    <td className="px-4 py-3">{inv.btw_packages?.name ?? "—"}</td>
                    <td className="px-4 py-3 font-medium">${(inv.amount / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {inv.due_date ? new Date(inv.due_date).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3">{statusBadge(inv.status)}</td>
                    <td className="px-4 py-3 text-right">
                      {inv.status === "pending" || inv.status === "overdue" ? (
                        <Link
                          href={`/pay/${inv.id}`}
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          Pay Now <ExternalLink className="h-3 w-3" />
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
