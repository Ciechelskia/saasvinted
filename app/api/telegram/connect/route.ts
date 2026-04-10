import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const { data: userData } = await supabase
    .from('users')
    .select('plan')
    .eq('id', user.id)
    .single()

  if (userData?.plan !== 'pro') {
    return NextResponse.json({ error: 'Plan Pro requis' }, { status: 403 })
  }

  const token = crypto.randomBytes(16).toString('hex').toUpperCase()

  await supabase.from('telegram_pending_connections').upsert({
    user_id: user.id,
    token,
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString()
  }, { onConflict: 'user_id' })

  const botUsername = process.env.TELEGRAM_BOT_USERNAME || 'ton_bot'

  return NextResponse.json({
    token,
    instructions: `Ouvre Telegram et envoie ce message à @${botUsername} : CONNECT_${token}`,
    deeplink: `https://t.me/${botUsername}?start=CONNECT_${token}`
  })
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  await supabase.from('telegram_connections').update({ is_active: false }).eq('user_id', user.id)
  return NextResponse.json({ success: true })
}
