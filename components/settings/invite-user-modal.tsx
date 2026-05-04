"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { UserPlus } from "lucide-react"

export default function InviteUserModal() {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const form = e.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const res = await fetch("/api/v1/settings/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          role: formData.get("role"),
          first_name: formData.get("first_name"),
          last_name: formData.get("last_name"),
        }),
      })

      if (res.ok) {
        setSuccess(true)
        form.reset()
        setTimeout(() => { setOpen(false); setSuccess(false) }, 2000)
      } else {
        const data = await res.json().catch(() => ({ error: "Failed" }))
        setError(data.error ?? "Failed to send invitation")
      }
    })
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus className="h-4 w-4 mr-2" />
        Invite User
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Invite Team Member" description="Send an invitation email to a new staff member">
        {success ? (
          <p className="text-sm text-green-700 py-4 text-center font-medium">Invitation sent!</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Input label="First Name" name="first_name" required />
              <Input label="Last Name" name="last_name" required />
            </div>
            <Input label="Email Address" name="email" type="email" required />
            <Select
              label="Role"
              name="role"
              required
              options={[
                { value: "admin", label: "Admin" },
                { value: "instructor", label: "Instructor" },
              ]}
              placeholder="Select role"
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Sending…" : "Send Invitation"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  )
}
