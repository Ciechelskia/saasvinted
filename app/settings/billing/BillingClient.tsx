'use client'
import { useState } from 'react'
import { PLANS } from '@/lib/stripe'

interface Props {
  plan: string
  trialEndsAt: string | null
  subscription: any
  successMessage: boolean
}

const PLAN_ICONS: Record<string, string> = { starter: '🚀', growth: '⚡', pro: '🏆' }

export default function BillingClient({ plan, trialEndsAt, subscription, successMessage }: Props) {
  const [loading, setLoading] = useState<string | null>(null)
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')

  async function subscribe(priceId: string, planName: string) {
    setLoading(planName)
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId, plan: planName })
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    setLoading(null)
  }

  async function openPortal() {
    setLoading('portal')
    const res = await fetch('/api/stripe/portal', { method: 'POST' })
    const { url } = await res.json()
    if (url) window.location.href = url
    setLoading(null)
  }

  const isActive = ['starter', 'growth', 'pro'].includes(plan)
  const planLabel = plan === 'trial' ? 'Essai gratuit' : PLANS[plan as keyof typeof PLANS]?.name || plan

  const plans = [
    { key: 'starter', ...PLANS.starter },
    { key: 'growth', ...PLANS.growth, recommended: true },
    { key: 'pro', ...PLANS.pro },
  ]

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Abonnement</h1>

        {successMessage && (
          <div className="mb-6 p-4 rounded-xl font-semibold text-sm flex items-center gap-2" style={{ backgroundColor: '#ebedff', color: '#4852e8' }}>
            ✓ Abonnement activé ! Bienvenue sur Frippio.
          </div>
        )}

        {/* Plan actuel */}
        <div className="bg-white rounded-2xl p-5 mb-6" style={{ border: '1px solid #e5e7eb' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Plan actuel</p>
              <p className="text-xl font-extrabold" style={{ color: '#4852e8' }}>
                {PLAN_ICONS[plan] || '🎯'} {planLabel}
              </p>
              {plan === 'trial' && trialEndsAt && (
                <p className="text-sm text-amber-600 mt-1 font-semibold">
                  Essai gratuit · expire le {new Date(trialEndsAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                </p>
              )}
              {isActive && subscription?.current_period_end && (
                <p className="text-sm text-gray-400 mt-1">
                  Prochain prélèvement le {new Date(subscription.current_period_end * 1000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              )}
            </div>
            {isActive && (
              <button
                onClick={openPortal}
                disabled={loading === 'portal'}
                className="text-sm font-bold px-4 py-2 rounded-lg transition-all disabled:opacity-50"
                style={{ backgroundColor: '#ebedff', color: '#4852e8' }}
              >
                {loading === 'portal' ? '...' : 'Gérer →'}
              </button>
            )}
          </div>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center gap-3 mb-6">
          <span className="text-sm font-bold text-gray-700">Facturation :</span>
          {(['monthly', 'annual'] as const).map(b => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              className="px-4 py-1.5 rounded-full text-sm font-bold transition-all"
              style={{
                backgroundColor: billing === b ? '#4852e8' : '#e5e7eb',
                color: billing === b ? 'white' : '#6c757d',
              }}
            >
              {b === 'monthly' ? 'Mensuel' : 'Annuel −20%'}
            </button>
          ))}
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map(p => (
            <div
              key={p.key}
              className="bg-white rounded-2xl p-5 relative"
              style={{
                border: (p as any).recommended ? '2px solid #4852e8' : '1px solid #e5e7eb',
                boxShadow: (p as any).recommended ? '0 4px 20px rgba(72,82,232,0.1)' : 'none',
              }}
            >
              {(p as any).recommended && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-white text-xs font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: '#ef4444' }}
                >
                  RECOMMANDÉ
                </div>
              )}

              <div className="text-xl mb-1">{PLAN_ICONS[p.key]}</div>
              <h2 className="font-extrabold text-lg" style={{ color: '#4852e8' }}>{p.name}</h2>
              <p className="text-xs text-gray-400 mb-3">{p.tagline}</p>

              <div className="flex items-end gap-1 mb-4">
                <span className="text-2xl font-extrabold text-gray-900">
                  {billing === 'monthly' ? p.monthly.price : p.annual.price}€
                </span>
                <span className="text-gray-400 text-sm mb-0.5">/mois</span>
              </div>

              <ul className="space-y-1.5 mb-5">
                {p.features.map((f, i) => (
                  <li key={f} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <span className="font-bold mt-0.5 flex-shrink-0" style={{ color: '#22c55e' }}>
                      {i === 0 && p.key !== 'starter' ? '' : '✓'}
                    </span>
                    <span className={i === 0 && p.key !== 'starter' ? 'font-bold text-gray-700' : ''}>{f}</span>
                  </li>
                ))}
              </ul>

              {plan !== p.key ? (
                <button
                  onClick={() => subscribe(
                    billing === 'monthly' ? p.monthly.priceId : p.annual.priceId,
                    p.key
                  )}
                  disabled={loading === p.key}
                  className="w-full py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50"
                  style={{
                    backgroundColor: (p as any).recommended ? '#4852e8' : 'white',
                    color: (p as any).recommended ? 'white' : '#4852e8',
                    border: (p as any).recommended ? 'none' : '2px solid #4852e8',
                  }}
                >
                  {loading === p.key
                    ? 'Chargement...'
                    : plan === 'trial'
                    ? '14 jours gratuits'
                    : `Passer ${p.name}`}
                </button>
              ) : (
                <div className="text-center text-sm font-bold py-2.5" style={{ color: '#4852e8' }}>
                  Plan actuel ✓
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-400 text-center mt-6">
          14 jours gratuits sans carte · Résiliation en 1 clic · Aucun engagement
        </p>
      </div>
    </div>
  )
}
