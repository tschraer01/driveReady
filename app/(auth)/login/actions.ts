"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { headers } from "next/headers"

export type LoginState = {
  error?: string
}

export async function signInWithPassword(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { error: "Email and password are required." }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    if (error.message.toLowerCase().includes("rate limit") || error.status === 429) {
      return { error: "Too many login attempts. Try again in 10 minutes." }
    }
    return { error: "Invalid email or password." }
  }

  // Check if user profile exists and is active
  const { data: profile } = await supabase
    .from("users")
    .select("is_active, org_id")
    .eq("id", data.user.id)
    .single()

  if (!profile) {
    await supabase.auth.signOut()
    return { error: "Account not configured. Contact support." }
  }

  if (!profile.is_active) {
    await supabase.auth.signOut()
    return { error: "Your account has been deactivated. Contact your administrator." }
  }

  redirect("/dashboard")
}

export async function getOAuthUrl(provider: "google" | "azure") {
  const supabase = await createClient()
  const headersList = await headers()
  const origin = headersList.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback?next=/dashboard`,
      queryParams:
        provider === "azure"
          ? { tenant: "common", prompt: "select_account" }
          : undefined,
    },
  })

  if (error || !data.url) return { error: error?.message ?? "OAuth unavailable." }
  return { url: data.url }
}
