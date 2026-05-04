-- Migration: Add missing tables not in initial schema
-- Run: npx supabase db push (or paste in Supabase SQL editor)

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES auth.users(id),
  action        TEXT NOT NULL,          -- e.g. 'student.create', 'invoice.void'
  resource_type TEXT,                   -- e.g. 'student', 'invoice'
  resource_id   UUID,
  metadata      JSONB DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Notification settings table (per org)
CREATE TABLE IF NOT EXISTS notification_settings (
  id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                     UUID UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
  license_expiry_days        INT DEFAULT 30,
  btw_hours_threshold        NUMERIC DEFAULT 1,
  overdue_invoice_days       INT DEFAULT 7,
  lesson_reminder_hours      INT DEFAULT 24,
  email_alerts_enabled       BOOLEAN DEFAULT TRUE,
  sms_alerts_enabled         BOOLEAN DEFAULT FALSE,
  created_at                 TIMESTAMPTZ DEFAULT NOW(),
  updated_at                 TIMESTAMPTZ DEFAULT NOW()
);

-- Invitations table (for user invite flow)
CREATE TABLE IF NOT EXISTS invitations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL,
  first_name  TEXT,
  last_name   TEXT,
  token       TEXT UNIQUE NOT NULL,
  invited_by  UUID REFERENCES auth.users(id),
  accepted_at TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Add columns to organizations if not present
ALTER TABLE organizations
  ADD COLUMN IF NOT EXISTS primary_color   TEXT DEFAULT '#2563EB',
  ADD COLUMN IF NOT EXISTS secondary_color TEXT DEFAULT '#64748B',
  ADD COLUMN IF NOT EXISTS logo_url        TEXT,
  ADD COLUMN IF NOT EXISTS subdomain       TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS phone           TEXT,
  ADD COLUMN IF NOT EXISTS email           TEXT,
  ADD COLUMN IF NOT EXISTS address         TEXT,
  ADD COLUMN IF NOT EXISTS city            TEXT,
  ADD COLUMN IF NOT EXISTS state           TEXT,
  ADD COLUMN IF NOT EXISTS zip             TEXT,
  ADD COLUMN IF NOT EXISTS website         TEXT,
  ADD COLUMN IF NOT EXISTS license_number  TEXT;

-- Add columns to students if not present
ALTER TABLE students
  ADD COLUMN IF NOT EXISTS date_of_birth TEXT,
  ADD COLUMN IF NOT EXISTS address       TEXT,
  ADD COLUMN IF NOT EXISTS city          TEXT,
  ADD COLUMN IF NOT EXISTS state         TEXT,
  ADD COLUMN IF NOT EXISTS zip           TEXT;

-- Add columns to enrollments if not present
ALTER TABLE enrollments
  ADD COLUMN IF NOT EXISTS classroom_hours_completed NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS permit_number             TEXT,
  ADD COLUMN IF NOT EXISTS permit_expiry             TEXT;

-- Add columns to invoices if not present
ALTER TABLE invoices
  ADD COLUMN IF NOT EXISTS invoice_number           TEXT,
  ADD COLUMN IF NOT EXISTS paid_date                TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT;

-- Enable RLS on new tables
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- RLS policies (admin/instructor can read org data)
CREATE POLICY "Org members can read audit_logs"
  ON audit_logs FOR SELECT
  USING (org_id IN (SELECT org_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Org members can insert audit_logs"
  ON audit_logs FOR INSERT
  WITH CHECK (org_id IN (SELECT org_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Admins can manage notification_settings"
  ON notification_settings FOR ALL
  USING (org_id IN (SELECT org_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Admins can manage invitations"
  ON invitations FOR ALL
  USING (org_id IN (SELECT org_id FROM users WHERE id = auth.uid()));
