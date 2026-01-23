import { motion } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (err) {
            console.error(err);
        }
    };

    const navItems = [
        { name: 'Dashboard', path: '/' },
        { name: 'Pricing', path: '/pricing' },
    ];

    return (
        <div className="min-h-screen bg-background font-sans selection:bg-primary/10">
            {/* Navigation */}
            <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-8">
                    <div className="flex items-center gap-8">
                        <Link to="/" className="flex items-center space-x-2">
                            <span className="inline-block h-6 w-6 rounded-md bg-foreground"></span>
                            <span className="hidden font-bold sm:inline-block">PCI Tracker</span>
                        </Link>
                        <div className="flex gap-6">
                            {navItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`text-sm font-medium transition-colors hover:text-foreground/80 ${location.pathname === item.path ? 'text-foreground' : 'text-foreground/60'
                                        }`}
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {user && (
                            <>
                                <div className="hidden text-sm text-muted-foreground md:block">
                                    {user.email}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="btn-premium-secondary h-9 px-4 text-xs"
                                >
                                    Logout
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="container max-w-screen-2xl px-8 py-12"
                >
                    {children}
                </motion.div>
            </main>

            {/* Footer */}
            <footer className="border-t border-border/40 py-6 md:px-8 md:py-0">
                <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
                    <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                        Built for security professionals. Proudly powered by Supabase.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
