import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// Cron: flag instructors whose licenses expire within 30 days
export async function GET() {
  const supabase = await createClient()
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

  const { data: expiringRaw } = await supabase
    .from("instructors")
    .select("id, org_id, users(first_name, last_name, email), license_expiry")
    .lte("license_expiry", thirtyDaysFromNow)
    .gte("license_expiry", new Date().toISOString().split("T")[0])

  type InstructorWithUser = {
    id: string; org_id: string; license_expiry: string | null
    users: { first_name: string; last_name: string; email: string } | null
  }
  const expiring = expiringRaw as unknown as InstructorWithUser[] | null

  // Send alerts via Resend if configured
  if (expiring && expiring.length > 0 && process.env.RESEND_API_KEY) {
    const { Resend } = await import("resend")
    const resend = new Resend(process.env.RESEND_API_KEY)
    for (const instructor of expiring) {
      const u = instructor.users
      if (!u?.email) continue
      await resend.emails.send({
        from: "DriveReady Alerts <alerts@driveready.app>",
        to: u.email,
        subject: "License Expiry Reminder",
        html: `<p>Hi ${u.first_name}, your instructor license expires on ${instructor.license_expiry}. Please renew it as soon as possible.</p>`,
      })
    }
  }

  return NextResponse.json({ checked: expiring?.length ?? 0 })
}
