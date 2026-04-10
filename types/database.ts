export type Plan = 'trial' | 'starter' | 'pro'
export type ListingStatus = 'draft' | 'ready' | 'published' | 'sold'
export type ListingStyle = 'simple' | 'premium' | 'vente_rapide'
export type SpeedEstimate = 'fast' | 'moderate' | 'slow'
export type AIConfidence = 'haute' | 'moyenne' | 'faible'
export type NotificationType = 'daily_recap' | 'price_drop' | 'deal_alert'

export interface Listing {
  id: string
  user_id: string
  title: string | null
  description: string | null
  style: ListingStyle | null
  brand: string | null
  category: string | null
  size: string | null
  condition: string | null
  color: string | null
  keywords: string[] | null
  price_fast: number | null
  price_standard: number | null
  price_max: number | null
  speed_estimate: SpeedEstimate | null
  ai_confidence: AIConfidence | null
  ai_warning: string | null
  status: ListingStatus
  published_at: string | null
  sold_at: string | null
  created_at: string
}

export interface User {
  id: string
  email: string
  plan: Plan
  trial_ends_at: string | null
  stripe_customer_id: string | null
  created_at: string
}

export interface MarketData {
  id: string
  brand: string
  category: string
  size: string | null
  condition: string | null
  price: number
  scraped_at: string
}
