import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendTelegramMessage, canSendNotification, logNotification } from '../send-telegram/index.ts'

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')!

  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const { data: listings } = await supabase
    .from('listings')
    .select('id, title, brand, category, size, published_at, user_id')
    .eq('status', 'published')
    .lte('published_at', sevenDaysAgo.toISOString())

  if (!listings?.length) return new Response('OK')

  for (const listing of listings) {
    const { data: user } = await supabase
      .from('users')
      .select('plan')
      .eq('id', listing.user_id)
      .single()

    if (user?.plan !== 'pro') continue

    const { data: conn } = await supabase
      .from('telegram_connections')
      .select('telegram_chat_id')
      .eq('user_id', listing.user_id)
      .eq('is_active', true)
      .single()

    if (!conn) continue
    if (!(await canSendNotification(supabase, listing.user_id, 3))) continue

    const { count: reminderCount } = await supabase
      .from('notifications_log')
      .select('*', { count: 'exact', head: true })
      .eq('listing_id', listing.id)
      .eq('type', 'price_drop')

    if ((reminderCount || 0) >= 3) continue

    const publishedAt = new Date(listing.published_at)
    const daysSince = Math.floor((now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24))

    let message = ''
    if (daysSince >= 14 && daysSince < 21) {
      message = `⏰ <b>Toujours pas vendu !</b>\n\n${listing.title || listing.category}\n\nEn ligne depuis ${daysSince} jours. Nouvelle baisse conseillée : -3€ supplémentaires.`
    } else if (daysSince >= 7 && daysSince < 14) {
      message = `💡 <b>Conseil prix</b>\n\n${listing.title || listing.category}\n\nEn ligne depuis ${daysSince} jours. Baisser de 2-3€ peut accélérer la vente.`
    }

    if (!message) continue

    await sendTelegramMessage(conn.telegram_chat_id, message, BOT_TOKEN)
    await logNotification(supabase, listing.user_id, 'price_drop', message, listing.id)
  }

  return new Response('OK')
})
