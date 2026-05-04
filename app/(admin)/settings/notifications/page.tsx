import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, CardContent, CardHeader } from "@/components/ui/page-layout"
import NotificationsForm from "@/components/settings/notifications-form"

export const metadata = { title: "Notifications — DriveReady" }

export default async function NotificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: settings } = await supabase
    .from("notification_settings")
    .select("*")
    .eq("org_id", profile.org_id)
    .maybeSingle()

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Notification Settings"
        description="Configure alert thresholds and automated reminders"
      />
      <Card>
        <CardHeader title="Compliance Alerts" />
        <CardContent>
          <NotificationsForm settings={settings} />
        </CardContent>
      </Card>
    </div>
  )
}
