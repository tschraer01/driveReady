-- ============================================================
-- DriveReady — Full Database Schema Migration
-- Run this in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ──────────────────────────────────────────────────────────
-- ENUMS
-- ──────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('admin', 'instructor', 'student', 'parent');
CREATE TYPE enrollment_status AS ENUM ('active', 'completed', 'withdrawn', 'on_hold');
CREATE TYPE lesson_status AS ENUM ('scheduled', 'completed', 'cancelled', 'no_show');
CREATE TYPE skill_result AS ENUM ('pass', 'needs_work', 'not_evaluated');
CREATE TYPE vehicle_doc_type AS ENUM ('inspection', 'insurance', 'registration', 'other');
CREATE TYPE cert_status AS ENUM ('draft', 'issued', 'voided');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'voided');

-- ──────────────────────────────────────────────────────────
-- UPDATED_AT TRIGGER (reused by all tables)
-- ──────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ──────────────────────────────────────────────────────────
-- 3.1 organizations
-- ──────────────────────────────────────────────────────────
CREATE TABLE organizations (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                        TEXT NOT NULL,
  slug                        TEXT UNIQUE NOT NULL,
  custom_domain               TEXT UNIQUE,
  school_license_number       TEXT,
  school_state                CHAR(2) NOT NULL,
  phone                       TEXT,
  address_line1               TEXT,
  address_line2               TEXT,
  city                        TEXT,
  state                       CHAR(2),
  zip                         TEXT,
  stripe_account_id           TEXT,
  stripe_onboarding_complete  BOOLEAN DEFAULT false,
  subscription_status         TEXT DEFAULT 'trialing',
  subscription_tier           TEXT DEFAULT 'school',
  trial_ends_at               TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ DEFAULT now(),
  updated_at                  TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.2 org_branding
-- ──────────────────────────────────────────────────────────
CREATE TABLE org_branding (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                    UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  logo_url                  TEXT,
  favicon_url               TEXT,
  primary_color             TEXT DEFAULT '#185FA5',
  secondary_color           TEXT DEFAULT '#0C447C',
  accent_color              TEXT DEFAULT '#E6F1FB',
  font_family               TEXT DEFAULT 'Inter',
  email_from_name           TEXT,
  email_from_address        TEXT,
  hide_driveready_branding  BOOLEAN DEFAULT false,
  custom_footer_text        TEXT,
  created_at                TIMESTAMPTZ DEFAULT now(),
  updated_at                TIMESTAMPTZ DEFAULT now(),
  UNIQUE(org_id)
);
CREATE TRIGGER trg_org_branding_updated_at
  BEFORE UPDATE ON org_branding
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.3 users (extends auth.users)
-- ──────────────────────────────────────────────────────────
CREATE TABLE users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  avatar_url  TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.4 user_roles
-- ──────────────────────────────────────────────────────────
CREATE TABLE user_roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role        user_role NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, org_id, role)
);

-- ──────────────────────────────────────────────────────────
-- 3.5 invitations
-- ──────────────────────────────────────────────────────────
CREATE TABLE invitations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        user_role NOT NULL,
  token       TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  invited_by  UUID REFERENCES users(id),
  accepted_at TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ DEFAULT now() + interval '7 days',
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ──────────────────────────────────────────────────────────
-- 3.6 instructors
-- ──────────────────────────────────────────────────────────
CREATE TABLE instructors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  employee_number TEXT,
  hire_date       DATE,
  notes           TEXT,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE(org_id, user_id)
);
CREATE TRIGGER trg_instructors_updated_at
  BEFORE UPDATE ON instructors
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.7 instructor_licenses
-- ──────────────────────────────────────────────────────────
CREATE TABLE instructor_licenses (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id              UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  instructor_id       UUID NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
  state               CHAR(2) NOT NULL,
  license_type        TEXT NOT NULL,
  license_number      TEXT NOT NULL,
  issued_date         DATE,
  expires_date        DATE NOT NULL,
  document_url        TEXT,
  ce_hours_required   INT DEFAULT 0,
  ce_hours_completed  INT DEFAULT 0,
  notes               TEXT,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_instructor_licenses_updated_at
  BEFORE UPDATE ON instructor_licenses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.8 instructor_ce_records
-- ──────────────────────────────────────────────────────────
CREATE TABLE instructor_ce_records (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  instructor_id   UUID NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
  license_id      UUID REFERENCES instructor_licenses(id),
  course_name     TEXT NOT NULL,
  provider        TEXT,
  completed_date  DATE NOT NULL,
  hours           NUMERIC(4,1) NOT NULL CHECK (hours > 0),
  certificate_url TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_instructor_ce_records_updated_at
  BEFORE UPDATE ON instructor_ce_records
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.9 vehicles
-- ──────────────────────────────────────────────────────────
CREATE TABLE vehicles (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  display_name   TEXT NOT NULL,
  make           TEXT NOT NULL,
  model          TEXT NOT NULL,
  year           INT NOT NULL,
  license_plate  TEXT NOT NULL,
  vin            TEXT,
  dual_control   BOOLEAN DEFAULT true,
  school_signage BOOLEAN DEFAULT true,
  is_active      BOOLEAN DEFAULT true,
  notes          TEXT,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.10 vehicle_documents
-- ──────────────────────────────────────────────────────────
CREATE TABLE vehicle_documents (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id       UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  vehicle_id   UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  doc_type     vehicle_doc_type NOT NULL,
  label        TEXT,
  expires_date DATE NOT NULL,
  document_url TEXT,
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_vehicle_documents_updated_at
  BEFORE UPDATE ON vehicle_documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.11 students
-- ──────────────────────────────────────────────────────────
CREATE TABLE students (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id        UUID REFERENCES users(id),
  first_name     TEXT NOT NULL,
  last_name      TEXT NOT NULL,
  email          TEXT,
  phone          TEXT,
  date_of_birth  DATE NOT NULL,
  permit_number  TEXT,
  permit_state   CHAR(2),
  permit_issued  DATE,
  permit_expires DATE,
  address_line1  TEXT,
  city           TEXT,
  state          CHAR(2),
  zip            TEXT,
  is_active      BOOLEAN DEFAULT true,
  notes          TEXT,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.12 guardians
-- ──────────────────────────────────────────────────────────
CREATE TABLE guardians (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id              UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  student_id          UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  user_id             UUID REFERENCES users(id),
  first_name          TEXT NOT NULL,
  last_name           TEXT NOT NULL,
  email               TEXT NOT NULL,
  phone               TEXT,
  relationship        TEXT,
  receives_reminders  BOOLEAN DEFAULT true,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_guardians_updated_at
  BEFORE UPDATE ON guardians
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.13 btw_packages
-- ──────────────────────────────────────────────────────────
CREATE TABLE btw_packages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id       UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT,
  total_hours  NUMERIC(4,1) NOT NULL,
  price_cents  INT NOT NULL,
  is_active    BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_btw_packages_updated_at
  BEFORE UPDATE ON btw_packages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.14 enrollments
-- ──────────────────────────────────────────────────────────
CREATE TABLE enrollments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  student_id            UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  package_id            UUID NOT NULL REFERENCES btw_packages(id),
  instructor_id         UUID REFERENCES instructors(id),
  status                enrollment_status DEFAULT 'active',
  enrolled_date         DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_date        DATE,
  total_hours_completed NUMERIC(4,1) DEFAULT 0,
  notes                 TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_enrollments_updated_at
  BEFORE UPDATE ON enrollments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.15 lessons
-- ──────────────────────────────────────────────────────────
CREATE TABLE lessons (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  enrollment_id   UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  student_id      UUID NOT NULL REFERENCES students(id),
  instructor_id   UUID NOT NULL REFERENCES instructors(id),
  vehicle_id      UUID REFERENCES vehicles(id),
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end   TIMESTAMPTZ NOT NULL,
  status          lesson_status DEFAULT 'scheduled',
  pickup_address  TEXT,
  route_type      TEXT,
  lesson_number   INT,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_lessons_updated_at
  BEFORE UPDATE ON lessons
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.16 btw_sessions
-- ──────────────────────────────────────────────────────────
CREATE TABLE btw_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id            UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lesson_id         UUID REFERENCES lessons(id),
  enrollment_id     UUID NOT NULL REFERENCES enrollments(id),
  student_id        UUID NOT NULL REFERENCES students(id),
  instructor_id     UUID NOT NULL REFERENCES instructors(id),
  vehicle_id        UUID REFERENCES vehicles(id),
  session_date      DATE NOT NULL,
  start_time        TIME NOT NULL,
  end_time          TIME NOT NULL,
  duration_minutes  INT NOT NULL,
  hours_logged      NUMERIC(4,2) NOT NULL,
  route_type        TEXT NOT NULL,
  starting_odometer INT,
  ending_odometer   INT,
  instructor_notes  TEXT,
  submitted_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_btw_sessions_updated_at
  BEFORE UPDATE ON btw_sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.17 btw_skill_evaluations
-- ──────────────────────────────────────────────────────────
CREATE TABLE btw_skill_evaluations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  session_id  UUID NOT NULL REFERENCES btw_sessions(id) ON DELETE CASCADE,
  skill_key   TEXT NOT NULL,
  skill_label TEXT NOT NULL,
  result      skill_result NOT NULL,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ──────────────────────────────────────────────────────────
-- 3.18 state_rules
-- ──────────────────────────────────────────────────────────
CREATE TABLE state_rules (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_code              CHAR(2) UNIQUE NOT NULL,
  state_name              TEXT NOT NULL,
  min_btw_hours           NUMERIC(4,1) NOT NULL DEFAULT 6,
  classroom_hours_req     NUMERIC(4,1),
  night_driving_req       BOOLEAN DEFAULT false,
  night_hours_required    NUMERIC(4,1),
  highway_hours_req       NUMERIC(4,1),
  min_permit_hold_days    INT,
  certificate_form_name   TEXT,
  certificate_notes       TEXT,
  instructor_license_name TEXT,
  ce_hours_per_cycle      INT,
  created_at              TIMESTAMPTZ DEFAULT now(),
  updated_at              TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_state_rules_updated_at
  BEFORE UPDATE ON state_rules
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.19 dmv_certificate_templates
-- ──────────────────────────────────────────────────────────
CREATE TABLE dmv_certificate_templates (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_code    CHAR(2) NOT NULL,
  form_name     TEXT NOT NULL,
  version       TEXT,
  template_json JSONB NOT NULL,
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(state_code, form_name)
);
CREATE TRIGGER trg_dmv_certificate_templates_updated_at
  BEFORE UPDATE ON dmv_certificate_templates
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.20 dmv_certificates
-- ──────────────────────────────────────────────────────────
CREATE TABLE dmv_certificates (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id           UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  student_id       UUID NOT NULL REFERENCES students(id),
  enrollment_id    UUID NOT NULL REFERENCES enrollments(id),
  state_code       CHAR(2) NOT NULL,
  form_name        TEXT NOT NULL,
  hours_completed  NUMERIC(4,1) NOT NULL,
  training_start   DATE NOT NULL,
  training_end     DATE NOT NULL,
  instructor_id    UUID NOT NULL REFERENCES instructors(id),
  issued_by        UUID NOT NULL REFERENCES users(id),
  status           cert_status DEFAULT 'draft',
  pdf_url          TEXT,
  issued_at        TIMESTAMPTZ,
  voided_at        TIMESTAMPTZ,
  void_reason      TEXT,
  sent_to_student  BOOLEAN DEFAULT false,
  sent_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT now(),
  updated_at       TIMESTAMPTZ DEFAULT now()
);
CREATE TRIGGER trg_dmv_certificates_updated_at
  BEFORE UPDATE ON dmv_certificates
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.21 invoices
-- ──────────────────────────────────────────────────────────
CREATE TABLE invoices (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                   UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  student_id               UUID NOT NULL REFERENCES students(id),
  enrollment_id            UUID REFERENCES enrollments(id),
  invoice_number           TEXT NOT NULL,
  status                   invoice_status DEFAULT 'draft',
  subtotal_cents           INT NOT NULL,
  tax_cents                INT DEFAULT 0,
  total_cents              INT NOT NULL,
  due_date                 DATE,
  stripe_payment_intent_id TEXT,
  stripe_invoice_id        TEXT,
  paid_at                  TIMESTAMPTZ,
  notes                    TEXT,
  created_at               TIMESTAMPTZ DEFAULT now(),
  updated_at               TIMESTAMPTZ DEFAULT now(),
  UNIQUE(org_id, invoice_number)
);
CREATE TRIGGER trg_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ──────────────────────────────────────────────────────────
-- 3.22 invoice_line_items
-- ──────────────────────────────────────────────────────────
CREATE TABLE invoice_line_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id           UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  invoice_id       UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description      TEXT NOT NULL,
  quantity         NUMERIC(6,2) DEFAULT 1,
  unit_price_cents INT NOT NULL,
  total_cents      INT NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Helper: get the current user's org_id from the users table
CREATE OR REPLACE FUNCTION auth_org_id()
RETURNS UUID
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT org_id FROM users WHERE id = auth.uid()
$$;

-- Helper: check if current user has a specific role in their org
CREATE OR REPLACE FUNCTION auth_has_role(required_role user_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
      AND org_id = auth_org_id()
      AND role = required_role
  )
$$;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION auth_is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT auth_has_role('admin')
$$;

-- Enable RLS and create org-scoped policies for each tenant table
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'org_branding','users','user_roles','invitations',
    'instructors','instructor_licenses','instructor_ce_records',
    'vehicles','vehicle_documents',
    'students','guardians',
    'btw_packages','enrollments','lessons','btw_sessions','btw_skill_evaluations',
    'dmv_certificates','invoices','invoice_line_items'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format(
      'CREATE POLICY "org_isolation" ON %I FOR ALL
       USING (org_id = auth_org_id())
       WITH CHECK (org_id = auth_org_id())',
      tbl
    );
  END LOOP;
END$$;

-- state_rules and dmv_certificate_templates are global (no org_id) — read-only for authenticated users
ALTER TABLE state_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "authenticated_read" ON state_rules FOR SELECT USING (auth.uid() IS NOT NULL);

ALTER TABLE dmv_certificate_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "authenticated_read" ON dmv_certificate_templates FOR SELECT USING (auth.uid() IS NOT NULL);

-- ============================================================
-- JWT CUSTOM CLAIMS — sets org_id, role, org_slug on auth token
-- ============================================================
CREATE OR REPLACE FUNCTION set_jwt_claims()
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  _org_id   UUID;
  _role     TEXT;
  _org_slug TEXT;
BEGIN
  SELECT u.org_id, ur.role::TEXT, o.slug
    INTO _org_id, _role, _org_slug
    FROM users u
    JOIN user_roles ur ON ur.user_id = u.id AND ur.org_id = u.org_id
    JOIN organizations o ON o.id = u.org_id
   WHERE u.id = auth.uid()
   LIMIT 1;

  PERFORM set_config('request.jwt.claims',
    json_build_object(
      'org_id',   _org_id,
      'role',     _role,
      'org_slug', _org_slug
    )::TEXT,
    true
  );
END;
$$;

-- ============================================================
-- STORAGE BUCKETS (run via Supabase dashboard or CLI)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('org-branding', 'org-branding', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('certificates', 'certificates', false);
