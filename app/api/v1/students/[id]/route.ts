import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

async function getOrgId(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase.from("users").select("org_id").eq("id", userId).single()
  return data?.org_id as string | undefined
}

// GET /api/v1/students/[id]
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId(supabase, user.id)

  const { data, error } = await supabase
    .from("students")
    .select("*, enrollments(*, btw_packages(name, total_hours)), guardians(*)")
    .eq("id", id)
    .eq("org_id", orgId ?? "")
    .single()

  if (error || !data) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ data })
}

// PATCH /api/v1/students/[id]
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId(supabase, user.id)
  const body = await req.json()

  const { data, error } = await supabase
    .from("students")
    .update(body)
    .eq("id", id)
    .eq("org_id", orgId ?? "")
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ data })
}
