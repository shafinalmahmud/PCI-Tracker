import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadCompanies();
    }, []);

    const loadCompanies = async () => {
        try {
            setLoading(true);
            const data = await dataService.getCompanies();
            setCompanies(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCompany = () => {
        navigate('/company/new');
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (err) {
            setError(err.message);
        }
    };

    const isHelper = user?.role === 'HELPER';

    return (
        <div className="container">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1>Dashboard</h1>
                    <p className="text-muted">Welcome, {user?.name || user?.email}</p>
                </div>
                <div className="flex gap-2">
                    {isHelper && (
                        <button className="btn btn-primary" onClick={handleCreateCompany}>
                            + New Company
                        </button>
                    )}
                    <button className="btn btn-secondary" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {error && (
                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid var(--danger)', borderRadius: 'var(--border-radius)', padding: '1rem', marginBottom: '1rem', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {loading ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <div className="spinner"></div>
                    <p className="text-muted" style={{ marginTop: '1rem' }}>Loading companies...</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4">
                    {companies.length === 0 ? (
                        <div className="card" style={{ gridColumn: 'span 2', textAlign: 'center' }}>
                            <p className="text-muted">No companies found.</p>
                            {isHelper && (
                                <button className="btn btn-primary mt-4" onClick={handleCreateCompany}>
                                    Create your first Company
                                </button>
                            )}
                        </div>
                    ) : (
                        companies.map(company => (
                            <Link
                                key={company.company_id}
                                to={`/company/${company.company_id}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="card hover-card">
                                    <h3>{company.legal_name}</h3>
                                    <p className="text-sm text-muted">{company.website_url}</p>
                                    <div className="flex justify-between items-center mt-4">
                                        <span className="badge badge-pending">{company.payment_processor}</span>
                                        <span className="text-sm" style={{ color: 'var(--accent-primary)' }}>View Details →</span>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
