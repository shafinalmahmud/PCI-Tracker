import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { zipService } from '../services/zipService';
import { emailService } from '../services/emailService';

const QuarterDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const isHelper = user?.role === 'HELPER';

    const [quarter, setQuarter] = useState(null);
    const [company, setCompany] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [scanRecord, setScanRecord] = useState(null);

    // Scan Form State
    const [scanDate, setScanDate] = useState('');
    const [scanResult, setScanResult] = useState('Pass');
    const [failReason, setFailReason] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            const qData = await dataService.getQuarter(id);
            if (qData) {
                setQuarter(qData);
                const docs = await dataService.getDocuments(id);
                setDocuments(docs);
                const cData = await dataService.getCompany(qData.company_id);
                setCompany(cData);

                const scan = await dataService.getScanRecord(id);
                if (scan) {
                    setScanRecord(scan);
                    setScanDate(scan.scan_date);
                    setScanResult(scan.result);
                    setFailReason(scan.fail_reason || '');
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateScan = async () => {
        if (!scanDate || !scanResult) {
            setError('Date and Result are required');
            return;
        }

        try {
            setSaving(true);
            setError('');
            const updated = await dataService.updateScan(id, {
                scan_date: scanDate,
                result: scanResult,
                fail_reason: failReason
            });
            setQuarter(updated);
            setScanRecord(updated.scanRecord);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleFileUpload = async (e, docType) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setError('Only PDF files are allowed');
            return;
        }

        try {
            setUploading(true);
            setError('');
            await dataService.uploadDocument(id, docType, file);
            const docs = await dataService.getDocuments(id);
            setDocuments(docs);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (doc) => {
        try {
            const url = await dataService.getDocumentUrl(doc.file_path);
            window.open(url, '_blank');
        } catch (err) {
            setError(err.message);
        }
    };

    const handlePackage = async () => {
        try {
            setSaving(true);
            // Download both files as blobs
            const saqDoc = documents.find(d => d.doc_type === 'SAQ_PDF');
            const scanDoc = documents.find(d => d.doc_type === 'PASSED_SCAN_PDF');

            const saqBlob = await dataService.downloadDocument(saqDoc.file_path);
            const scanBlob = await dataService.downloadDocument(scanDoc.file_path);

            const docsWithBlobs = [
                { ...saqDoc, file_blob: saqBlob },
                { ...scanDoc, file_blob: scanBlob }
            ];

            const { blob, filename } = await zipService.packageDocuments(
                company.legal_name,
                quarter.year,
                quarter.quarter,
                docsWithBlobs
            );

            // Trigger download
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleNudge = () => {
        if (!company.developer_email) {
            setError('No developer email configured for this company.');
            return;
        }
        const link = emailService.generateNudgeLink(company.developer_email);
        window.location.href = link;
    };

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <div className="spinner"></div>
                <p className="text-muted" style={{ marginTop: '1rem' }}>Loading...</p>
            </div>
        );
    }

    if (!quarter || !company) {
        return (
            <div className="container">
                <div className="card" style={{ textAlign: 'center' }}>
                    <p>Quarter not found.</p>
                    <Link to="/" className="btn btn-primary mt-4">Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    const saqDoc = documents.find(d => d.doc_type === 'SAQ_PDF');
    const scanDoc = documents.find(d => d.doc_type === 'PASSED_SCAN_PDF');
    const canPackage = !!saqDoc && !!scanDoc;

    return (
        <div className="container">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <div className="text-sm text-muted mb-2">
                        <Link to={`/company/${company.company_id}`} style={{ color: 'var(--accent-primary)' }}>{company.legal_name}</Link> / {quarter.year} {quarter.quarter}
                    </div>
                    <h1>{quarter.year} - {quarter.quarter} Details</h1>
                </div>
                <div className="flex gap-2">
                    <button
                        className="btn btn-secondary"
                        onClick={handleNudge}
                        disabled={!company.developer_email}
                    >
                        Send Nudge
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handlePackage}
                        disabled={!canPackage || saving}
                    >
                        {saving ? 'Packaging...' : 'Package PDFs'}
                    </button>
                </div>
            </div>

            {error && (
                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid var(--danger)', borderRadius: 'var(--border-radius)', padding: '1rem', marginBottom: '1rem', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-8">
                {/* Status & Scan Record */}
                <div className="card">
                    <div className="flex justify-between items-center mb-4">
                        <h2>Current Status</h2>
                        <span className={`badge badge-${quarter.status.toLowerCase().replace(' ', '-')}`}>
                            {quarter.status}
                        </span>
                    </div>

                    <div className="mt-4">
                        <h3>Update Scan Record</h3>
                        <div className="input-group">
                            <label className="label">Scan Date</label>
                            <input
                                type="date"
                                className="input"
                                value={scanDate}
                                onChange={(e) => setScanDate(e.target.value)}
                                disabled={!isHelper}
                            />
                        </div>
                        <div className="input-group">
                            <label className="label">Result</label>
                            <select
                                className="select"
                                value={scanResult}
                                onChange={(e) => setScanResult(e.target.value)}
                                disabled={!isHelper}
                            >
                                <option>Pass</option>
                                <option>Fail</option>
                            </select>
                        </div>
                        {scanResult === 'Fail' && (
                            <div className="input-group">
                                <label className="label">Fail Reason</label>
                                <textarea
                                    className="input"
                                    value={failReason}
                                    onChange={(e) => setFailReason(e.target.value)}
                                    disabled={!isHelper}
                                    rows={3}
                                />
                            </div>
                        )}

                        {isHelper && (
                            <button
                                className="btn btn-primary w-full mt-2"
                                onClick={handleUpdateScan}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Scan Result'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Documents */}
                <div className="card">
                    <h2>Documents</h2>

                    <div className="mb-6">
                        <h3 className="text-sm text-muted mb-2">SAQ (Self-Assessment Questionnaire)</h3>
                        {saqDoc ? (
                            <div className="flex justify-between items-center" style={{ background: 'var(--bg-primary)', padding: '0.75rem', borderRadius: 'var(--border-radius)', marginBottom: '0.5rem' }}>
                                <span>{saqDoc.file_name}</span>
                                <span style={{ color: 'var(--success)' }}>✓ Uploaded</span>
                            </div>
                        ) : (
                            <p className="text-sm" style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Not uploaded</p>
                        )}
                        {isHelper && (
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) => handleFileUpload(e, 'SAQ_PDF')}
                                disabled={uploading}
                            />
                        )}
                    </div>

                    <div className="mb-6">
                        <h3 className="text-sm text-muted mb-2">Passed Scan Report</h3>
                        {scanDoc ? (
                            <div className="flex justify-between items-center" style={{ background: 'var(--bg-primary)', padding: '0.75rem', borderRadius: 'var(--border-radius)', marginBottom: '0.5rem' }}>
                                <span>{scanDoc.file_name}</span>
                                <span style={{ color: 'var(--success)' }}>✓ Uploaded</span>
                            </div>
                        ) : (
                            <p className="text-sm" style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Not uploaded</p>
                        )}
                        {isHelper && (
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) => handleFileUpload(e, 'PASSED_SCAN_PDF')}
                                disabled={uploading}
                            />
                        )}
                    </div>

                    {uploading && (
                        <p className="text-muted text-sm">Uploading...</p>
                    )}

                    <div className="mt-4" style={{ background: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--border-radius)' }}>
                        <h3>Download Files</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                            {saqDoc && (
                                <button className="btn btn-secondary text-sm" onClick={() => handleDownload(saqDoc)}>
                                    Download SAQ
                                </button>
                            )}
                            {scanDoc && (
                                <button className="btn btn-secondary text-sm" onClick={() => handleDownload(scanDoc)}>
                                    Download Scan Report
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuarterDetail;
