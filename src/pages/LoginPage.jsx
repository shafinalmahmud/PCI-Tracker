import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const { login, signUp } = useAuth();
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('HELPER');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            if (isSignUp) {
                await signUp(email, password, name, role);
                setMessage('Check your email for confirmation link!');
            } else {
                await login(email, password);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
            <div className="card" style={{ maxWidth: '420px', width: '100%' }}>
                <h1 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>PCI Tracker</h1>
                <p className="text-muted" style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    {isSignUp ? 'Create your account' : 'Sign in to continue'}
                </p>

                {error && (
                    <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid var(--danger)', borderRadius: 'var(--border-radius)', padding: '0.75rem', marginBottom: '1rem', color: 'var(--danger)' }}>
                        {error}
                    </div>
                )}

                {message && (
                    <div style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid var(--success)', borderRadius: 'var(--border-radius)', padding: '0.75rem', marginBottom: '1rem', color: 'var(--success)' }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {isSignUp && (
                        <div className="input-group">
                            <label className="label">Full Name</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label className="label">Email</label>
                        <input
                            type="email"
                            className="input"
                            placeholder="you@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="label">Password</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    {isSignUp && (
                        <div className="input-group">
                            <label className="label">I am a...</label>
                            <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="HELPER">PCI Helper (Consultant)</option>
                                <option value="MERCHANT">Merchant (View Only)</option>
                            </select>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                        disabled={loading}
                        style={{ marginTop: '0.5rem' }}
                    >
                        {loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <button
                        type="button"
                        onClick={() => { setIsSignUp(!isSignUp); setError(''); setMessage(''); }}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontSize: '0.9rem' }}
                    >
                        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
