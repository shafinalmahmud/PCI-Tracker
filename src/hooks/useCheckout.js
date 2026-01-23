import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * useCheckout Hook
 * Handles the logic for opening the Lemon Squeezy Checkout Overlay
 * while securely passing the Supabase user ID.
 */
export const useCheckout = () => {
    const { user } = useAuth();

    const checkout = useCallback((variantId) => {
        if (!user) {
            console.error("Checkout failed: No authenticated user found.");
            return;
        }

        // 1. Build the Checkout URL
        // REPLACE 'your-store' and 'product-path' with your actual Lemon Squeezy details
        // Note: We append the user's ID as a custom attribute for the Webhook to identify them
        const storeUrl = `https://pci-tracker.lemonsqueezy.com/checkout/buy/${variantId}`;
        const checkoutUrl = `${storeUrl}?embed=1&checkout[custom][user_id]=${user.id}&checkout[email]=${encodeURIComponent(user.email)}`;

        // 2. Open the Lemon Squeezy Overlay
        if (window.LemonSqueezy) {
            window.LemonSqueezy.Url.Open(checkoutUrl);
        } else {
            console.warn("Lemon Squeezy SDK not loaded. Attempting fallback...");
            window.open(checkoutUrl, '_blank');
        }
    }, [user]);

    return { checkout };
};
