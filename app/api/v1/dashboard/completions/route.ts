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
  const months = Math.min(parseInt(url.searchParams.get("months") ?? "6", 10), 24)

  const since = new Date()
  since.setMonth(since.getMonth() - (months - 1))
  since.setDate(1)

  const { data } = await supabase
    .from("enrollments")
    .select("completed_date")
    .eq("org_id", profile.org_id)
    .eq("status", "completed")
    .gte("completed_date", since.toISOString().split("T")[0])

  // Aggregate by month
  const counts: Record<string, number> = {}
  for (let i = 0; i < months; i++) {
    const d = new Date()
    d.setMonth(d.getMonth() - (months - 1 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    counts[key] = 0
  }
  for (const row of data ?? []) {
    const key = (row.completed_date as string | null)?.substring(0, 7)
    if (key && key in counts) counts[key]++
  }

  const result = Object.entries(counts).map(([month, count]) => ({ month, count }))
  return NextResponse.json(result)
}
