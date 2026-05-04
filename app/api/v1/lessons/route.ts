import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

  const url = new URL(request.url)
  const dateParam = url.searchParams.get("date")
  const statusParam = url.searchParams.get("status")

  let query = supabase
    .from("lessons")
    .select(
      "id, scheduled_start, scheduled_end, status, route_type, pickup_address, lesson_number, students(first_name, last_name), instructors(users(first_name, last_name)), vehicles(display_name)"
    )
    .eq("org_id", profile.org_id)
    .order("scheduled_start")

  if (dateParam === "today") {
    const todayStr = new Date().toISOString().split("T")[0]
    query = query
      .gte("scheduled_start", `${todayStr}T00:00:00`)
      .lte("scheduled_start", `${todayStr}T23:59:59`)
  } else if (dateParam) {
    query = query
      .gte("scheduled_start", `${dateParam}T00:00:00`)
      .lte("scheduled_start", `${dateParam}T23:59:59`)
  }

  if (statusParam) {
    query = query.eq("status", statusParam as import("@/lib/supabase/types").LessonStatus)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(data ?? [])
}
