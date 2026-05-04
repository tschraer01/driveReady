import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader } from "@/components/ui/page-layout"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import NewSessionForm from "@/components/sessions/new-session-form"

export const metadata = { title: "Log Session — DriveReady" }

const ROUTE_TYPES = [
  { value: "residential", label: "Residential" },
  { value: "rural", label: "Rural" },
  { value: "highway", label: "Highway" },
  { value: "urban", label: "Urban" },
  { value: "night", label: "Night" },
  { value: "adverse_weather", label: "Adverse Weather" },
  { value: "expressway", label: "Expressway" },
]

export default async function NewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()
  if (!profile) redirect("/login")

  const { org_id: orgId } = profile
  const { student: defaultStudent } = await searchParams

  const [{ data: students }, { data: instructors }, { data: vehicles }] = await Promise.all([
    supabase
      .from("students")
      .select("id, first_name, last_name")
      .eq("org_id", orgId)
      .eq("is_active", true)
      .order("last_name"),
    supabase
      .from("instructors")
      .select("id, users(first_name, last_name)")
      .eq("org_id", orgId)
      .eq("is_active", true),
    supabase
      .from("vehicles")
      .select("id, display_name")
      .eq("org_id", orgId)
      .eq("is_active", true),
  ])

  return (
    <div className="p-6">
      <Link
        href="/sessions"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Sessions
      </Link>
      <PageHeader
        title="Log BTW Session"
        description="Record a behind-the-wheel driving lesson"
      />
      <div className="mt-8 max-w-2xl">
        <NewSessionForm
          students={students ?? []}
          instructors={(instructors ?? []).map((i: {
            id: string
            users: { first_name: string; last_name: string } | null
          }) => ({
            id: i.id,
            name: i.users
              ? `${i.users.first_name} ${i.users.last_name}`
              : "Unknown",
          }))}
          vehicles={vehicles ?? []}
          routeTypes={ROUTE_TYPES}
          defaultStudentId={defaultStudent ?? ""}
        />
      </div>
    </div>
  )
}
