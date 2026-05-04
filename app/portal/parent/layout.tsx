import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { GraduationCap, Calendar, ClipboardList, FileText, Receipt } from "lucide-react"

export default async function ParentPortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id)
  const role = roles?.[0]?.role
  if (role !== "parent") redirect("/dashboard")

  const { data: parentProfile } = await supabase
    .from("users")
    .select("first_name, last_name, org_id")
    .eq("id", user.id)
    .single()

  const { data: org } = parentProfile?.org_id
    ? await supabase.from("organizations").select("name").eq("id", parentProfile.org_id).single()
    : { data: null }

  // Find the guardian record and their child
  const { data: guardian } = await supabase
    .from("guardians")
    .select("student_id, students(first_name, last_name)")
    .eq("email", user.email!)
    .maybeSingle()

  const nav = [
    { href: "/portal/parent", label: "Dashboard", icon: GraduationCap },
    { href: "/portal/parent/schedule", label: "Schedule", icon: Calendar },
    { href: "/portal/parent/sessions", label: "Sessions", icon: ClipboardList },
    { href: "/portal/parent/certificate", label: "Certificate", icon: FileText },
    { href: "/portal/parent/invoices", label: "Invoices", icon: Receipt },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="flex h-screen w-56 flex-col border-r border-border bg-sidebar">
        <div className="flex h-14 items-center gap-2 border-b border-border px-4">
          <GraduationCap className="h-5 w-5 text-primary" />
          <span className="text-sm font-semibold">{org?.name ?? "DriveReady"}</span>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-0.5">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border px-4 py-3">
          <p className="text-xs font-medium">{parentProfile?.first_name} {parentProfile?.last_name}</p>
          {(guardian as unknown as { students: { first_name: string; last_name: string } | null } | null)?.students && (
            <p className="text-[11px] text-muted-foreground">
              Parent of {(guardian as unknown as { students: { first_name: string; last_name: string } | null }).students?.first_name} {(guardian as unknown as { students: { first_name: string; last_name: string } | null }).students?.last_name}
            </p>
          )}
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
