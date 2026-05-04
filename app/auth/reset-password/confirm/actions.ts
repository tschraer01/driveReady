"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function confirmPasswordReset(formData: FormData) {
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string

  if (password !== confirmPassword) {
    redirect("/auth/reset-password/confirm?error=Passwords+do+not+match")
  }

  if (password.length < 8) {
    redirect("/auth/reset-password/confirm?error=Password+must+be+at+least+8+characters")
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    redirect(`/auth/reset-password/confirm?error=${encodeURIComponent(error.message)}`)
  }

  redirect("/dashboard?message=Password+updated+successfully")
}
