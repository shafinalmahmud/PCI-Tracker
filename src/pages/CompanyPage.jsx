import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';

const CompanyPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isNew = id === 'new';
    const isHelper = user?.role === 'HELPER';

    const [formData, setFormData] = useState({
        legal_name: '',
        website_url: '',
        hosting_provider: '',
        payment_processor: 'Stripe',
        developer_name: '',
        developer_email: ''
    });

    const [quarters, setQuarters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [newYear, setNewYear] = useState(new Date().getFullYear());
    const [newQuarter, setNewQuarter] = useState('Q1');

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        if (isNew) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const company = await dataService.getCompany(id);
            if (company) {
                setFormData(company);
                const companyQuarters = await dataService.getQuarters(id);
                setQuarters(companyQuarters);
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        if (Object.values(formData).some(val => !val)) {
            setError('All fields are required');
            return;
        }

        try {
            setSaving(true);
            setError('');

            if (isNew) {
                const newCompany = await dataService.createCompany(formData);
                navigate(`/company/${newCompany.company_id}`);
            } else {
                await dataService.updateCompany(id, formData);
                setError(''); // Clear any previous errors
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleOpenModal = () => {
        setShowModal(true);
    };

    const handleCreateQuarter = async () => {
        try {
            setSaving(true);
            const newQ = await dataService.createQuarter(id, newYear, newQuarter);
            setQuarters([newQ, ...quarters]);
            setShowModal(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <div className="spinner"></div>
                <p className="text-muted" style={{ marginTop: '1rem' }}>Loading...</p>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="flex justify-between items-center mb-8">
                <h1>{isNew ? 'New Company' : formData.legal_name}</h1>
                <Link to="/" className="btn btn-secondary">Back to Dashboard</Link>
            </div>

            {error && (
                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid var(--danger)', borderRadius: 'var(--border-radius)', padding: '1rem', marginBottom: '1rem', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-8">
                {/* Company Details Form */}
                <div className="card">
                    <h2>Company Details</h2>
                    <div className="input-group">
                        <label className="label">Legal Name</label>
                        <input
                            name="legal_name"
                            className="input"
                            value={formData.legal_name}
                            onChange={handleChange}
                            disabled={!isHelper}
                        />
                    </div>
                    <div className="input-group">
                        <label className="label">Website URL</label>
                        <input
                            name="website_url"
                            className="input"
                            value={formData.website_url}
                            onChange={handleChange}
                            disabled={!isHelper}
                        />
                    </div>
                    <div className="input-group">
                        <label className="label">Hosting Provider</label>
                        <input
                            name="hosting_provider"
                            className="input"
                            value={formData.hosting_provider}
                            onChange={handleChange}
                            disabled={!isHelper}
                        />
                    </div>
                    <div className="input-group">
                        <label className="label">Payment Processor</label>
                        <select
                            name="payment_processor"
                            className="select"
                            value={formData.payment_processor}
                            onChange={handleChange}
                            disabled={!isHelper}
                        >
                            <option>Stripe</option>
                            <option>Shopify</option>
                            <option>Square</option>
                            <option>Adyen</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div className="input-group">
                        <label className="label">Developer Name</label>
                        <input
                            name="developer_name"
                            className="input"
                            value={formData.developer_name}
                            onChange={handleChange}
                            disabled={!isHelper}
                        />
                    </div>
                    <div className="input-group">
                        <label className="label">Developer Email</label>
                        <input
                            name="developer_email"
                            className="input"
                            value={formData.developer_email}
                            onChange={handleChange}
                            disabled={!isHelper}
                        />
                    </div>

                    {isHelper && (
                        <button
                            className="btn btn-primary w-full"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : (isNew ? 'Create Company' : 'Save Changes')}
                        </button>
                    )}
                </div>

                {/* Quarters List (Only for existing companies) */}
                {!isNew && (
                    <div className="card">
                        <div className="flex justify-between items-center mb-4">
                            <h2>Quarters</h2>
                            {isHelper && (
                                <button className="btn btn-secondary text-sm" onClick={handleOpenModal}>
                                    + New Quarter
                                </button>
                            )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {quarters.length === 0 && <p className="text-muted">No quarters recorded.</p>}
                            {quarters.map(q => (
                                <Link key={q.quarter_id} to={`/quarter/${q.quarter_id}`} style={{ textDecoration: 'none' }}>
                                    <div className="card" style={{ background: 'var(--bg-primary)', padding: '1rem' }}>
                                        <div className="flex justify-between items-center">
                                            <span style={{ fontWeight: 600 }}>{q.year} - {q.quarter}</span>
                                            <span className={`badge badge-${q.status.toLowerCase().replace(' ', '-')}`}>
                                                {q.status}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '400px', maxWidth: '90%' }}>
                        <h3>New Quarter</h3>
                        <div className="input-group">
                            <label className="label">Year</label>
                            <input
                                type="number"
                                className="input"
                                value={newYear}
                                onChange={(e) => setNewYear(e.target.value)}
                            />
                        </div>
                        <div className="input-group">
                            <label className="label">Quarter</label>
                            <select
                                className="select"
                                value={newQuarter}
                                onChange={(e) => setNewQuarter(e.target.value)}
                            >
                                <option>Q1</option>
                                <option>Q2</option>
                                <option>Q3</option>
                                <option>Q4</option>
                            </select>
                        </div>
                        <div className="flex gap-2 justify-end mt-4">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreateQuarter} disabled={saving}>
                                {saving ? 'Creating...' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompanyPage;
