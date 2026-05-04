"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CreditCard, Lock, CheckCircle } from "lucide-react"

interface PayPageProps {
  invoice: {
    id: string
    invoice_number: string | null
    amount: number
    status: string
    due_date: string | null
    btw_packages: { name: string } | null
    students: { first_name: string; last_name: string } | null
  }
  org: { name: string } | null
}

export default function PayPageClient({ invoice, org }: PayPageProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [paid, setPaid] = useState(false)
  const [error, setError] = useState("")

  async function handlePay(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/v1/billing/invoices/${invoice.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoice_id: invoice.id }),
      })
      if (!res.ok) {
        const data = await res.json()
        if (res.status === 503) {
          setError("Online payment is not configured yet. Please contact the school to arrange payment by phone or in person.")
        } else {
          throw new Error(data.error ?? "Payment failed")
        }
        return
      }
      const { url } = await res.json()
      if (url) {
        window.location.href = url
      } else {
        setPaid(true)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (paid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-4 max-w-sm">
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto" />
          <h1 className="text-2xl font-bold">Payment Complete!</h1>
          <p className="text-muted-foreground">Thank you. Your payment has been received.</p>
          <p className="text-sm text-muted-foreground">
            Invoice #{invoice.invoice_number ?? invoice.id.slice(0, 8)} — ${(invoice.amount / 100).toFixed(2)}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
            <CreditCard className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">{org?.name ?? "DriveReady"}</h1>
          <p className="text-muted-foreground text-sm mt-1">Secure Invoice Payment</p>
        </div>

        {/* Invoice Summary */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Invoice Details</h2>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Invoice #</span>
            <span className="text-sm font-mono">{invoice.invoice_number ?? invoice.id.slice(0, 8)}</span>
          </div>
          {invoice.students && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Student</span>
              <span className="text-sm">{invoice.students.first_name} {invoice.students.last_name}</span>
            </div>
          )}
          {invoice.btw_packages && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Package</span>
              <span className="text-sm">{invoice.btw_packages.name}</span>
            </div>
          )}
          {invoice.due_date && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Due Date</span>
              <span className="text-sm">{new Date(invoice.due_date).toLocaleDateString()}</span>
            </div>
          )}
          <div className="pt-2 border-t border-border flex justify-between font-semibold text-lg">
            <span>Total</span>
            <span>${(invoice.amount / 100).toFixed(2)}</span>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Pay Button */}
        <form onSubmit={handlePay}>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-base font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Processing…" : `Pay $${(invoice.amount / 100).toFixed(2)} Securely`}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1">
          <Lock className="h-3 w-3" />
          Payments secured by Stripe
        </p>
      </div>
    </div>
  )
}
