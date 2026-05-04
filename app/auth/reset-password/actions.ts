"use server"

import { createClient } from "@/lib/supabase/server"
import { headers } from "next/headers"

export type ResetState = {
  error?: string
  success?: boolean
  email?: string
}

export async function sendResetEmail(
  _prev: ResetState,
  formData: FormData
): Promise<ResetState> {
  const email = formData.get("email") as string
  if (!email) return { error: "Email is required." }

  const supabase = await createClient()
  const headersList = await headers()
  const origin = headersList.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL

  // Always return success to prevent email enumeration
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/reset-password/confirm`,
  })

  return { success: true, email }
}
