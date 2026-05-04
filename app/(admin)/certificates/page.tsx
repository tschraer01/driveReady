import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { statusBadge } from "@/components/ui/badge"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { FileText, CheckCircle, AlertCircle } from "lucide-react"
import IssueCertButton from "@/components/certificates/issue-cert-button"

export const metadata = { title: "DMV Certificates — DriveReady" }

type EnrollmentRow = {
  id: string
  total_hours_completed: number
  students: { first_name: string; last_name: string; email: string } | null
  btw_packages: { name: string; total_hours: number } | null
}

type CertRow = {
  id: string
  enrollment_id: string
  status: string
  issued_date: string | null
  cert_number: string | null
  void_reason: string | null
  students: { first_name: string; last_name: string } | null
}

export default async function CertificatesPage() {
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

  const [
    { data: enrollments },
    { data: issuedCerts },
  ] = await Promise.all([
    supabase
      .from("enrollments")
      .select(
        "id, total_hours_completed, students(first_name, last_name, email), btw_packages(name, total_hours)"
      )
      .eq("org_id", orgId)
      .eq("status", "active"),
    supabase
      .from("dmv_certificates")
      .select("id, enrollment_id, status, issued_date, cert_number, void_reason, students(first_name, last_name)")
      .eq("org_id", orgId)
      .order("issued_date", { ascending: false }),
  ])

  const issuedIds = new Set((issuedCerts ?? []).map((c: CertRow) => c.enrollment_id))
  const certsReady = ((enrollments ?? []) as unknown as EnrollmentRow[]).filter((e) => {
    const pkg = e.btw_packages
    return pkg && e.total_hours_completed >= pkg.total_hours && !issuedIds.has(e.id)
  })

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="DMV Certificates"
        description="Issue and manage driving completion certificates"
      />

      {/* Ready to Issue */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            Ready to Issue ({certsReady.length})
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            These students have completed all required hours.
          </p>
          {certsReady.length === 0 ? (
            <EmptyState
              icon={<CheckCircle className="h-8 w-8" />}
              title="No certificates ready"
              description="Students will appear here when they complete their required hours"
            />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Student</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Package</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Hours</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Email</th>
                    <th className="px-4 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {certsReady.map((e) => (
                    <tr key={e.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-3 font-medium">
                        {e.students ? `${e.students.first_name} ${e.students.last_name}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {e.btw_packages?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {e.total_hours_completed} / {e.btw_packages?.total_hours}h
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {e.students?.email ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <IssueCertButton enrollmentId={e.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Certificate History */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Certificate History ({issuedCerts?.length ?? 0})
          </h3>
          {!issuedCerts || issuedCerts.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-8 w-8" />}
              title="No certificates issued"
              description="Issued certificates will appear here"
            />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Student</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Cert Number</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Issued Date</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {(issuedCerts as CertRow[]).map((cert) => (
                    <tr key={cert.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-3 font-medium">
                        {cert.students
                          ? `${cert.students.first_name} ${cert.students.last_name}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {cert.cert_number ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {cert.issued_date
                          ? new Date(cert.issued_date).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3">{statusBadge(cert.status)}</td>
                      <td className="px-4 py-3 text-right">
                        {cert.status === "issued" && (
                          <Link
                            href={`/api/v1/certificates/${cert.id}/download`}
                            className="text-xs text-primary hover:underline"
                          >
                            Download
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
