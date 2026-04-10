'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const SELLING_PROFILES = [
  { value: 'fulltime', icon: '🚀', label: 'Mon activité principale', desc: 'Je revends à temps plein' },
  { value: 'parttime', icon: '⚡', label: 'Complément de revenus', desc: 'Je revends à temps partiel' },
  { value: 'hobby', icon: '🕐', label: 'Je vide mes placards', desc: 'Juste de temps en temps' },
]

const PRODUCT_CATEGORIES = [
  { value: 'clothes_women', label: 'Vêtements femme', icon: '👗' },
  { value: 'clothes_men', label: 'Vêtements homme', icon: '👔' },
  { value: 'clothes_kids', label: 'Vêtements enfant', icon: '👶' },
  { value: 'shoes', label: 'Chaussures & Sneakers', icon: '👟' },
  { value: 'bags', label: 'Sacs & Accessoires', icon: '👜' },
  { value: 'home', label: 'Maison & Déco', icon: '🏠' },
  { value: 'tech', label: 'High-tech & Électronique', icon: '📱' },
  { value: 'books', label: 'Livres & Médias', icon: '📚' },
  { value: 'toys', label: 'Jouets & Jeux', icon: '🧸' },
  { value: 'other', label: 'Autre', icon: '📦' },
]

const PLATFORMS = [
  { value: 'vinted', label: 'Vinted', color: '#09B1BA' },
  { value: 'leboncoin', label: 'Leboncoin', color: '#F56B2A' },
  { value: 'facebook', label: 'Facebook Marketplace', color: '#1877F2' },
  { value: 'ebay', label: 'eBay', color: '#E43137' },
  { value: 'vestiaire', label: 'Vestiaire Collective', color: '#1a1a1a' },
  { value: 'other', label: 'Autre', color: '#6c757d' },
]

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [platforms, setPlatforms] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const totalSteps = 3

  function toggleCategory(val: string) {
    setCategories(prev =>
      prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]
    )
  }

  function togglePlatform(val: string) {
    setPlatforms(prev =>
      prev.includes(val) ? prev.filter(p => p !== val) : [...prev, val]
    )
  }

  async function finish() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('users').update({
        onboarding_profile: profile,
        onboarding_categories: categories,
        onboarding_platforms: platforms,
      }).eq('id', user.id)
    }
    router.push('/onboarding/plan')
  }

  function next() {
    if (step < totalSteps - 1) setStep(step + 1)
    else finish()
  }

  const canNext =
    (step === 0 && profile !== '') ||
    (step === 1 && categories.length > 0) ||
    (step === 2 && platforms.length > 0)

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="bg-white rounded-2xl shadow-sm p-8 w-full max-w-lg">

        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className="h-1.5 flex-1 rounded-full transition-all duration-300"
              style={{ backgroundColor: i <= step ? '#4852e8' : '#e5e7eb' }}
            />
          ))}
        </div>

        {/* Step 0 — Profil vendeur */}
        {step === 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#4852e8' }}>Étape 1 sur 3</p>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Comment tu revends ?</h1>
            <p className="text-gray-500 text-sm mb-6">On adapte l'expérience à ton profil</p>
            <div className="space-y-3">
              {SELLING_PROFILES.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setProfile(opt.value)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all"
                  style={{
                    borderColor: profile === opt.value ? '#4852e8' : '#e5e7eb',
                    backgroundColor: profile === opt.value ? '#ebedff' : 'white',
                  }}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <div>
                    <p className="font-bold text-gray-900">{opt.label}</p>
                    <p className="text-sm text-gray-500">{opt.desc}</p>
                  </div>
                  {profile === opt.value && (
                    <div className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: '#4852e8' }}>✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1 — Types de produits */}
        {step === 1 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#4852e8' }}>Étape 2 sur 3</p>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Qu'est-ce que tu vends ?</h1>
            <p className="text-gray-500 text-sm mb-6">Sélectionne tout ce qui te correspond</p>
            <div className="grid grid-cols-2 gap-2">
              {PRODUCT_CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  onClick={() => toggleCategory(cat.value)}
                  className="flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all"
                  style={{
                    borderColor: categories.includes(cat.value) ? '#4852e8' : '#e5e7eb',
                    backgroundColor: categories.includes(cat.value) ? '#ebedff' : 'white',
                  }}
                >
                  <span>{cat.icon}</span>
                  <span className="text-sm font-semibold text-gray-700">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Plateformes */}
        {step === 2 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#4852e8' }}>Étape 3 sur 3</p>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Où est-ce que tu vends ?</h1>
            <p className="text-gray-500 text-sm mb-6">Frippio générera du contenu adapté à chaque plateforme</p>
            <div className="space-y-2">
              {PLATFORMS.map(p => (
                <button
                  key={p.value}
                  onClick={() => togglePlatform(p.value)}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all"
                  style={{
                    borderColor: platforms.includes(p.value) ? '#4852e8' : '#e5e7eb',
                    backgroundColor: platforms.includes(p.value) ? '#ebedff' : 'white',
                  }}
                >
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="font-semibold text-gray-800">{p.label}</span>
                  {platforms.includes(p.value) && (
                    <div className="ml-auto w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: '#4852e8' }}>✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={next}
          disabled={!canNext || saving}
          className="w-full mt-8 py-3.5 rounded-xl font-bold text-white text-base transition-all disabled:opacity-40"
          style={{ backgroundColor: '#4852e8' }}
        >
          {saving ? 'Chargement...' : step < totalSteps - 1 ? 'Continuer →' : 'Choisir mon plan →'}
        </button>

        <button
          onClick={() => router.push('/onboarding/plan')}
          className="w-full mt-2 py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Passer cette étape
        </button>
      </div>
    </div>
  )
}
