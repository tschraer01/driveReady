import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

// GET /api/v1/certificates/[id]/download — redirect to PDF or return stub
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: cert } = await supabase
    .from("dmv_certificates")
    .select("pdf_url, cert_number")
    .eq("id", id)
    .single()

  if (!cert) return NextResponse.json({ error: "Certificate not found" }, { status: 404 })
  if (cert.pdf_url) return NextResponse.redirect(cert.pdf_url)

  // Placeholder — PDF generation can be wired to a PDF service later
  return NextResponse.json({ message: "PDF generation coming soon", cert_number: cert.cert_number })
}
