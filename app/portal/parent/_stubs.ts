import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { Calendar, ClipboardList, FileText, Receipt } from "lucide-react"

// Redirect-based pages for parent portal — each just shows the child's equivalent view
export { default as StudentSchedulePage } from "@/app/portal/student/schedule/page"
