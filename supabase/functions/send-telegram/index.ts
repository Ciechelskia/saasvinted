export async function sendTelegramMessage(chatId: string, text: string, botToken: string) {
  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
  })
  return response.json()
}

export async function canSendNotification(
  supabase: any,
  userId: string,
  maxPerDay = 3
): Promise<boolean> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { count } = await supabase
    .from('notifications_log')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('sent_at', today.toISOString())

  return (count || 0) < maxPerDay
}

export async function logNotification(
  supabase: any,
  userId: string,
  type: string,
  content: string,
  listingId?: string
) {
  await supabase.from('notifications_log').insert({
    user_id: userId,
    type,
    content,
    listing_id: listingId || null
  })
}
