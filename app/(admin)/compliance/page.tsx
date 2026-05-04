import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { ShieldCheck, Car, AlertTriangle } from "lucide-react"
import Link from "next/link"

export const metadata = { title: "Compliance — DriveReady" }

type LicenseRow = {
  id: string
  license_type: string
  license_number: string | null
  issued_date: string | null
  expires_date: string
  ce_hours_required: number | null
  ce_hours_completed: number | null
  instructors: { users: { first_name: string; last_name: string } | null } | null
}

type VehicleRow = {
  id: string
  display_name: string
  make: string | null
  model: string | null
  year: number | null
  license_plate: string | null
  is_active: boolean
}

type VehicleDocRow = {
  id: string
  vehicle_id: string
  doc_type: string
  label: string | null
  expires_date: string
  vehicles: { display_name: string } | null
}

function daysUntil(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export default async function CompliancePage() {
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

  const { org_id: orgId } = profile

  const [{ data: licenses }, { data: vehicles }, { data: vehicleDocs }] =
    await Promise.all([
      supabase
        .from("instructor_licenses")
        .select(
          "id, license_type, license_number, issued_date, expires_date, ce_hours_required, ce_hours_completed, instructors(users(first_name, last_name))"
        )
        .eq("org_id", orgId)
        .order("expires_date"),
      supabase
        .from("vehicles")
        .select("id, display_name, make, model, year, license_plate, is_active")
        .eq("org_id", orgId)
        .order("display_name"),
      supabase
        .from("vehicle_documents")
        .select("id, vehicle_id, doc_type, label, expires_date, vehicles(display_name)")
        .eq("org_id", orgId)
        .order("expires_date"),
    ])

  const today = new Date().toISOString().split("T")[0]
  const warnDate = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Compliance"
        description="Track instructor licenses and fleet vehicle documentation"
      />

      {/* Instructor Licenses */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            Instructor Licenses
          </h3>
          {!licenses || licenses.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="h-8 w-8" />}
              title="No licenses found"
              description="Add instructors and their licenses in Settings → Users"
            />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Instructor</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">License Type</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">License #</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Expires</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">CE Hours</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {(licenses as LicenseRow[]).map((lic) => {
                    const days = daysUntil(lic.expires_date)
                    const expired = lic.expires_date < today
                    const warning = !expired && lic.expires_date <= warnDate
                    return (
                      <tr key={lic.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                        <td className="px-4 py-3 font-medium">
                          {lic.instructors?.users
                            ? `${lic.instructors.users.first_name} ${lic.instructors.users.last_name}`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{lic.license_type}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                          {lic.license_number ?? "—"}
                        </td>
                        <td className="px-4 py-3">
                          {new Date(lic.expires_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {lic.ce_hours_required
                            ? `${lic.ce_hours_completed ?? 0} / ${lic.ce_hours_required}h`
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {expired ? (
                            <span className="flex items-center gap-1 text-xs text-red-600">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Expired
                            </span>
                          ) : warning ? (
                            <span className="flex items-center gap-1 text-xs text-yellow-600">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {days}d left
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">{days}d left</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Fleet Vehicles */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Car className="h-4 w-4 text-muted-foreground" />
            Fleet Vehicles
          </h3>
          {!vehicles || vehicles.length === 0 ? (
            <EmptyState
              icon={<Car className="h-8 w-8" />}
              title="No vehicles"
              description="Add vehicles in Settings → School"
            />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Vehicle</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Year / Make / Model</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Plate</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(vehicles as VehicleRow[]).map((v) => (
                    <tr key={v.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-3 font-medium">{v.display_name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {[v.year, v.make, v.model].filter(Boolean).join(" ") || "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {v.license_plate ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        {statusBadge(v.is_active ? "active" : "inactive")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Vehicle Documents */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            Vehicle Documents &amp; Registrations
          </h3>
          {!vehicleDocs || vehicleDocs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No vehicle documents on file.</p>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Vehicle</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Document</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Expires</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {(vehicleDocs as VehicleDocRow[]).map((doc) => {
                    const days = daysUntil(doc.expires_date)
                    const expired = doc.expires_date < today
                    const warning = !expired && doc.expires_date <= warnDate
                    return (
                      <tr key={doc.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                        <td className="px-4 py-3">{doc.vehicles?.display_name ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {doc.label ?? doc.doc_type.replace(/_/g, " ")}
                        </td>
                        <td className="px-4 py-3">
                          {new Date(doc.expires_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          {expired ? (
                            <span className="flex items-center gap-1 text-xs text-red-600">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Expired
                            </span>
                          ) : warning ? (
                            <span className="flex items-center gap-1 text-xs text-yellow-600">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {days}d left
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">{days}d left</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
