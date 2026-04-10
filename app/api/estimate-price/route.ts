import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const body = await request.json()
  const { brand, category, size, condition, listing_id } = body

  if (!category) return NextResponse.json({ error: 'Catégorie requise' }, { status: 400 })

  let query = supabase
    .from('market_data')
    .select('price')
    .eq('is_active', true)
    .ilike('category', `%${category}%`)

  if (brand) query = query.ilike('brand', `%${brand}%`)
  if (size) query = query.eq('size', size)
  if (condition) query = query.eq('condition', condition)

  const { data: exactMatches } = await query
  let prices = (exactMatches || []).map(d => d.price)
  let matchCount = prices.length
  let matchQuality: 'exact' | 'approximate' | 'insufficient' = 'exact'

  if (prices.length < 3) {
    const { data: fallback } = await supabase
      .from('market_data')
      .select('price')
      .eq('is_active', true)
      .ilike('category', `%${category}%`)

    prices = (fallback || []).map(d => d.price)
    matchCount = prices.length
    matchQuality = prices.length >= 3 ? 'approximate' : 'insufficient'
  }

  if (prices.length === 0) {
    return NextResponse.json({ insufficient: true, message: 'Données insuffisantes' })
  }

  const med = median(prices)
  const result = {
    price_fast: Math.round(med * 0.75),
    price_standard: Math.round(med),
    price_max: Math.round(med * 1.30),
    match_count: matchCount,
    match_quality: matchQuality
  }

  if (listing_id) {
    await supabase.from('listings').update({
      price_fast: result.price_fast,
      price_standard: result.price_standard,
      price_max: result.price_max
    }).eq('id', listing_id).eq('user_id', user.id)
  }

  return NextResponse.json(result)
}
