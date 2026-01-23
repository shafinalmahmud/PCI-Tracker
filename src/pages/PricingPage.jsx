import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';

const PricingPage = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [currentPlan, setCurrentPlan] = useState('FREE');

    useEffect(() => {
        loadSubscription();

        if (window.createLemonSqueezy) {
            window.createLemonSqueezy();
        }
    }, []);

    const loadSubscription = async () => {
        try {
            const sub = await dataService.getSubscription();
            if (sub) {
                setCurrentPlan(sub.plan_tier);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpgrade = async () => {
        const CHECKOUT_URL = `https://your-store.lemonsqueezy.com/checkout/buy/your-product-id?embed=1&checkout[custom][user_id]=${user.id}`;

        if (window.LemonSqueezy) {
            window.LemonSqueezy.Url.Open(CHECKOUT_URL);
            setLoading(true);
        } else {
            setError("Payment system is still loading. Please refresh and try again.");
        }
    };

    const plans = [
        {
            name: "Starter",
            description: "For individuals just getting started with compliance.",
            price: "$0",
            period: "forever",
            features: [
                "1 Company Managed",
                "Quarterly Tracking",
                "Secure Document Storage",
            ],
            notIncluded: [
                "Priority Support",
                "Advanced Reporting",
            ],
            tier: "FREE",
            buttonText: currentPlan === 'FREE' ? "Current Plan" : "Downgrade",
            buttonClass: "btn-premium-secondary w-full",
            isPopular: false,
        },
        {
            name: "Pro",
            description: "High-volume tracking for growing security teams.",
            price: "$49",
            period: "/mo",
            features: [
                "Unlimited Companies",
                "Quarterly Tracking",
                "Secure Document Storage",
                "Priority Support",
                "Real-time Compliance Alerts",
            ],
            tier: "PRO",
            buttonText: currentPlan === 'PRO' ? "Current Plan" : "Upgrade to Pro",
            buttonClass: "btn-premium-primary w-full",
            isPopular: true,
        }
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-16">
            <div className="text-center space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                    Simple, Transparent Pricing
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Choose the plan that's right for your business. Scalable compliance tracking for teams of all sizes.
                </p>
            </div>

            {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive text-center">
                    {error}
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-8 items-start">
                {plans.map((plan) => (
                    <div
                        key={plan.name}
                        className={`relative flex flex-col p-8 rounded-2xl border transition-all duration-300 ${plan.isPopular
                                ? 'bg-card border-primary shadow-2xl scale-[1.02] z-10'
                                : 'bg-background border-border shadow-sm'
                            }`}
                    >
                        {plan.isPopular && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-sm">
                                Recommended
                            </div>
                        )}

                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-foreground mb-2">{plan.name}</h3>
                            <p className="text-sm text-muted-foreground min-h-[40px]">{plan.description}</p>
                        </div>

                        <div className="mb-8 flex items-baseline gap-1">
                            <span className="text-5xl font-bold text-foreground tracking-tight">{plan.price}</span>
                            <span className="text-sm font-medium text-muted-foreground">{plan.period}</span>
                        </div>

                        <ul className="space-y-4 mb-10 flex-1">
                            {plan.features.map((feature) => (
                                <li key={feature} className="flex items-start gap-3 text-sm text-foreground/90">
                                    <svg className="h-5 w-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                    </svg>
                                    {feature}
                                </li>
                            ))}
                            {plan.notIncluded?.map((feature) => (
                                <li key={feature} className="flex items-start gap-3 text-sm text-muted-foreground/50">
                                    <svg className="h-5 w-5 shrink-0 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    {feature}
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={plan.tier === 'PRO' ? handleUpgrade : undefined}
                            disabled={currentPlan === plan.tier || (plan.tier === 'PRO' && loading)}
                            className={`${plan.buttonClass} py-3 text-sm font-semibold transition-transform active:scale-[0.98]`}
                        >
                            {plan.tier === 'PRO' && loading ? 'Redirecting...' : plan.buttonText}
                        </button>

                        {plan.tier === 'PRO' && currentPlan !== 'PRO' && (
                            <p className="mt-4 text-center text-xs text-muted-foreground opacity-70">
                                7-day money-back guarantee. Cancel anytime.
                            </p>
                        )}
                    </div>
                ))}
            </div>

            <div className="text-center pt-8">
                <p className="text-sm text-muted-foreground">
                    Have questions? Contact our team at <a href="mailto:support@pcitracker.com" className="text-primary hover:underline font-medium">support@pcitracker.com</a>
                </p>
            </div>
        </div>
    );
};

export default PricingPage;
