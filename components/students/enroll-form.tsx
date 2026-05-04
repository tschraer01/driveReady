"use client"

import { useState, useActionState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { enrollStudent } from "@/app/(admin)/students/new/actions"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import Link from "next/link"

const STEPS = ["Student Info", "Enrollment", "Guardian (Optional)"]

type State = { error?: string; success?: boolean }

const US_STATES = [
  { value: "AL", label: "Alabama" }, { value: "AK", label: "Alaska" },
  { value: "AZ", label: "Arizona" }, { value: "AR", label: "Arkansas" },
  { value: "CA", label: "California" }, { value: "CO", label: "Colorado" },
  { value: "CT", label: "Connecticut" }, { value: "DE", label: "Delaware" },
  { value: "FL", label: "Florida" }, { value: "GA", label: "Georgia" },
  { value: "HI", label: "Hawaii" }, { value: "ID", label: "Idaho" },
  { value: "IL", label: "Illinois" }, { value: "IN", label: "Indiana" },
  { value: "IA", label: "Iowa" }, { value: "KS", label: "Kansas" },
  { value: "KY", label: "Kentucky" }, { value: "LA", label: "Louisiana" },
  { value: "ME", label: "Maine" }, { value: "MD", label: "Maryland" },
  { value: "MA", label: "Massachusetts" }, { value: "MI", label: "Michigan" },
  { value: "MN", label: "Minnesota" }, { value: "MS", label: "Mississippi" },
  { value: "MO", label: "Missouri" }, { value: "MT", label: "Montana" },
  { value: "NE", label: "Nebraska" }, { value: "NV", label: "Nevada" },
  { value: "NH", label: "New Hampshire" }, { value: "NJ", label: "New Jersey" },
  { value: "NM", label: "New Mexico" }, { value: "NY", label: "New York" },
  { value: "NC", label: "North Carolina" }, { value: "ND", label: "North Dakota" },
  { value: "OH", label: "Ohio" }, { value: "OK", label: "Oklahoma" },
  { value: "OR", label: "Oregon" }, { value: "PA", label: "Pennsylvania" },
  { value: "RI", label: "Rhode Island" }, { value: "SC", label: "South Carolina" },
  { value: "SD", label: "South Dakota" }, { value: "TN", label: "Tennessee" },
  { value: "TX", label: "Texas" }, { value: "UT", label: "Utah" },
  { value: "VT", label: "Vermont" }, { value: "VA", label: "Virginia" },
  { value: "WA", label: "Washington" }, { value: "WV", label: "West Virginia" },
  { value: "WI", label: "Wisconsin" }, { value: "WY", label: "Wyoming" },
]

export default function EnrollStudentForm({
  packages,
}: {
  packages: { id: string; name: string; price_cents: number; total_hours: number }[]
}) {
  const [step, setStep] = useState(0)
  const [state, action, pending] = useActionState<State, FormData>(
    enrollStudent as (state: State, formData: FormData) => Promise<State>,
    {}
  )

  return (
    <div className="max-w-xl w-full mx-auto">
      {/* Stepper */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={`text-xs whitespace-nowrap ${
                  i === step ? "text-foreground font-medium" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-px mx-2 mb-4 ${i < step ? "bg-primary" : "bg-border"}`}
              />
            )}
          </div>
        ))}
      </div>

      <form action={action}>
        {state.error && (
          <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {state.error}
          </div>
        )}

        {/* Step 0: Student Info */}
        <div className={step === 0 ? "" : "hidden"}>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Student Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" name="first_name" required={step === 0} />
              <Input label="Last Name" name="last_name" required={step === 0} />
            </div>
            <Input label="Email Address" name="email" type="email" required={step === 0} />
            <Input label="Phone Number" name="phone" type="tel" />
            <Input label="Date of Birth" name="date_of_birth" type="date" />
            <Input label="Address" name="address" />
            <div className="grid grid-cols-3 gap-4">
              <Input label="City" name="city" className="col-span-1" />
              <Select
                label="State"
                name="state"
                options={US_STATES}
                placeholder="Select state"
                className="col-span-1"
              />
              <Input label="ZIP" name="zip" className="col-span-1" />
            </div>
          </div>
        </div>

        {/* Step 1: Enrollment */}
        <div className={step === 1 ? "" : "hidden"}>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Enrollment Details</h2>
            <Select
              label="Training Package"
              name="package_id"
              required={step === 1}
              options={packages.map((p) => ({
                value: p.id,
                label: `${p.name} — ${p.total_hours}h ($${(p.price_cents / 100).toFixed(0)})`,
              }))}
              placeholder="Select a package"
            />
            <Input label="Enrollment Date" name="enrollment_date" type="date" required={step === 1} />
            <Input
              label="Permit Number (optional)"
              name="permit_number"
              placeholder="Learner's permit"
            />
            <Input
              label="Permit Expiry (optional)"
              name="permit_expiry"
              type="date"
            />
          </div>
        </div>

        {/* Step 2: Guardian */}
        <div className={step === 2 ? "" : "hidden"}>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Guardian / Parent (Optional)</h2>
            <p className="text-sm text-muted-foreground">
              If the student is a minor, add a guardian to enable parent portal access.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Guardian First Name" name="guardian_first_name" />
              <Input label="Guardian Last Name" name="guardian_last_name" />
            </div>
            <Input label="Guardian Email" name="guardian_email" type="email" />
            <Input label="Guardian Phone" name="guardian_phone" type="tel" />
            <Select
              label="Relationship"
              name="guardian_relationship"
              options={[
                { value: "parent", label: "Parent" },
                { value: "guardian", label: "Legal Guardian" },
                { value: "other", label: "Other" },
              ]}
              placeholder="Select relationship"
            />
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          ) : (
            <Link href="/students" className={buttonVariants({ variant: "outline" })}>Cancel</Link>
          )}

          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={() => setStep((s) => s + 1)}>
              Continue
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button type="submit" disabled={pending}>
              {pending ? "Enrolling…" : "Enroll Student"}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
