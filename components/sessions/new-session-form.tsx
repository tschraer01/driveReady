"use client"

import { useActionState } from "react"
import { createSession } from "@/app/(admin)/sessions/new/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  students: { id: string; first_name: string; last_name: string }[]
  instructors: { id: string; name: string }[]
  vehicles: { id: string; display_name: string }[]
  routeTypes: { value: string; label: string }[]
  defaultStudentId?: string
}

type State = { error?: string }

export default function NewSessionForm({
  students,
  instructors,
  vehicles,
  routeTypes,
  defaultStudentId,
}: Props) {
  const [state, action, pending] = useActionState<State, FormData>(
    createSession as (state: State, formData: FormData) => Promise<State>,
    {}
  )

  const today = new Date().toISOString().split("T")[0]

  return (
    <form action={action} className="space-y-5">
      {state.error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Student *"
          name="student_id"
          required
          defaultValue={defaultStudentId}
          options={students.map((s) => ({
            value: s.id,
            label: `${s.last_name}, ${s.first_name}`,
          }))}
          placeholder="Select student"
        />

        <Select
          label="Instructor"
          name="instructor_id"
          options={instructors.map((i) => ({ value: i.id, label: i.name }))}
          placeholder="Select instructor"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Vehicle"
          name="vehicle_id"
          options={vehicles.map((v) => ({ value: v.id, label: v.display_name }))}
          placeholder="Select vehicle (optional)"
        />

        <Select
          label="Route Type"
          name="route_type"
          options={routeTypes}
          placeholder="Select route type"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input
          label="Date *"
          name="scheduled_date"
          type="date"
          defaultValue={today}
          required
        />
        <Input label="Start Time *" name="scheduled_start" type="time" defaultValue="09:00" required />
        <Input label="End Time *" name="scheduled_end" type="time" defaultValue="11:00" required />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Actual Hours Driven"
          name="actual_hours"
          type="number"
          min="0.5"
          max="8"
          step="0.5"
          placeholder="e.g. 2"
        />

        <Select
          label="Status"
          name="status"
          defaultValue="completed"
          options={[
            { value: "completed", label: "Completed" },
            { value: "scheduled", label: "Scheduled" },
            { value: "cancelled", label: "Cancelled" },
            { value: "no_show", label: "No Show" },
          ]}
        />
      </div>

      <Input
        label="Pickup Address"
        name="pickup_address"
        placeholder="Optional pickup/dropoff address"
      />

      <Textarea
        label="Notes"
        name="notes"
        placeholder="Session notes, skills practiced, feedback…"
        rows={3}
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Saving…" : "Log Session"}
        </Button>
      </div>
    </form>
  )
}
