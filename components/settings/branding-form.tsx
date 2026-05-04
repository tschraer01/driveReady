"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Org = { name: string; subdomain: string | null } | null
type Branding = {
  logo_url: string | null
  primary_color: string | null
  secondary_color: string | null
  email_from_name: string | null
  email_from_address: string | null
} | null

export default function BrandingForm({
  org,
  branding,
  orgId,
}: {
  org: Org
  branding: Branding
  orgId: string
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const res = await fetch("/api/v1/settings/branding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primary_color: formData.get("primary_color"),
          secondary_color: formData.get("secondary_color"),
          email_from_name: formData.get("email_from_name"),
          email_from_address: formData.get("email_from_address"),
          subdomain: formData.get("subdomain"),
        }),
      })
      if (res.ok) setSuccess(true)
      else {
        const data = await res.json().catch(() => ({ error: "Failed" }))
        setError(data.error ?? "Failed to save")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-green-400/40 bg-green-50 p-3 text-sm text-green-700">
          Branding saved!
        </div>
      )}

      {/* Logo */}
      <div>
        <p className="text-sm font-medium text-foreground mb-1">Logo</p>
        {branding?.logo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={branding.logo_url}
            alt="Logo"
            className="h-16 w-16 rounded object-contain border border-border mb-3"
          />
        )}
        <p className="text-xs text-muted-foreground">
          Upload a logo via the Supabase Storage dashboard (org-branding bucket), then paste the public URL here.
        </p>
      </div>

      {/* Colors */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Primary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              name="primary_color"
              defaultValue={branding?.primary_color ?? "#2563eb"}
              className="h-9 w-16 rounded-md border border-input cursor-pointer"
            />
            <input
              type="text"
              name="primary_color_text"
              defaultValue={branding?.primary_color ?? "#2563eb"}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm font-mono shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Secondary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              name="secondary_color"
              defaultValue={branding?.secondary_color ?? "#1e40af"}
              className="h-9 w-16 rounded-md border border-input cursor-pointer"
            />
            <input
              type="text"
              name="secondary_color_text"
              defaultValue={branding?.secondary_color ?? "#1e40af"}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm font-mono shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>
      </div>

      {/* Subdomain */}
      <div>
        <Input
          label="Subdomain"
          name="subdomain"
          defaultValue={org?.subdomain ?? ""}
          placeholder="yourschool"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Student portal will be accessible at <code>yourschool.driveready.app</code>
        </p>
      </div>

      {/* Email From */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Email From Name"
          name="email_from_name"
          defaultValue={branding?.email_from_name ?? ""}
          placeholder="Your Driving School"
        />
        <Input
          label="Email From Address"
          name="email_from_address"
          type="email"
          defaultValue={branding?.email_from_address ?? ""}
          placeholder="noreply@yourdomain.com"
        />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save Branding"}
      </Button>
    </form>
  )
}
