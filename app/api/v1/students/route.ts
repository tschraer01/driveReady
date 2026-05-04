import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

// GET /api/v1/students — list students for the authenticated org
export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()

  const url = new URL(req.url)
  const q = url.searchParams.get("q") ?? ""
  const status = url.searchParams.get("status") ?? ""

  let query = supabase
    .from("students")
    .select("id, first_name, last_name, email, phone, is_active, created_at")
    .eq("org_id", profile?.org_id ?? "")
    .order("last_name")

  if (q) query = query.or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`)
  if (status === "active") query = query.eq("is_active", true)
  else if (status === "inactive") query = query.eq("is_active", false)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

// POST /api/v1/students — create a new student
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const body = await req.json()

  const { data, error } = await supabase
    .from("students")
    .insert({ ...body, org_id: profile?.org_id ?? "" })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data }, { status: 201 })
}
