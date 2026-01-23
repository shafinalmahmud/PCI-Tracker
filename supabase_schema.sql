-- =====================================================
-- PCI TRACKER DATABASE SCHEMA
-- Run this in your Supabase SQL Editor (supabase.com → SQL Editor)
-- =====================================================

-- 1. COMPANIES TABLE
CREATE TABLE IF NOT EXISTS companies (
  company_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  legal_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  hosting_provider TEXT NOT NULL,
  payment_processor TEXT NOT NULL,
  developer_name TEXT NOT NULL,
  developer_email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. QUARTERS TABLE
CREATE TABLE IF NOT EXISTS quarters (
  quarter_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(company_id) ON DELETE CASCADE NOT NULL,
  year INTEGER NOT NULL,
  quarter TEXT NOT NULL CHECK (quarter IN ('Q1','Q2','Q3','Q4')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','In Progress','Passed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SCAN RECORDS TABLE
CREATE TABLE IF NOT EXISTS scan_records (
  scan_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quarter_id UUID REFERENCES quarters(quarter_id) ON DELETE CASCADE UNIQUE NOT NULL,
  scan_date DATE NOT NULL,
  result TEXT NOT NULL CHECK (result IN ('Pass','Fail')),
  fail_reason TEXT
);

-- 4. DOCUMENTS TABLE (metadata only, files in Storage)
CREATE TABLE IF NOT EXISTS documents (
  document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quarter_id UUID REFERENCES quarters(quarter_id) ON DELETE CASCADE NOT NULL,
  doc_type TEXT NOT NULL CHECK (doc_type IN ('SAQ_PDF','PASSED_SCAN_PDF')),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(quarter_id, doc_type)
);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE quarters ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Companies: Users can only see/modify their own
CREATE POLICY "Users manage own companies" ON companies
  FOR ALL USING (auth.uid() = created_by);

-- Quarters: Users can manage quarters of companies they own
CREATE POLICY "Users manage quarters of own companies" ON quarters
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM companies 
      WHERE companies.company_id = quarters.company_id 
      AND companies.created_by = auth.uid()
    )
  );

-- Scan Records: Same pattern
CREATE POLICY "Users manage scans of own companies" ON scan_records
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM quarters q
      JOIN companies c ON c.company_id = q.company_id
      WHERE q.quarter_id = scan_records.quarter_id 
      AND c.created_by = auth.uid()
    )
  );

-- Documents: Same pattern
CREATE POLICY "Users manage documents of own companies" ON documents
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM quarters q
      JOIN companies c ON c.company_id = q.company_id
      WHERE q.quarter_id = documents.quarter_id 
      AND c.created_by = auth.uid()
    )
  );

-- =====================================================
-- STORAGE BUCKET
-- =====================================================

-- Create bucket for PDFs (run separately if needed)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('pci-documents', 'pci-documents', false)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- SUBSCRIPTIONS & MONETIZATION
-- =====================================================

-- 5. SUBSCRIPTIONS TABLE (Senior Edition)
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL UNIQUE,
  lemon_squeezy_id TEXT, -- The subscription ID from Lemon Squeezy
  variant_id TEXT,       -- The Plan ID (e.g. Pro vs Basic)
  status TEXT NOT NULL CHECK (status IN ('active', 'on_trial', 'past_due', 'cancelled')),
  renews_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- CLEANUP OLD POLICIES
DROP POLICY IF EXISTS "Users read own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Users can insert own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Users can update own subscription" ON subscriptions;

-- 1. SELECT: Users can see their own subscription
CREATE POLICY "Users read own subscription" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- 2. INSERT/UPDATE: HANDLED BY SERVICE ROLE (Webhook)
-- We disable standard user-led updates for security. 
-- Only our secure Edge Function (Service Role) can update billing.


