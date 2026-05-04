import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const url = new URL(req.url)
  const from = url.searchParams.get("from")
  const to = url.searchParams.get("to")

  let query = supabase
    .from("lessons")
    .select("id, scheduled_start, scheduled_end, status, route_type, actual_hours, students(first_name, last_name), instructors(users(first_name, last_name))")
    .eq("org_id", profile?.org_id ?? "")
    .order("scheduled_start", { ascending: false })

  if (from) query = query.gte("scheduled_start", from)
  if (to) query = query.lte("scheduled_start", to)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const body = await req.json()

  const { data, error } = await supabase
    .from("lessons")
    .insert({ ...body, org_id: profile?.org_id ?? "" })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data }, { status: 201 })
}
