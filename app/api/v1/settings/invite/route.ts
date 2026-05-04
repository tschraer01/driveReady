import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

// POST /api/v1/settings/invite — send invitation email to new user
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1).maybeSingle()
  if (roleRow?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { email, role, first_name, last_name } = await req.json()
  if (!email || !role) return NextResponse.json({ error: "email and role required" }, { status: 400 })

  // Store pending invite
  const { data: invite, error: inviteErr } = await supabase
    .from("invitations")
    .insert({
      org_id: profile?.org_id ?? "",
      email,
      role,
      first_name,
      last_name,
      invited_by: user.id,
      token: crypto.randomUUID(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      accepted_at: null,
      is_used: false,
    })
    .select()
    .single()

  if (inviteErr) return NextResponse.json({ error: inviteErr.message }, { status: 400 })

  // Send email via Resend if configured
  const resendKey = process.env.RESEND_API_KEY
  if (resendKey) {
    const { Resend } = await import("resend")
    const resend = new Resend(resendKey)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    await resend.emails.send({
      from: "DriveReady <noreply@driveready.app>",
      to: email,
      subject: "You've been invited to DriveReady",
      html: `
        <h2>You're invited!</h2>
        <p>Click the link below to accept your invitation and set up your account:</p>
        <a href="${appUrl}/auth/accept-invite?token=${invite.token}">Accept Invitation</a>
        <p>This link expires in 7 days.</p>
      `,
    })
  }

  return NextResponse.json({ data: invite }, { status: 201 })
}
