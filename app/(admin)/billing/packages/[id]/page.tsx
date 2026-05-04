import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { PageHeader, Card, CardContent } from "@/components/ui/page-layout"
import PackageForm from "@/components/billing/package-form"
import { updatePackage } from "../actions"

export const metadata = { title: "Edit Package — DriveReady" }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditPackagePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const { data: pkg } = await supabase
    .from("btw_packages")
    .select("*")
    .eq("id", id)
    .eq("org_id", profile?.org_id ?? "")
    .single()

  if (!pkg) notFound()

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Edit Package" description={pkg.name} />
      <Card>
        <CardContent>
          <PackageForm pkg={pkg} action={updatePackage} />
        </CardContent>
      </Card>
    </div>
  )
}
