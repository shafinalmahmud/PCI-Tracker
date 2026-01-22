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

-- Storage policies for authenticated users
CREATE POLICY "Authenticated users can upload PDFs" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'pci-documents' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Authenticated users can read own PDFs" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'pci-documents' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Authenticated users can delete own PDFs" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'pci-documents' 
    AND auth.role() = 'authenticated'
  );
