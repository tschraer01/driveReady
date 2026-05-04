"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export interface PackageFormState {
  error?: string
  success?: boolean
}

export async function createPackage(
  _prevState: PackageFormState,
  formData: FormData
): Promise<PackageFormState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()

  const name = formData.get("name") as string
  const totalHours = parseFloat(formData.get("total_hours") as string)
  const classroomHours = parseFloat((formData.get("classroom_hours") as string) ?? "0")
  const priceDollars = parseFloat(formData.get("price") as string)
  const priceCents = Math.round(priceDollars * 100)
  const description = formData.get("description") as string

  if (!name || isNaN(totalHours) || isNaN(priceDollars)) {
    return { error: "Name, total hours and price are required" }
  }

  const { error } = await supabase.from("btw_packages").insert({
    org_id: profile?.org_id ?? "",
    name,
    total_hours: totalHours,
    classroom_hours: classroomHours || 0,
    price_cents: priceCents,
    price: priceDollars,
    description: description || null,
    is_active: true,
  })

  if (error) return { error: error.message }
  redirect("/billing/packages")
}

export async function updatePackage(
  _prevState: PackageFormState,
  formData: FormData
): Promise<PackageFormState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()

  const id = formData.get("id") as string
  const name = formData.get("name") as string
  const totalHours = parseFloat(formData.get("total_hours") as string)
  const classroomHours = parseFloat((formData.get("classroom_hours") as string) ?? "0")
  const priceDollars = parseFloat(formData.get("price") as string)
  const priceCents = Math.round(priceDollars * 100)
  const description = formData.get("description") as string
  const isActive = formData.get("is_active") === "true"

  const { error } = await supabase
    .from("btw_packages")
    .update({
      name,
      total_hours: totalHours,
      classroom_hours: classroomHours,
      price_cents: priceCents,
      price: priceDollars,
      description: description || null,
      is_active: isActive,
    })
    .eq("id", id)
    .eq("org_id", profile?.org_id ?? "")

  if (error) return { error: error.message }
  redirect("/billing/packages")
}
