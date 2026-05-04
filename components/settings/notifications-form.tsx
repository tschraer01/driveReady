"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type NotifSettings = {
  license_alert_days: number | null
  vehicle_alert_days: number | null
  lesson_reminder_hours: number | null
  invoice_overdue_days: number | null
} | null

export default function NotificationsForm({ settings }: { settings: NotifSettings }) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const res = await fetch("/api/v1/settings/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          license_alert_days: Number(formData.get("license_alert_days")),
          vehicle_alert_days: Number(formData.get("vehicle_alert_days")),
          lesson_reminder_hours: Number(formData.get("lesson_reminder_hours")),
          invoice_overdue_days: Number(formData.get("invoice_overdue_days")),
        }),
      })
      if (res.ok) setSuccess(true)
      else setError("Failed to save settings")
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      {error && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      {success && <div className="rounded-lg border border-green-400/40 bg-green-50 p-3 text-sm text-green-700">Saved!</div>}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="License alert (days before expiry)"
          name="license_alert_days"
          type="number"
          min="1"
          defaultValue={settings?.license_alert_days ?? 30}
        />
        <Input
          label="Vehicle doc alert (days before expiry)"
          name="vehicle_alert_days"
          type="number"
          min="1"
          defaultValue={settings?.vehicle_alert_days ?? 30}
        />
        <Input
          label="Lesson reminder (hours before)"
          name="lesson_reminder_hours"
          type="number"
          min="1"
          defaultValue={settings?.lesson_reminder_hours ?? 24}
        />
        <Input
          label="Invoice overdue (days after due)"
          name="invoice_overdue_days"
          type="number"
          min="1"
          defaultValue={settings?.invoice_overdue_days ?? 7}
        />
      </div>

      <Button type="submit" disabled={isPending}>{isPending ? "Saving…" : "Save Settings"}</Button>
    </form>
  )
}
