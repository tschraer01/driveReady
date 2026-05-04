/**
 * Supabase database types for DriveReady.
 * Regenerate with: npx supabase gen types typescript --project-id hxgnqpnxvuuzjiumdikk > lib/supabase/types.ts
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = "admin" | "instructor" | "student" | "parent"
export type EnrollmentStatus = "active" | "completed" | "withdrawn" | "on_hold"
export type LessonStatus = "scheduled" | "completed" | "cancelled" | "no_show"
export type SkillResult = "pass" | "needs_work" | "not_evaluated"
export type VehicleDocType = "inspection" | "insurance" | "registration" | "other"
export type CertStatus = "draft" | "issued" | "voided"
export type InvoiceStatus = "draft" | "pending" | "sent" | "paid" | "overdue" | "voided" | "void"

// ─── Row shapes ───────────────────────────────────────────

export type OrgRow = {
  id: string; name: string; slug: string; custom_domain: string | null
  school_license_number: string | null; school_state: string; license_number: string | null
  phone: string | null; email: string | null; website: string | null
  address_line1: string | null; address_line2: string | null; address: string | null
  city: string | null; state: string | null; zip: string | null
  primary_color: string | null; secondary_color: string | null
  logo_url: string | null; subdomain: string | null
  stripe_account_id: string | null; stripe_onboarding_complete: boolean
  subscription_status: string; subscription_tier: string
  trial_ends_at: string | null; created_at: string; updated_at: string
}
export type OrgInsert = Omit<OrgRow, "created_at" | "updated_at"> & { id?: string }
export type OrgUpdate = Partial<OrgInsert>

export type OrgBrandingRow = {
  id: string; org_id: string; logo_url: string | null; favicon_url: string | null
  primary_color: string; secondary_color: string; accent_color: string; font_family: string
  email_from_name: string | null; email_from_address: string | null
  hide_driveready_branding: boolean; custom_footer_text: string | null
  created_at: string; updated_at: string
}
export type OrgBrandingInsert = Omit<OrgBrandingRow, "created_at" | "updated_at"> & { id?: string }
export type OrgBrandingUpdate = Partial<OrgBrandingInsert>

export type UserRow = {
  id: string; org_id: string; first_name: string; last_name: string
  email: string; phone: string | null; avatar_url: string | null
  is_active: boolean; created_at: string; updated_at: string
}
export type UserInsert = Omit<UserRow, "created_at" | "updated_at">
export type UserUpdate = Partial<UserInsert>

export type UserRoleRow = {
  id: string; user_id: string; org_id: string; role: UserRole; created_at: string
}
export type UserRoleInsert = Omit<UserRoleRow, "id" | "created_at"> & { id?: string }
export type UserRoleUpdate = Partial<UserRoleInsert>

export type InvitationRow = {
  id: string; org_id: string; email: string; role: UserRole; token: string
  first_name: string | null; last_name: string | null
  invited_by: string | null; accepted_at: string | null; is_used: boolean | null
  expires_at: string; created_at: string
}
export type InvitationInsert = Omit<InvitationRow, "id" | "created_at"> & { id?: string }
export type InvitationUpdate = Partial<InvitationInsert>

export type InstructorRow = {
  id: string; org_id: string; user_id: string; employee_number: string | null
  hire_date: string | null; notes: string | null; is_active: boolean
  created_at: string; updated_at: string
}
export type InstructorInsert = Omit<InstructorRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type InstructorUpdate = Partial<InstructorInsert>

export type InstructorLicenseRow = {
  id: string; org_id: string; instructor_id: string; state: string; license_type: string
  license_number: string; issued_date: string | null; expires_date: string
  document_url: string | null; ce_hours_required: number; ce_hours_completed: number
  notes: string | null; created_at: string; updated_at: string
}
export type InstructorLicenseInsert = Omit<InstructorLicenseRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type InstructorLicenseUpdate = Partial<InstructorLicenseInsert>

export type InstructorCeRecordRow = {
  id: string; org_id: string; instructor_id: string; license_id: string | null
  course_name: string; provider: string | null; completed_date: string; hours: number
  certificate_url: string | null; created_at: string; updated_at: string
}
export type InstructorCeRecordInsert = Omit<InstructorCeRecordRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type InstructorCeRecordUpdate = Partial<InstructorCeRecordInsert>

export type VehicleRow = {
  id: string; org_id: string; display_name: string; make: string; model: string; year: number
  license_plate: string; vin: string | null; dual_control: boolean; school_signage: boolean
  is_active: boolean; notes: string | null; created_at: string; updated_at: string
}
export type VehicleInsert = Omit<VehicleRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type VehicleUpdate = Partial<VehicleInsert>

export type VehicleDocumentRow = {
  id: string; org_id: string; vehicle_id: string; doc_type: VehicleDocType
  label: string | null; expires_date: string; document_url: string | null
  notes: string | null; created_at: string; updated_at: string
}
export type VehicleDocumentInsert = Omit<VehicleDocumentRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type VehicleDocumentUpdate = Partial<VehicleDocumentInsert>

export type StudentRow = {
  id: string; org_id: string; user_id: string | null; first_name: string; last_name: string
  email: string | null; phone: string | null; date_of_birth: string
  permit_number: string | null; permit_state: string | null; permit_issued: string | null
  permit_expires: string | null; address_line1: string | null; city: string | null
  state: string | null; zip: string | null; is_active: boolean; notes: string | null
  created_at: string; updated_at: string
}
export type StudentInsert = Omit<StudentRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type StudentUpdate = Partial<StudentInsert>

export type GuardianRow = {
  id: string; org_id: string; student_id: string; user_id: string | null
  first_name: string; last_name: string; email: string; phone: string | null
  relationship: string | null; receives_reminders: boolean; created_at: string; updated_at: string
}
export type GuardianInsert = Omit<GuardianRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type GuardianUpdate = Partial<GuardianInsert>

export type BtwPackageRow = {
  id: string; org_id: string; name: string; description: string | null
  total_hours: number; classroom_hours: number; price_cents: number; price: number
  is_active: boolean; created_at: string; updated_at: string
}
export type BtwPackageInsert = Omit<BtwPackageRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type BtwPackageUpdate = Partial<BtwPackageInsert>

export type EnrollmentRow = {
  id: string; org_id: string; student_id: string; package_id: string; instructor_id: string | null
  status: EnrollmentStatus; enrolled_date: string; completed_date: string | null
  total_hours_completed: number; classroom_hours_completed: number
  permit_number: string | null; permit_expiry: string | null
  notes: string | null; created_at: string; updated_at: string
}
export type EnrollmentInsert = Omit<EnrollmentRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type EnrollmentUpdate = Partial<EnrollmentInsert>

export type LessonRow = {
  id: string; org_id: string; enrollment_id: string; student_id: string; instructor_id: string
  vehicle_id: string | null; scheduled_start: string; scheduled_end: string
  status: LessonStatus; pickup_address: string | null; route_type: string | null
  lesson_number: number | null; actual_hours: number | null; notes: string | null
  created_at: string; updated_at: string
}
export type LessonInsert = Omit<LessonRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type LessonUpdate = Partial<LessonInsert>

export type BtwSessionRow = {
  id: string; org_id: string; lesson_id: string | null; enrollment_id: string
  student_id: string; instructor_id: string; vehicle_id: string | null
  session_date: string; start_time: string; end_time: string; duration_minutes: number
  hours_logged: number; route_type: string; starting_odometer: number | null
  ending_odometer: number | null; instructor_notes: string | null; submitted_at: string | null
  created_at: string; updated_at: string
}
export type BtwSessionInsert = Omit<BtwSessionRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type BtwSessionUpdate = Partial<BtwSessionInsert>

export type BtwSkillEvaluationRow = {
  id: string; org_id: string; session_id: string; skill_key: string; skill_label: string
  result: SkillResult; notes: string | null; created_at: string
}
export type BtwSkillEvaluationInsert = Omit<BtwSkillEvaluationRow, "id" | "created_at"> & { id?: string }

export type StateRuleRow = {
  id: string; state_code: string; state_name: string; min_btw_hours: number
  classroom_hours_req: number | null; night_driving_req: boolean; night_hours_required: number | null
  highway_hours_req: number | null; min_permit_hold_days: number | null
  certificate_form_name: string | null; certificate_notes: string | null
  instructor_license_name: string | null; ce_hours_per_cycle: number | null
  created_at: string; updated_at: string
}

export type DmvCertTemplateRow = {
  id: string; state_code: string; form_name: string; version: string | null
  template_json: Json; is_active: boolean; created_at: string; updated_at: string
}

export type DmvCertificateRow = {
  id: string; org_id: string; student_id: string; enrollment_id: string; state_code: string
  form_name: string; cert_number: string | null; hours_completed: number
  training_start: string; training_end: string
  instructor_id: string; issued_by: string | null; status: CertStatus; pdf_url: string | null
  issued_at: string | null; issued_date: string | null; voided_at: string | null; void_reason: string | null
  sent_to_student: boolean; sent_at: string | null; created_at: string; updated_at: string
}
export type DmvCertificateInsert = Omit<DmvCertificateRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type DmvCertificateUpdate = Partial<DmvCertificateInsert>

export type InvoiceRow = {
  id: string; org_id: string; student_id: string; enrollment_id: string | null
  invoice_number: string | null; status: InvoiceStatus; subtotal_cents: number; tax_cents: number
  total_cents: number; amount: number; due_date: string | null
  stripe_payment_intent_id: string | null; stripe_invoice_id: string | null
  paid_at: string | null; paid_date: string | null; notes: string | null
  created_at: string; updated_at: string
}
export type InvoiceInsert = Omit<InvoiceRow, "id" | "created_at" | "updated_at"> & { id?: string }
export type InvoiceUpdate = Partial<InvoiceInsert>

export type InvoiceLineItemRow = {
  id: string; org_id: string; invoice_id: string; description: string
  quantity: number; unit_price_cents: number; total_cents: number; created_at: string
}
export type InvoiceLineItemInsert = Omit<InvoiceLineItemRow, "id" | "created_at"> & { id?: string }

// ─── Database type ────────────────────────────────────────
// The `Relationships` field is required by supabase-js v2.50+ to resolve Row types.

type R = { Relationships: [] }

export interface Database {
  public: {
    Tables: {
      organizations:            { Row: OrgRow;                Insert: OrgInsert;                Update: OrgUpdate                } & R
      org_branding:             { Row: OrgBrandingRow;        Insert: OrgBrandingInsert;        Update: OrgBrandingUpdate        } & R
      users:                    { Row: UserRow;               Insert: UserInsert;               Update: UserUpdate               } & R
      user_roles:               { Row: UserRoleRow;           Insert: UserRoleInsert;           Update: UserRoleUpdate           } & R
      invitations:              { Row: InvitationRow;         Insert: InvitationInsert;         Update: InvitationUpdate         } & R
      instructors:              { Row: InstructorRow;         Insert: InstructorInsert;         Update: InstructorUpdate         } & R
      instructor_licenses:      { Row: InstructorLicenseRow;  Insert: InstructorLicenseInsert;  Update: InstructorLicenseUpdate  } & R
      instructor_ce_records:    { Row: InstructorCeRecordRow; Insert: InstructorCeRecordInsert; Update: InstructorCeRecordUpdate } & R
      vehicles:                 { Row: VehicleRow;            Insert: VehicleInsert;            Update: VehicleUpdate            } & R
      vehicle_documents:        { Row: VehicleDocumentRow;    Insert: VehicleDocumentInsert;    Update: VehicleDocumentUpdate    } & R
      students:                 { Row: StudentRow;            Insert: StudentInsert;            Update: StudentUpdate            } & R
      guardians:                { Row: GuardianRow;           Insert: GuardianInsert;           Update: GuardianUpdate           } & R
      btw_packages:             { Row: BtwPackageRow;         Insert: BtwPackageInsert;         Update: BtwPackageUpdate         } & R
      enrollments:              { Row: EnrollmentRow;         Insert: EnrollmentInsert;         Update: EnrollmentUpdate         } & R
      lessons:                  { Row: LessonRow;             Insert: LessonInsert;             Update: LessonUpdate             } & R
      btw_sessions:             { Row: BtwSessionRow;         Insert: BtwSessionInsert;         Update: BtwSessionUpdate         } & R
      btw_skill_evaluations:    { Row: BtwSkillEvaluationRow; Insert: BtwSkillEvaluationInsert; Update: Partial<BtwSkillEvaluationInsert> } & R
      state_rules:              { Row: StateRuleRow;          Insert: Omit<StateRuleRow, "id" | "created_at" | "updated_at"> & { id?: string }; Update: Partial<StateRuleRow> } & R
      dmv_certificate_templates:{ Row: DmvCertTemplateRow;   Insert: Omit<DmvCertTemplateRow, "id" | "created_at" | "updated_at"> & { id?: string }; Update: Partial<DmvCertTemplateRow> } & R
      dmv_certificates:         { Row: DmvCertificateRow;    Insert: DmvCertificateInsert;     Update: DmvCertificateUpdate     } & R
      invoices:                 { Row: InvoiceRow;            Insert: InvoiceInsert;            Update: InvoiceUpdate            } & R
      invoice_line_items:       { Row: InvoiceLineItemRow;   Insert: InvoiceLineItemInsert;    Update: Partial<InvoiceLineItemInsert> } & R
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      enrollment_status: EnrollmentStatus
      lesson_status: LessonStatus
      skill_result: SkillResult
      vehicle_doc_type: VehicleDocType
      cert_status: CertStatus
      invoice_status: InvoiceStatus
    }
    CompositeTypes: Record<string, never>
  }
}
