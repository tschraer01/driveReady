import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Receipt, Send, ExternalLink } from "lucide-react"
import Link from "next/link"
import type { InvoiceStatus } from "@/lib/supabase/types"

export const metadata = { title: "Invoices — DriveReady" }

type InvoiceRow = {
  id: string
  invoice_number: string | null
  amount: number
  status: string
  due_date: string | null
  paid_date: string | null
  created_at: string
  students: { first_name: string; last_name: string } | null
  btw_packages: { name: string } | null
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()
  if (!profile) redirect("/login")

  const { org_id: orgId } = profile
  const statusFilter = searchParams.status

  let query = supabase
    .from("invoices")
    .select(
      "id, invoice_number, amount, status, due_date, paid_date, created_at, students(first_name, last_name), btw_packages(name)"
    )
    .eq("org_id", orgId)
    .order("created_at", { ascending: false })

  if (statusFilter) {
    query = query.eq("status", statusFilter as InvoiceStatus)
  }

  const { data: invoices } = await query

  const totalRevenue = (invoices ?? [])
    .filter((i: InvoiceRow) => i.status === "paid")
    .reduce((sum: number, i: InvoiceRow) => sum + i.amount, 0)

  const outstandingAmount = (invoices ?? [])
    .filter((i: InvoiceRow) => i.status === "pending" || i.status === "overdue")
    .reduce((sum: number, i: InvoiceRow) => sum + i.amount, 0)

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Invoices"
        description="Manage student billing and payments"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Invoices", value: invoices?.length ?? 0 },
          { label: "Revenue (Paid)", value: `$${(totalRevenue / 100).toFixed(2)}` },
          { label: "Outstanding", value: `$${(outstandingAmount / 100).toFixed(2)}` },
          {
            label: "Overdue",
            value: invoices?.filter((i: InvoiceRow) => i.status === "overdue").length ?? 0,
          },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {["", "pending", "paid", "overdue", "void"].map((s) => (
          <Link
            key={s}
            href={`/billing/invoices${s ? `?status=${s}` : ""}`}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              (statusFilter ?? "") === s
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
          >
            {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </Link>
        ))}
      </div>

      {/* Invoices Table */}
      <Card>
        {!invoices || invoices.length === 0 ? (
          <EmptyState
            icon={<Receipt className="h-10 w-10" />}
            title="No invoices"
            description="Invoices are created automatically when students enroll"
          />
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Invoice #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Package</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Due</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {(invoices as InvoiceRow[]).map((inv) => (
                  <tr key={inv.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {inv.invoice_number ?? inv.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {inv.students
                        ? `${inv.students.first_name} ${inv.students.last_name}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {inv.btw_packages?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      ${(inv.amount / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {inv.due_date ? new Date(inv.due_date).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3">{statusBadge(inv.status)}</td>
                    <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
                      <Link
                        href={`/billing/invoices/${inv.id}`}
                        className="text-xs text-primary hover:underline"
                      >
                        View
                      </Link>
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
