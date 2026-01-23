import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [subscription, setSubscription] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [companiesData, subData] = await Promise.all([
                dataService.getCompanies(),
                dataService.getSubscription()
            ]);
            setCompanies(companiesData);
            setSubscription(subData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCompany = () => {
        if (subscription?.plan_tier === 'FREE' && companies.length >= 1) {
            setError("Free plan limit reached. Please upgrade to add more companies.");
            return;
        }
        navigate('/company/new');
    };

    const isHelper = user?.role === 'HELPER';
    const isPro = subscription?.plan_tier === 'PRO';

    const limit = isPro ? Infinity : 1;
    const count = companies.length;
    const percentUsed = isPro ? 0 : (count / limit) * 100;

    return (
        <div className="space-y-10">
            {/* Header Section */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Welcome back, {user?.name || user?.email}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {isHelper && (
                        <button
                            onClick={handleCreateCompany}
                            className="btn-premium-primary"
                        >
                            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            New Company
                        </button>
                    )}
                </div>
            </div>

            {/* Subscription & Usage */}
            {subscription && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div className="premium-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-muted-foreground">Current Plan</h3>
                            <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${isPro ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                }`}>
                                {subscription.plan_tier}
                            </span>
                        </div>
                        <div className="text-2xl font-semibold mb-4 text-foreground">
                            {isPro ? 'Unlimited Access' : 'Starter Foundation'}
                        </div>
                        {!isPro && (
                            <Link
                                to="/pricing"
                                className="text-sm font-medium text-primary hover:underline inline-flex items-center"
                            >
                                Upgrade your plan
                                <svg className="ml-1 h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        )}
                    </div>

                    {!isPro && (
                        <div className="premium-card p-6 md:col-span-2">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-muted-foreground">Company Limit</h3>
                                <span className="text-sm font-medium text-foreground">{count} / {limit}</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(percentUsed, 100)}%` }}
                                    className={`h-full ${count >= limit ? 'bg-destructive' : 'bg-primary'}`}
                                />
                            </div>
                            <p className="mt-4 text-xs text-muted-foreground">
                                {count >= limit
                                    ? "You've reached your limit. Upgrade to Pro for unlimited companies."
                                    : `You can add ${limit - count} more company on the Free plan.`}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center justify-between">
                    <span>{error}</span>
                    <Link to="/pricing" className="font-semibold underline">View Pricing</Link>
                </div>
            )}

            {/* Companies Grid */}
            <div>
                <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4">
                    <h2 className="text-xl font-semibold tracking-tight">Your Companies</h2>
                </div>

                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="premium-card h-48 animate-pulse bg-muted/20" />
                        ))}
                    </div>
                ) : companies.length === 0 ? (
                    <div className="premium-card flex flex-col items-center justify-center py-20 text-center border-dashed">
                        <div className="rounded-full bg-muted/50 p-6 mb-4">
                            <svg className="h-10 w-10 text-muted-foreground/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011-1v5m-4 0h4" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-medium">No companies found</h3>
                        <p className="text-muted-foreground mt-2 mb-8 max-w-sm">
                            Get started by adding your first company to track PCI compliance efficiently.
                        </p>
                        {isHelper && (
                            <button onClick={handleCreateCompany} className="btn-premium-primary">
                                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add First Company
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {companies.map(company => (
                            <Link
                                key={company.company_id}
                                to={`/company/${company.company_id}`}
                                className="group"
                            >
                                <div className="premium-card p-6 h-full flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-start justify-between mb-4">
                                            <h3 className="font-semibold text-lg group-hover:text-primary transition-colors text-foreground">
                                                {company.legal_name}
                                            </h3>
                                            <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                                                {company.payment_processor}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground line-clamp-1 mb-6 font-mono opacity-80">
                                            {company.website_url.replace(/^https?:\/\//, '')}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between text-xs pt-4 border-t border-border/40">
                                        <span className="text-muted-foreground/70 uppercase tracking-widest text-[9px] font-semibold">Active Monitoring</span>
                                        <span className="font-medium text-foreground inline-flex items-center group-hover:text-primary transition-colors">
                                            View Report
                                            <svg className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
