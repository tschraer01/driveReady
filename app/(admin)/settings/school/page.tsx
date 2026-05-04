import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, CardContent, CardHeader } from "@/components/ui/page-layout"
import SchoolSettingsForm from "@/components/settings/school-form"

export const metadata = { title: "School Settings — DriveReady" }

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"]

export default async function SchoolSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: org } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", profile.org_id)
    .single()

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="School Settings" description="Update your driving school information" />
      <Card>
        <CardHeader title="Basic Information" />
        <CardContent>
          <SchoolSettingsForm org={org} stateOptions={US_STATES} />
        </CardContent>
      </Card>
    </div>
  )
}
