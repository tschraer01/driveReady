import { PageHeader, Card, CardContent } from "@/components/ui/page-layout"
import PackageForm from "@/components/billing/package-form"
import { createPackage } from "../actions"

export const metadata = { title: "New Package — DriveReady" }

export default function NewPackagePage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader title="New Package" description="Create a training package" />
      <Card>
        <CardContent>
          <PackageForm action={createPackage} />
        </CardContent>
      </Card>
    </div>
  )
}
