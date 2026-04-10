import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia' as any,
})

export const PLANS = {
  starter: {
    name: 'Starter',
    tagline: 'Tout pour commencer à vendre',
    monthly: { price: 9, priceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID! },
    annual: { price: 7, priceId: process.env.STRIPE_STARTER_ANNUAL_PRICE_ID! },
    features: [
      'Articles illimités',
      'Cross-listing Vinted + Leboncoin + Facebook',
      'Génération IA (style simple)',
      'Estimation de prix',
      'Back-office complet',
    ],
  },
  growth: {
    name: 'Croissance',
    tagline: 'Idéal pour les revendeurs actifs',
    monthly: { price: 19, priceId: process.env.STRIPE_GROWTH_MONTHLY_PRICE_ID! },
    annual: { price: 15, priceId: process.env.STRIPE_GROWTH_ANNUAL_PRICE_ID! },
    features: [
      'Tout Starter, plus',
      'Cross-listing eBay inclus',
      'Génération IA avancée (3 styles)',
      'Détection vente automatique',
      'Bulk upload (20 photos → 20 annonces)',
      '100 suppressions de fond/mois',
      'Notifications Telegram',
    ],
  },
  pro: {
    name: 'Pro',
    tagline: 'Pour les revendeurs professionnels',
    monthly: { price: 39, priceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID! },
    annual: { price: 32, priceId: process.env.STRIPE_PRO_ANNUAL_PRICE_ID! },
    features: [
      'Tout Croissance, plus',
      'Republication automatique',
      '500 suppressions de fond/mois',
      'Analytics performance avancés',
      'Export comptable',
      'Support prioritaire',
    ],
  }
}
