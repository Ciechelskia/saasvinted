'use client'
import { useState, useEffect } from 'react'

interface PriceEstimateProps {
  listingId: string
  brand?: string
  category: string
  size: string
  condition: string
}

const PRICE_TIERS = [
  { key: 'price_fast', label: 'Vente rapide', delay: 'moins de 2 semaines', dot: '#22c55e' },
  { key: 'price_standard', label: 'Prix standard', delay: '2 à 5 semaines', dot: '#f59e0b' },
  { key: 'price_max', label: 'Marge maximale', delay: 'plus de 5 semaines', dot: '#ef4444' },
]

export default function PriceEstimate({ listingId, brand, category, size, condition }: PriceEstimateProps) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/estimate-price', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listing_id: listingId, brand, category, size, condition })
    })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-2 animate-pulse">
      <div className="h-3 rounded-full bg-gray-200 w-1/2" />
      {[1, 2, 3].map(i => <div key={i} className="h-14 rounded-xl bg-gray-100" />)}
    </div>
  )

  if (!data || data.insufficient) return (
    <div className="p-4 rounded-xl text-sm font-semibold text-gray-400" style={{ backgroundColor: '#f4f4f4' }}>
      Données insuffisantes pour cette catégorie. Prix libre à définir.
    </div>
  )

  return (
    <div style={{ fontFamily: 'Mulish, sans-serif' }}>
      <p className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">
        Basé sur {data.match_count} annonces similaires
        {data.match_quality === 'approximate' && ' (approximatif)'}
      </p>
      <div className="space-y-2">
        {PRICE_TIERS.map(tier => (
          <div
            key={tier.key}
            className="flex items-center justify-between p-4 rounded-xl"
            style={{ backgroundColor: '#f4f4f4', border: '1px solid #e5e7eb' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: tier.dot }} />
              <div>
                <p className="text-sm font-bold text-gray-900">{tier.label}</p>
                <p className="text-xs text-gray-400">{tier.delay}</p>
              </div>
            </div>
            <span className="text-xl font-extrabold text-gray-900">{data[tier.key]}€</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-300 font-semibold mt-3 text-center">Estimation indicative · Les prix varient selon la demande</p>
    </div>
  )
}
