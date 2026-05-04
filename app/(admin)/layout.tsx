import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminSidebar } from "@/components/admin/sidebar"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)

  const role = roles?.[0]?.role

  // Redirect students and parents to their portal
  if (role === "student") redirect("/portal/student")
  if (role === "parent") redirect("/portal/parent")

  // Fetch org info for sidebar
  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()

  const orgId = profile?.org_id

  const [{ data: org }, { data: branding }] = await Promise.all([
    supabase
      .from("organizations")
      .select("name, school_state")
      .eq("id", orgId!)
      .single(),
    supabase
      .from("org_branding")
      .select("logo_url")
      .eq("org_id", orgId!)
      .maybeSingle(),
  ])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar
        schoolName={org?.name ?? "DriveReady"}
        schoolState={org?.school_state ?? ""}
        logoUrl={branding?.logo_url}
        role={role ?? "instructor"}
      />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
