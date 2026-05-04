import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1).maybeSingle()
  if (roleRow?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await req.json()

  // Upsert notification settings
  const { data, error } = await supabase
    .from("notification_settings")
    .upsert({ org_id: profile?.org_id ?? "", ...body }, { onConflict: "org_id" })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data })
}
