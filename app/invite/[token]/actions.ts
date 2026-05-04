"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export type InviteState = {
  error?: string
}

export async function acceptInvitation(
  _prev: InviteState,
  formData: FormData
): Promise<InviteState> {
  const token = formData.get("token") as string
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." }
  }

  const passwordRegex = /^(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}$/
  if (!passwordRegex.test(password)) {
    return {
      error:
        "Password must be at least 8 characters with at least one number and one special character.",
    }
  }

  const supabase = await createClient()

  // Re-validate token
  const { data: invitation, error: inviteError } = await supabase
    .from("invitations")
    .select("id, email, role, org_id, expires_at, accepted_at")
    .eq("token", token)
    .single()

  if (inviteError || !invitation) return { error: "Invalid invitation token." }
  if (invitation.accepted_at) return { error: "This invitation has already been used." }
  if (new Date(invitation.expires_at) < new Date()) {
    return { error: "This invitation has expired. Please request a new one." }
  }

  // Create the auth user
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: invitation.email,
    password,
    options: {
      data: { first_name: firstName, last_name: lastName },
    },
  })

  if (signUpError) {
    if (signUpError.message.toLowerCase().includes("already registered")) {
      return { error: "An account with this email already exists. Sign in instead." }
    }
    return { error: signUpError.message }
  }

  if (!signUpData.user) return { error: "Failed to create account. Please try again." }

  // Create users profile record using service role to bypass RLS
  const { createServiceClient } = await import("@/lib/supabase/server")
  const serviceClient = await createServiceClient()

  const { error: profileError } = await serviceClient.from("users").insert({
    id: signUpData.user.id,
    org_id: invitation.org_id,
    first_name: firstName,
    last_name: lastName,
    email: invitation.email,
    phone: null,
    avatar_url: null,
    is_active: true,
  })

  if (profileError) return { error: "Failed to create user profile. Contact support." }

  // Assign role
  await serviceClient.from("user_roles").insert({
    user_id: signUpData.user.id,
    org_id: invitation.org_id,
    role: invitation.role,
  })

  // Mark invitation as accepted
  await serviceClient
    .from("invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invitation.id)

  redirect("/dashboard")
}
