"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"

export default function IssueCertButton({ enrollmentId }: { enrollmentId: string }) {
  const [isPending, startTransition] = useTransition()
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleIssue() {
    startTransition(async () => {
      const res = await fetch("/api/v1/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollment_id: enrollmentId }),
      })
      if (res.ok) {
        setDone(true)
      } else {
        const { error: msg } = await res.json().catch(() => ({ error: "Failed" }))
        setError(msg ?? "Failed to issue certificate")
      }
    })
  }

  if (done) return <span className="text-xs text-green-600 font-medium">Issued!</span>
  if (error) return <span className="text-xs text-destructive">{error}</span>

  return (
    <Button size="sm" variant="outline" onClick={handleIssue} disabled={isPending}>
      {isPending ? "Issuing…" : "Issue Certificate"}
    </Button>
  )
}
