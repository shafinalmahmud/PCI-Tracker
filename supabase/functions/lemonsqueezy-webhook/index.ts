import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4"
import { crypto } from "https://deno.land/std@0.177.0/crypto/mod.ts"

/**
 * Lemon Squeezy Webhook Handler
 * Securely processes subscription events and syncs them to the Supabase 'subscriptions' table.
 */
serve(async (req) => {
    const LS_WEBHOOK_SECRET = Deno.env.get('LEMONSQUEEZY_WEBHOOK_SECRET') || ''

    // 1. Verify HMAC Signature
    const signature = req.headers.get('x-signature')
    const rawBody = await req.text()

    if (!signature) return new Response('Unauthorized', { status: 401 })

    const encoder = new TextEncoder()
    const keyBuffer = encoder.encode(LS_WEBHOOK_SECRET)
    const dataBuffer = encoder.encode(rawBody)

    const hmacKey = await crypto.subtle.importKey(
        'raw', keyBuffer, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']
    )

    // Convert signature from hex to Uint8Array
    const signatureBuffer = new Uint8Array(
        signature.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
    )

    const isValid = await crypto.subtle.verify('HMAC', hmacKey, signatureBuffer, dataBuffer)

    if (!isValid) {
        console.error("Webhook signature verification failed.")
        return new Response('Invalid signature', { status: 401 })
    }

    // 2. Parse Payload
    const payload = JSON.parse(rawBody)
    const eventName = payload.meta.event_name
    const customData = payload.meta.custom_data
    const userId = customData?.user_id

    if (!userId) {
        console.warn("Webhook received without a user_id in custom_data. Ignoring.")
        return new Response('User ID missing', { status: 200 })
    }

    // 3. Initialize Supabase Admin Client
    const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // 4. Handle Subscription Events
    if (eventName === 'subscription_created' || eventName === 'subscription_updated') {
        const data = payload.data.attributes

        const { error } = await supabase
            .from('subscriptions')
            .upsert({
                user_id: userId,
                lemon_squeezy_id: payload.data.id,
                variant_id: data.variant_id.toString(),
                status: data.status, // LS statuses: 'active', 'on_trial', 'past_due', 'cancelled'
                renews_at: data.renews_at,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' })

        if (error) {
            console.error("Error syncing subscription to DB:", error)
            return new Response('Database sync error', { status: 500 })
        }
    }

    return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
    })
})
