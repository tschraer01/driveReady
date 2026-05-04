import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, CardContent, CardHeader } from "@/components/ui/page-layout"
import BrandingForm from "@/components/settings/branding-form"

export const metadata = { title: "Branding — DriveReady" }

export default async function BrandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const [{ data: org }, { data: branding }] = await Promise.all([
    supabase.from("organizations").select("name, subdomain").eq("id", profile.org_id).single(),
    supabase.from("org_branding").select("*").eq("org_id", profile.org_id).maybeSingle(),
  ])

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Branding"
        description="Customize your school's logo, colors, and subdomain"
      />
      <Card>
        <CardHeader title="School Branding" />
        <CardContent>
          <BrandingForm org={org} branding={branding} orgId={profile.org_id} />
        </CardContent>
      </Card>
    </div>
  )
}
