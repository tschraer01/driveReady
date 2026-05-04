"use client"

import { useActionState } from "react"
import type { PackageFormState } from "@/app/(admin)/billing/packages/actions"

interface Package {
  id?: string
  name?: string
  total_hours?: number
  classroom_hours?: number
  price?: number
  description?: string | null
  is_active?: boolean
}

interface PackageFormProps {
  pkg?: Package
  action: (prevState: PackageFormState, formData: FormData) => Promise<PackageFormState>
}

export default function PackageForm({ pkg, action }: PackageFormProps) {
  const [state, formAction, pending] = useActionState(action, {})

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      {pkg?.id && <input type="hidden" name="id" value={pkg.id} />}
      {state.error && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-2 text-sm text-destructive">
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1.5">Package Name <span className="text-destructive">*</span></label>
        <input
          name="name"
          defaultValue={pkg?.name}
          required
          placeholder="e.g. Standard 6-Hour Package"
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">BTW Hours <span className="text-destructive">*</span></label>
          <input
            name="total_hours"
            type="number"
            step="0.5"
            min="0"
            defaultValue={pkg?.total_hours}
            required
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Classroom Hours</label>
          <input
            name="classroom_hours"
            type="number"
            step="0.5"
            min="0"
            defaultValue={pkg?.classroom_hours ?? 0}
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Price (USD) <span className="text-destructive">*</span></label>
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground text-sm">$</span>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={pkg ? (pkg.price! / 100).toFixed(2) : ""}
            required
            placeholder="0.00"
            className="w-full rounded-md border border-input bg-transparent pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Description</label>
        <textarea
          name="description"
          defaultValue={pkg?.description ?? ""}
          rows={3}
          placeholder="Optional description shown to parents/students"
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      {pkg?.id && (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active"
            name="is_active"
            value="true"
            defaultChecked={pkg.is_active !== false}
            className="rounded"
          />
          <label htmlFor="is_active" className="text-sm">Active (visible during enrollment)</label>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {pending ? "Saving…" : pkg?.id ? "Update Package" : "Create Package"}
        </button>
        <a
          href="/billing/packages"
          className="px-4 py-2 rounded-md border border-border text-sm font-medium hover:bg-muted transition-colors"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
