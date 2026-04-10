import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendTelegramMessage, canSendNotification, logNotification } from '../send-telegram/index.ts'

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')!

  const { data: connections } = await supabase
    .from('telegram_connections')
    .select('user_id, telegram_chat_id')
    .eq('is_active', true)

  if (!connections?.length) return new Response('OK')

  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]
  today.setHours(0, 0, 0, 0)

  for (const conn of connections) {
    const { data: user } = await supabase
      .from('users')
      .select('plan')
      .eq('id', conn.user_id)
      .single()

    if (user?.plan !== 'pro') continue
    if (!(await canSendNotification(supabase, conn.user_id, 3))) continue

    const { data: listings } = await supabase
      .from('listings')
      .select('status, sold_at, price_standard, created_at')
      .eq('user_id', conn.user_id)

    const activeListings = listings?.filter(l => l.status === 'published').length || 0
    const soldToday = listings?.filter(l =>
      l.status === 'sold' && l.sold_at && l.sold_at.startsWith(todayStr)
    ) || []
    const revenue = soldToday.reduce((sum: number, l: any) => sum + (l.price_standard || 0), 0)

    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const staleListings = listings?.filter(l =>
      l.status === 'published' && new Date(l.created_at) < sevenDaysAgo
    ) || []

    if (activeListings === 0) continue

    const date = today.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    let message = `📊 <b>Résumé du ${date}</b>\n\n`
    message += `Articles en ligne : ${activeListings}\n`
    message += `Ventes du jour : ${soldToday.length}\n`
    message += `CA du jour : ${revenue.toFixed(2)}€\n`

    if (staleListings.length > 0) {
      message += `\n⚠️ ${staleListings.length} article(s) sans vente depuis +7 jours`
      message += `\n💡 Pense à baisser les prix de 2-3€`
    }

    await sendTelegramMessage(conn.telegram_chat_id, message, BOT_TOKEN)
    await logNotification(supabase, conn.user_id, 'daily_recap', message)
  }

  return new Response('OK')
})
