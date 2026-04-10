'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PLANS } from '@/lib/stripe'

const PLAN_ICONS: Record<string, string> = {
  starter: '🚀',
  growth: '⚡',
  pro: '🏆',
}

export default function PlanPage() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()

  async function subscribe(priceId: string, planKey: string) {
    setLoading(planKey)
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId, plan: planKey })
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    setLoading(null)
  }

  const plans = [
    { key: 'starter', ...PLANS.starter, recommended: false },
    { key: 'growth', ...PLANS.growth, recommended: true },
    { key: 'pro', ...PLANS.pro, recommended: false },
  ]

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      {/* Step indicator */}
      <div className="max-w-3xl mx-auto mb-10">
        <div className="flex items-center justify-center gap-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: '#4852e8' }}>1</div>
            <span className="font-bold text-gray-900 text-sm">Choisir mon plan</span>
          </div>
          <div className="w-16 h-px mx-4" style={{ backgroundColor: '#e5e7eb' }} />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-gray-200 text-gray-400">2</div>
            <span className="text-gray-400 text-sm">Paiement</span>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-8">
        <div className="text-4xl mb-3">💡</div>
        <h1 className="text-2xl font-extrabold mb-1" style={{ color: '#4852e8' }}>
          Commence à vendre plus intelligemment
        </h1>
        <p className="text-gray-500 text-sm">14 jours gratuits · Sans carte bancaire · Résiliation à tout moment</p>
      </div>

      {/* Billing toggle */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <button
          onClick={() => setBilling('monthly')}
          className="px-4 py-2 rounded-full text-sm font-bold transition-all"
          style={{
            backgroundColor: billing === 'monthly' ? '#4852e8' : '#e5e7eb',
            color: billing === 'monthly' ? 'white' : '#6c757d',
          }}
        >
          Mensuel
        </button>
        <button
          onClick={() => setBilling('annual')}
          className="px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2"
          style={{
            backgroundColor: billing === 'annual' ? '#4852e8' : '#e5e7eb',
            color: billing === 'annual' ? 'white' : '#6c757d',
          }}
        >
          Annuel
          <span className="bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded-full font-bold">−20%</span>
        </button>
      </div>

      {/* Plan cards */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {plans.map(plan => (
          <div
            key={plan.key}
            className="bg-white rounded-2xl p-6 relative transition-all"
            style={{
              border: plan.recommended ? '2px solid #4852e8' : '1px solid #e5e7eb',
              boxShadow: plan.recommended ? '0 8px 32px rgba(72,82,232,0.12)' : '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            {plan.recommended && (
              <div
                className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-white text-xs font-extrabold uppercase tracking-wider"
                style={{ backgroundColor: '#ef4444' }}
              >
                RECOMMANDÉ
              </div>
            )}

            <div className="mb-4">
              <div className="text-2xl mb-2">{PLAN_ICONS[plan.key]}</div>
              <h2 className="text-lg font-extrabold" style={{ color: '#4852e8' }}>{plan.name}</h2>
              <p className="text-gray-500 text-xs mt-0.5">{plan.tagline}</p>
            </div>

            <div className="mb-5">
              <div className="flex items-end gap-1">
                <span className="text-3xl font-extrabold text-gray-900">
                  {billing === 'monthly' ? plan.monthly.price : plan.annual.price}€
                </span>
                <span className="text-gray-400 text-sm mb-1">/mois</span>
              </div>
              {billing === 'annual' && (
                <p className="text-xs text-gray-400 mt-0.5">
                  soit {plan.annual.price * 12}€/an · économise {(plan.monthly.price - plan.annual.price) * 12}€
                </p>
              )}
            </div>

            <button
              onClick={() => subscribe(
                billing === 'monthly' ? plan.monthly.priceId : plan.annual.priceId,
                plan.key
              )}
              disabled={loading === plan.key}
              className="w-full py-3 rounded-xl font-bold text-sm transition-all mb-5 disabled:opacity-60"
              style={{
                backgroundColor: plan.recommended ? '#4852e8' : 'white',
                color: plan.recommended ? 'white' : '#4852e8',
                border: plan.recommended ? 'none' : '2px solid #4852e8',
              }}
            >
              {loading === plan.key ? 'Chargement...' : 'Démarrer l\'essai gratuit'}
            </button>

            <ul className="space-y-2">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span
                    className="mt-0.5 font-bold flex-shrink-0"
                    style={{ color: i === 0 && plan.key !== 'starter' ? '#6c757d' : '#22c55e' }}
                  >
                    {i === 0 && plan.key !== 'starter' ? '' : '✓'}
                  </span>
                  <span className={i === 0 && plan.key !== 'starter' ? 'font-bold text-gray-700' : 'text-gray-600'}>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <p className="text-xs text-gray-400 text-center mt-5">
              14 jours d'accès gratuit au plan {plan.name}
            </p>
          </div>
        ))}
      </div>

      {/* How trial works */}
      <div className="max-w-sm mx-auto bg-white rounded-2xl p-6" style={{ border: '1px solid #e5e7eb' }}>
        <h3 className="font-extrabold text-gray-900 mb-4" style={{ color: '#4852e8' }}>Comment fonctionne l'essai gratuit</h3>
        <div className="space-y-4">
          {[
            { day: "Aujourd'hui", desc: "Accès immédiat à toutes les fonctionnalités du plan choisi", icon: '🔓' },
            { day: 'Jour 7', desc: 'Rappel par email : il reste 7 jours d\'essai', icon: '📧' },
            { day: 'Jour 14', desc: "Ton abonnement démarre. Annulable à tout moment avant.", icon: '⭐' },
          ].map((item, i) => (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="text-lg">{item.icon}</div>
                {i < 2 && <div className="w-px flex-1 mt-1" style={{ backgroundColor: '#e5e7eb', minHeight: '20px' }} />}
              </div>
              <div className="pb-4">
                <p className="font-bold text-sm" style={{ color: '#4852e8' }}>{item.day}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 mt-6">
        En souscrivant, vous acceptez nos{' '}
        <a href="/terms" className="underline">CGU</a>,{' '}
        <a href="/privacy" className="underline">Politique de confidentialité</a> et{' '}
        <a href="/refund" className="underline">Politique de remboursement</a>.
      </p>
    </div>
  )
}
