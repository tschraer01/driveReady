import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import EnrollStudentForm from "@/components/students/enroll-form"
import { PageHeader } from "@/components/ui/page-layout"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata = { title: "Enroll Student — DriveReady" }

export default async function NewStudentPage() {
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

  const { data: packages } = await supabase
    .from("btw_packages")
    .select("id, name, price_cents, total_hours")
    .eq("org_id", profile.org_id)
    .eq("is_active", true)
    .order("sort_order")

  return (
    <div className="p-6">
      <Link
        href="/students"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Students
      </Link>
      <PageHeader
        title="Enroll New Student"
        description="Complete the form to register a new student"
      />
      <div className="mt-8">
        <EnrollStudentForm packages={packages ?? []} />
      </div>
    </div>
  )
}
