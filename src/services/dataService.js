import { supabase } from '../lib/supabaseClient';

export const dataService = {
  // ==================== COMPANY OPERATIONS ====================

  getCompanies: async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  getCompany: async (id) => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('company_id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  createCompany: async (companyData) => {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('companies')
      .insert({
        ...companyData,
        created_by: user.id
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updateCompany: async (id, updates) => {
    const { data, error } = await supabase
      .from('companies')
      .update(updates)
      .eq('company_id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteCompany: async (id) => {
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('company_id', id);

    if (error) throw error;
  },

  // ==================== QUARTER OPERATIONS ====================

  getQuarters: async (companyId) => {
    const { data, error } = await supabase
      .from('quarters')
      .select('*')
      .eq('company_id', companyId)
      .order('year', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  getQuarter: async (id) => {
    const { data, error } = await supabase
      .from('quarters')
      .select('*')
      .eq('quarter_id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  createQuarter: async (companyId, year, quarter) => {
    const { data, error } = await supabase
      .from('quarters')
      .insert({
        company_id: companyId,
        year: parseInt(year),
        quarter,
        status: 'Pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ==================== SCAN RECORD OPERATIONS ====================

  getScanRecord: async (quarterId) => {
    const { data, error } = await supabase
      .from('scan_records')
      .select('*')
      .eq('quarter_id', quarterId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  updateScan: async (quarterId, scanData) => {
    // Upsert scan record
    const { data: scanRecord, error: scanError } = await supabase
      .from('scan_records')
      .upsert({
        quarter_id: quarterId,
        scan_date: scanData.scan_date,
        result: scanData.result,
        fail_reason: scanData.fail_reason || null
      }, { onConflict: 'quarter_id' })
      .select()
      .single();

    if (scanError) throw scanError;

    // Update quarter status
    const newStatus = scanData.result === 'Pass' ? 'Passed' : 'In Progress';
    const { data: quarter, error: quarterError } = await supabase
      .from('quarters')
      .update({ status: newStatus })
      .eq('quarter_id', quarterId)
      .select()
      .single();

    if (quarterError) throw quarterError;

    return { ...quarter, scanRecord };
  },

  // ==================== DOCUMENT OPERATIONS ====================

  getDocuments: async (quarterId) => {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('quarter_id', quarterId);

    if (error) throw error;
    return data || [];
  },

  uploadDocument: async (quarterId, docType, file) => {
    const { data: { user } } = await supabase.auth.getUser();

    // Create unique file path
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${quarterId}/${docType}.${fileExt}`;

    // Upload file to storage
    const { error: uploadError } = await supabase.storage
      .from('pci-documents')
      .upload(fileName, file, { upsert: true });

    if (uploadError) throw uploadError;

    // Delete existing document of same type
    await supabase
      .from('documents')
      .delete()
      .eq('quarter_id', quarterId)
      .eq('doc_type', docType);

    // Insert document metadata
    const { data, error: insertError } = await supabase
      .from('documents')
      .insert({
        quarter_id: quarterId,
        doc_type: docType,
        file_name: file.name,
        file_path: fileName
      })
      .select()
      .single();

    if (insertError) throw insertError;
    return data;
  },

  getDocumentUrl: async (filePath) => {
    const { data, error } = await supabase.storage
      .from('pci-documents')
      .createSignedUrl(filePath, 3600); // 1 hour expiry

    if (error) throw error;
    return data.signedUrl;
  },

  downloadDocument: async (filePath) => {
    const { data, error } = await supabase.storage
      .from('pci-documents')
      .download(filePath);

    if (error) throw error;
    return data; // Returns Blob
  }
};
