"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function updateSchoolSettings(_prev: { error?: string; success?: boolean }, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  if (!profile) return { error: "Profile not found" }

  const { error } = await supabase
    .from("organizations")
    .update({
      name: formData.get("name") as string,
      school_state: formData.get("school_state") as string,
      phone: (formData.get("phone") as string) || null,
      address: (formData.get("address") as string) || null,
      city: (formData.get("city") as string) || null,
      zip: (formData.get("zip") as string) || null,
      website: (formData.get("website") as string) || null,
    })
    .eq("id", profile.org_id)

  if (error) return { error: error.message }
  return { success: true }
}
