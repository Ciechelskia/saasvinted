import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const COMMANDS: Record<string, string> = {
  '/start': `👋 Bienvenue ! Pour connecter ton compte, va dans l'application → Paramètres → Telegram et clique sur "Connecter".`,
  '/help': `📋 Commandes disponibles :\n/start - Démarrer\n/help - Aide\n/status - Ton statut\n/stop - Se déconnecter`,
  '/stop': `Tu t'es déconnecté. À bientôt !`
}

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-telegram-bot-api-secret-token')
  if (secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const body = await request.json()
  const message = body.message
  if (!message) return NextResponse.json({ ok: true })

  const chatId = message.chat.id
  const text = message.text || ''

  const reply = COMMANDS[text.split(' ')[0]]
  if (reply) {
    await sendTelegramMessage(chatId, reply)
    return NextResponse.json({ ok: true })
  }

  if (text.startsWith('CONNECT_')) {
    const token = text.replace('CONNECT_', '').trim()
    const supabase = await createClient()

    const { data: pending } = await supabase
      .from('telegram_pending_connections')
      .select('user_id')
      .eq('token', token)
      .gte('expires_at', new Date().toISOString())
      .single()

    if (pending) {
      await supabase.from('telegram_connections').upsert({
        user_id: pending.user_id,
        telegram_chat_id: chatId.toString(),
        is_active: true
      })
      await supabase.from('telegram_pending_connections').delete().eq('token', token)
      await sendTelegramMessage(chatId, '✅ Compte connecté avec succès ! Tu recevras tes notifications ici.')
    } else {
      await sendTelegramMessage(chatId, "❌ Code invalide ou expiré. Génère un nouveau code dans l'application.")
    }
  }

  return NextResponse.json({ ok: true })
}

async function sendTelegramMessage(chatId: number | string, text: string) {
  await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
  })
}
