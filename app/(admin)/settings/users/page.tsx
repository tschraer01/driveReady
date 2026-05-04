import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, UserPlus } from "lucide-react"
import InviteUserModal from "@/components/settings/invite-user-modal"

export const metadata = { title: "Users — DriveReady" }

type UserRow = {
  id: string
  first_name: string
  last_name: string
  email: string
  is_active: boolean
  user_roles: { role: string }[]
}

export default async function UsersSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: users } = await supabase
    .from("users")
    .select("id, first_name, last_name, email, is_active, user_roles(role)")
    .eq("org_id", profile.org_id)
    .order("last_name")

  const { data: pendingInvites } = await supabase
    .from("invitations")
    .select("id, email, role, created_at, expires_at")
    .eq("org_id", profile.org_id)
    .is("accepted_at", null)
    .order("created_at", { ascending: false })

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Users & Staff"
        description="Manage admin, instructor, and staff accounts"
        action={<InviteUserModal />}
      />

      {/* Active Users */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold mb-4">Active Users ({users?.length ?? 0})</h3>
          {!users || users.length === 0 ? (
            <EmptyState
              icon={<Users className="h-10 w-10" />}
              title="No users yet"
              description="Invite staff members to get started"
            />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Email</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Role</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(users as UserRow[]).map((u) => (
                    <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-3 font-medium">{u.first_name} {u.last_name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium capitalize">
                          {u.user_roles?.[0]?.role ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {statusBadge(u.is_active ? "active" : "inactive")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Pending Invitations */}
      {pendingInvites && pendingInvites.length > 0 && (
        <Card>
          <div className="p-4">
            <h3 className="font-semibold mb-4">Pending Invitations</h3>
            <div className="space-y-2">
              {pendingInvites.map((inv: { id: string; email: string; role: string; expires_at: string }) => (
                <div key={inv.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">{inv.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {inv.role} · Expires {new Date(inv.expires_at).toLocaleDateString()}
                    </p>
                  </div>
                  {statusBadge("pending")}
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
