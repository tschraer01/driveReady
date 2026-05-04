import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { FileText, CheckCircle, Clock } from "lucide-react"

export const metadata = { title: "Certificate — DriveReady" }

export default async function StudentCertificatePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("org_id", profile?.org_id ?? "")
    .eq("email", user.email!)
    .maybeSingle()

  const [{ data: rawEnrollment }, { data: cert }] = await Promise.all([
    student
      ? supabase
          .from("enrollments")
          .select("id, total_hours_completed, status, btw_packages(name, total_hours)")
          .eq("student_id", student.id)
          .eq("status", "active")
          .single()
      : Promise.resolve({ data: null }),
    student
      ? supabase
          .from("dmv_certificates")
          .select("id, status, issued_date, cert_number, pdf_url")
          .eq("org_id", profile?.org_id ?? "")
          .order("issued_date", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  type EnrollmentWithPkg = {
    id: string; total_hours_completed: number; status: string
    btw_packages: { name: string; total_hours: number } | null
  }
  const enrollment = rawEnrollment as unknown as EnrollmentWithPkg | null

  const pkg = enrollment?.btw_packages
  const isComplete = pkg && enrollment && enrollment.total_hours_completed >= pkg.total_hours

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="DMV Certificate" description="Your driving completion certificate" />

      {cert && cert.status === "issued" ? (
        <Card>
          <div className="p-6 text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <div>
              <h2 className="text-xl font-semibold text-foreground">Certificate Issued!</h2>
              <p className="text-muted-foreground mt-1">
                Issued on {cert.issued_date ? new Date(cert.issued_date).toLocaleDateString() : "—"}
              </p>
              <p className="text-sm text-muted-foreground font-mono mt-1">
                Certificate #: {cert.cert_number ?? "—"}
              </p>
            </div>
            {cert.pdf_url && (
              <a
                href={cert.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <FileText className="h-4 w-4" />
                Download Certificate PDF
              </a>
            )}
          </div>
        </Card>
      ) : isComplete ? (
        <Card>
          <div className="p-6 text-center space-y-4">
            <Clock className="h-16 w-16 text-yellow-500 mx-auto" />
            <div>
              <h2 className="text-xl font-semibold">You've completed your hours!</h2>
              <p className="text-muted-foreground mt-1">
                Your driving school will review and issue your certificate shortly.
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-muted-foreground" />
              <div>
                <h2 className="font-semibold">In Progress</h2>
                <p className="text-sm text-muted-foreground">
                  Complete all required training hours to receive your certificate.
                </p>
              </div>
            </div>
            {enrollment && pkg && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">
                    {enrollment.total_hours_completed} / {pkg.total_hours} hours completed
                  </span>
                  <span className="font-medium">
                    {Math.round((enrollment.total_hours_completed / pkg.total_hours) * 100)}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div
                    className="h-3 rounded-full bg-primary"
                    style={{
                      width: `${Math.min(100, Math.round((enrollment.total_hours_completed / pkg.total_hours) * 100))}%`
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.max(0, pkg.total_hours - enrollment.total_hours_completed)} hours remaining
                </p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
