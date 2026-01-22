import JSZip from 'jszip';

export const zipService = {
    packageDocuments: async (companyName, year, quarter, documents) => {
        // Expected documents: array of { doc_type, file_blob (Blob), file_name }
        // Spec requires: PCI_{YEAR}_Q{N}_{LEGAL_NAME}.zip

        const saq = documents.find(d => d.doc_type === 'SAQ_PDF');
        const scan = documents.find(d => d.doc_type === 'PASSED_SCAN_PDF');

        if (!saq || !scan) {
            throw new Error('Both SAQ and Passed Scan PDFs are required');
        }

        const zip = new JSZip();

        // Add files (already Blobs from Supabase storage)
        zip.file(saq.file_name, saq.file_blob);
        zip.file(scan.file_name, scan.file_blob);

        // Sanitized Legal Name
        const sanitizedName = companyName.replace(/[^a-z0-9]/gi, '_');
        const filename = `PCI_${year}_${quarter}_${sanitizedName}.zip`;

        const blob = await zip.generateAsync({ type: 'blob' });
        return { blob, filename };
    }
};
