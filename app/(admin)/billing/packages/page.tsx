import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Package, Plus } from "lucide-react"
import Link from "next/link"

export const metadata = { title: "Packages — DriveReady" }

type PackageRow = {
  id: string
  name: string
  description: string | null
  price_cents: number
  total_hours: number
  classroom_hours: number | null
  is_active: boolean
}

export default async function PackagesPage() {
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
    .select("id, name, description, price_cents, total_hours, classroom_hours, is_active")
    .eq("org_id", profile.org_id)
    .order("created_at")

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Training Packages"
        description="Define the BTW training packages offered by your school"
        action={
          <Link href="/billing/packages/new" className={buttonVariants({})}>
            <Plus className="h-4 w-4 mr-2" />
            Add Package
          </Link>
        }
      />

      <Card>
        {!packages || packages.length === 0 ? (
          <EmptyState
            icon={<Package className="h-10 w-10" />}
            title="No packages yet"
            description="Add your first training package to get started"
            action={
              <Link href="/billing/packages/new" className={buttonVariants({})}>Add Package</Link>
            }
          />
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Package Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">BTW Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Classroom</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Price</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {(packages as PackageRow[]).map((pkg) => (
                  <tr key={pkg.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{pkg.name}</p>
                      {pkg.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 max-w-xs truncate">
                          {pkg.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{pkg.total_hours}h</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {pkg.classroom_hours ? `${pkg.classroom_hours}h` : "—"}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      ${(pkg.price_cents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      {statusBadge(pkg.is_active ? "active" : "inactive")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/billing/packages/${pkg.id}`}
                        className="text-xs text-primary hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
