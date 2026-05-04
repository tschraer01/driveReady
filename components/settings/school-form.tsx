"use client"

import { useActionState } from "react"
import { updateSchoolSettings } from "@/app/(admin)/settings/school/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

type Org = Record<string, string | number | boolean | null>

export default function SchoolSettingsForm({ org, stateOptions }: { org: Org | null; stateOptions: string[] }) {
  const [state, action, pending] = useActionState(updateSchoolSettings, {} as { error?: string; success?: boolean })

  return (
    <form action={action} className="space-y-4 max-w-lg">
      {state.error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-lg border border-green-400/40 bg-green-50 p-3 text-sm text-green-700">
          Settings saved!
        </div>
      )}
      <Input label="School Name *" name="name" defaultValue={(org?.name as string) ?? ""} required />
      <Select
        label="State *"
        name="school_state"
        defaultValue={(org?.school_state as string) ?? ""}
        options={stateOptions.map((s) => ({ value: s, label: s }))}
        placeholder="Select state"
        required
      />
      <Input label="Phone" name="phone" defaultValue={(org?.phone as string) ?? ""} />
      <Input label="Address" name="address" defaultValue={(org?.address as string) ?? ""} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="City" name="city" defaultValue={(org?.city as string) ?? ""} />
        <Input label="ZIP" name="zip" defaultValue={(org?.zip as string) ?? ""} />
      </div>
      <Input label="Website" name="website" type="url" defaultValue={(org?.website as string) ?? ""} placeholder="https://…" />
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save Settings"}</Button>
    </form>
  )
}
