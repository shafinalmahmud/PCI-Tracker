import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';

/**
 * SubscriptionGuard Component
 * Protects children from being accessed if the user doesn't have an active subscription.
 */
const SubscriptionGuard = ({ children, fallback = null }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [subscription, setSubscription] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkSubscription = async () => {
            if (!user) return;
            try {
                const sub = await dataService.getSubscription();
                setSubscription(sub);
            } catch (err) {
                console.error("Error checking subscription:", err);
            } finally {
                setLoading(false);
            }
        };

        checkSubscription();
    }, [user]);

    if (loading) {
        return (
            <div className="flex justify-center items-center" style={{ minHeight: '200px' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const isActive = subscription?.status === 'active' || subscription?.status === 'on_trial';

    if (!isActive) {
        if (fallback) return fallback;

        return (
            <div className="card text-center" style={{ padding: '3rem', maxWidth: '600px', margin: '2rem auto' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🔒</div>
                <h2 style={{ marginBottom: '1rem' }}>Pro Feature Locked</h2>
                <p className="text-muted" style={{ marginBottom: '2rem' }}>
                    This feature is only available for Pro members. Upgrade your account to unlock unlimited companies and advanced tracking.
                </p>
                <div className="flex gap-4 justify-center">
                    <Link to="/pricing" className="btn btn-primary">View Pricing</Link>
                    <Link to="/" className="btn btn-secondary">Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default SubscriptionGuard;
