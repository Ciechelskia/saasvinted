'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Generation {
  titre: string
  description: string
  mots_cles: string[]
}

type VintedStyle = 'simple' | 'premium' | 'vente_rapide'

interface Generations {
  vinted?: Record<VintedStyle, Generation>
  leboncoin?: Generation
  ebay?: Generation
  facebook?: Generation
  // Legacy format support
  simple?: Generation
  premium?: Generation
  vente_rapide?: Generation
}

interface ListingResultProps {
  listingId: string
  generations: Generations
}

const PLATFORMS = [
  { key: 'vinted', label: 'Vinted', color: '#09B1BA', emoji: '🛍' },
  { key: 'leboncoin', label: 'Leboncoin', color: '#F56B2A', emoji: '🏷' },
  { key: 'ebay', label: 'eBay', color: '#E43137', emoji: '📦' },
  { key: 'facebook', label: 'Facebook', color: '#1877F2', emoji: '📱' },
]

const VINTED_STYLES: Record<VintedStyle, string> = {
  simple: 'Simple',
  premium: 'Premium',
  vente_rapide: 'Vente rapide',
}

// Normalise les données qu'elles soient dans l'ancien ou nouveau format
function normalize(generations: Generations): Record<string, any> {
  if (generations.vinted) return generations as any
  // Legacy : simple/premium/vente_rapide à la racine
  return {
    vinted: {
      simple: generations.simple,
      premium: generations.premium,
      vente_rapide: generations.vente_rapide,
    },
    leboncoin: null,
    ebay: null,
    facebook: null,
  }
}

export default function ListingResult({ listingId, generations }: ListingResultProps) {
  const data = normalize(generations)
  const [platform, setPlatform] = useState('vinted')
  const [vintedStyle, setVintedStyle] = useState<VintedStyle>('simple')
  const [copied, setCopied] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const supabase = createClient()

  function currentGen(): Generation | null {
    if (platform === 'vinted') return data.vinted?.[vintedStyle] ?? null
    return data[platform] ?? null
  }

  const gen = currentGen()

  function copyToClipboard(text: string, key: string) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  async function saveToBackoffice() {
    if (!gen) return
    setSaving(true)
    await supabase.from('listings').update({
      title: gen.titre,
      description: gen.description,
      keywords: gen.mots_cles,
      style: platform === 'vinted' ? vintedStyle : platform,
      status: 'ready',
    }).eq('id', listingId)
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const availablePlatforms = PLATFORMS.filter(p => {
    if (p.key === 'vinted') return !!data.vinted
    return !!data[p.key]
  })

  return (
    <div className="space-y-4" style={{ fontFamily: 'Mulish, sans-serif' }}>

      {/* Onglets plateformes */}
      <div className="flex flex-wrap gap-2">
        {availablePlatforms.map(p => (
          <button
            key={p.key}
            onClick={() => setPlatform(p.key)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all"
            style={{
              backgroundColor: platform === p.key ? p.color : '#f3f4f6',
              color: platform === p.key ? 'white' : '#4b5563',
              boxShadow: platform === p.key ? `0 2px 8px ${p.color}40` : 'none',
            }}
          >
            <span>{p.emoji}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {/* Sous-onglets Vinted */}
      {platform === 'vinted' && (
        <div className="flex gap-1.5">
          {(Object.keys(VINTED_STYLES) as VintedStyle[]).map(style => (
            <button
              key={style}
              onClick={() => setVintedStyle(style)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{
                backgroundColor: vintedStyle === style ? '#09B1BA' : '#ebedff',
                color: vintedStyle === style ? 'white' : '#4852e8',
              }}
            >
              {VINTED_STYLES[style]}
            </button>
          ))}
        </div>
      )}

      {gen ? (
        <>
          {/* Titre */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-bold text-gray-700">Titre</label>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold ${gen.titre.length > (platform === 'vinted' ? 140 : platform === 'leboncoin' ? 100 : platform === 'ebay' ? 80 : 100) ? 'text-red-500' : 'text-gray-400'}`}>
                  {gen.titre.length}/{platform === 'vinted' ? 140 : platform === 'leboncoin' ? 100 : platform === 'ebay' ? 80 : 100}
                </span>
                <button
                  onClick={() => copyToClipboard(gen.titre, 'titre')}
                  className="text-xs font-bold hover:underline"
                  style={{ color: '#4852e8' }}
                >
                  {copied === 'titre' ? '✓ Copié !' : 'Copier'}
                </button>
              </div>
            </div>
            <input
              value={gen.titre}
              readOnly
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 bg-gray-50"
              style={{ '--tw-ring-color': '#4852e8' } as any}
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-bold text-gray-700">
                Description {platform === 'ebay' && <span className="text-xs font-normal text-gray-400 ml-1">(HTML)</span>}
              </label>
              <button
                onClick={() => copyToClipboard(gen.description, 'desc')}
                className="text-xs font-bold hover:underline"
                style={{ color: '#4852e8' }}
              >
                {copied === 'desc' ? '✓ Copié !' : 'Copier'}
              </button>
            </div>
            {platform === 'ebay' ? (
              <div
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: gen.description }}
              />
            ) : (
              <textarea
                value={gen.description}
                readOnly
                rows={5}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none resize-none bg-gray-50"
              />
            )}
          </div>

          {/* Mots-clés */}
          {gen.mots_cles && gen.mots_cles.length > 0 && (
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Mots-clés</label>
              <div className="flex flex-wrap gap-2">
                {gen.mots_cles.map((kw, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: '#ebedff', color: '#4852e8' }}
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <button
            onClick={() => copyToClipboard(`${gen.titre}\n\n${gen.description}`, 'all')}
            className="w-full py-2.5 rounded-xl font-bold text-sm transition-all"
            style={{ border: '2px solid #4852e8', color: '#4852e8', backgroundColor: copied === 'all' ? '#ebedff' : 'white' }}
          >
            {copied === 'all'
              ? `✓ Copié ! Colle sur ${PLATFORMS.find(p => p.key === platform)?.label}`
              : `📋 Tout copier — coller sur ${PLATFORMS.find(p => p.key === platform)?.label}`}
          </button>

          <button
            onClick={saveToBackoffice}
            disabled={saving}
            className="w-full py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50 text-white"
            style={{ backgroundColor: '#4852e8' }}
          >
            {saved ? '✓ Sauvegardé !' : saving ? 'Sauvegarde...' : 'Sauvegarder dans mon back-office'}
          </button>
        </>
      ) : (
        <div className="text-center py-8 text-gray-400">
          <p className="text-sm">Contenu non disponible pour cette plateforme.</p>
          <p className="text-xs mt-1">Génère un nouvel article pour avoir toutes les plateformes.</p>
        </div>
      )}
    </div>
  )
}
