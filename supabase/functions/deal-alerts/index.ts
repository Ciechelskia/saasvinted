import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendTelegramMessage, logNotification } from '../send-telegram/index.ts'

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')!

  const { data: marketData } = await supabase
    .from('market_data')
    .select('brand, category, size, condition, price, source_url, scraped_at')
    .eq('is_active', true)
    .gte('scraped_at', new Date(Date.now() - 5 * 60 * 1000).toISOString())

  if (!marketData?.length) return new Response('OK')

  for (const item of marketData) {
    const { data: similar } = await supabase
      .from('market_data')
      .select('price')
      .eq('category', item.category)
      .eq('is_active', true)
      .neq('source_url', item.source_url)

    if (!similar || similar.length < 3) continue

    const prices = similar.map((s: any) => s.price).sort((a: number, b: number) => a - b)
    const median = prices[Math.floor(prices.length / 2)]
    const threshold = median * 0.60

    if (item.price > threshold) continue

    const savings = Math.round(median - item.price)
    const message = `🔥 <b>Bonne affaire détectée !</b>\n\n${item.brand || ''} ${item.category} ${item.size || ''} — ${item.condition || ''}\nPrix : ${item.price}€ (marché : ~${Math.round(median)}€)\nÉconomie estimée : ${savings}€\n\n${item.source_url ? `👉 <a href="${item.source_url}">Voir l'annonce</a>\n\n` : ''}⚡ Agis vite — les bonnes affaires partent vite`

    const { data: connections } = await supabase
      .from('telegram_connections')
      .select('user_id, telegram_chat_id')
      .eq('is_active', true)

    for (const conn of connections || []) {
      const { data: user } = await supabase
        .from('users')
        .select('plan')
        .eq('id', conn.user_id)
        .single()

      if (user?.plan !== 'pro') continue

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { count: dealCount } = await supabase
        .from('notifications_log')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', conn.user_id)
        .eq('type', 'deal_alert')
        .gte('sent_at', today.toISOString())

      if ((dealCount || 0) >= 10) continue

      await sendTelegramMessage(conn.telegram_chat_id, message, BOT_TOKEN)
      await logNotification(supabase, conn.user_id, 'deal_alert', message)
    }
  }

  return new Response('OK')
})
