import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card } from "@/components/ui/page-layout"
import { FileText, CheckCircle, Clock } from "lucide-react"

export const metadata = { title: "Certificate — DriveReady" }

export default async function ParentCertificatePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()

  const { data: guardian } = await supabase
    .from("guardians")
    .select("student_id")
    .eq("email", user.email!)
    .maybeSingle()

  const studentId = (guardian as { student_id: string } | null)?.student_id

  const [{ data: rawEnrollment }, { data: cert }] = await Promise.all([
    studentId
      ? supabase
          .from("enrollments")
          .select("total_hours_completed, btw_packages(name, total_hours)")
          .eq("student_id", studentId)
          .eq("status", "active")
          .single()
      : Promise.resolve({ data: null }),
    studentId
      ? supabase
          .from("dmv_certificates")
          .select("status, issued_date, cert_number, pdf_url")
          .eq("org_id", profile?.org_id ?? "")
          .order("issued_date", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  type EnrollmentWithPkg = {
    total_hours_completed: number
    btw_packages: { name: string; total_hours: number } | null
  }
  const enrollment = rawEnrollment as unknown as EnrollmentWithPkg | null

  const pkg = enrollment?.btw_packages
  const isComplete = pkg && enrollment && enrollment.total_hours_completed >= pkg.total_hours

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Certificate Status" description="DMV completion certificate" />
      <Card>
        {cert && cert.status === "issued" ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <div>
              <h2 className="text-xl font-semibold">Certificate Issued!</h2>
              <p className="text-muted-foreground mt-1">Issued on {cert.issued_date ? new Date(cert.issued_date).toLocaleDateString() : "—"}</p>
              <p className="text-sm font-mono text-muted-foreground">Certificate #: {cert.cert_number ?? "—"}</p>
            </div>
            {cert.pdf_url && (
              <a href={cert.pdf_url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
                <FileText className="h-4 w-4" /> Download PDF
              </a>
            )}
          </div>
        ) : isComplete ? (
          <div className="p-6 text-center space-y-4">
            <Clock className="h-16 w-16 text-yellow-500 mx-auto" />
            <div>
              <h2 className="text-xl font-semibold">All hours completed!</h2>
              <p className="text-muted-foreground mt-1">Awaiting certificate issuance from the driving school.</p>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <p className="text-sm text-muted-foreground">Training is in progress.</p>
            {enrollment && pkg && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>{enrollment.total_hours_completed} / {pkg.total_hours}h completed</span>
                  <span>{Math.round((enrollment.total_hours_completed / pkg.total_hours) * 100)}%</span>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-3 rounded-full bg-primary"
                    style={{ width: `${Math.min(100, Math.round((enrollment.total_hours_completed / pkg.total_hours) * 100))}%` }} />
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
