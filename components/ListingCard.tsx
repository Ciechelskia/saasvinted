'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Listing } from '@/types/database'

const STATUS_CONFIG = {
  draft: { label: 'Brouillon', bg: '#fff8ed', color: '#92400e' },
  ready: { label: 'Prêt à publier', bg: '#ebedff', color: '#4852e8' },
  published: { label: 'En ligne', bg: '#dcfce7', color: '#166534' },
  sold: { label: 'Vendu', bg: '#f3f4f6', color: '#6b7280' },
}

const NEXT_ACTIONS: Record<string, { label: string; status: string }[]> = {
  draft: [{ label: 'Marquer prêt', status: 'ready' }],
  ready: [{ label: 'Marquer publié', status: 'published' }],
  published: [{ label: '✓ Vendu', status: 'sold' }],
  sold: [],
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const [status, setStatus] = useState(listing.status)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function changeStatus(newStatus: string) {
    setLoading(true)
    const res = await fetch(`/api/listings/${listing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
    if (res.ok) {
      setStatus(newStatus as any)
      router.refresh()
    }
    setLoading(false)
  }

  const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft
  const actions = NEXT_ACTIONS[status as keyof typeof NEXT_ACTIONS] || []

  return (
    <div
      className={`bg-white rounded-xl p-4 transition-all ${status === 'sold' ? 'opacity-50' : ''}`}
      style={{ border: '1px solid #e5e7eb', fontFamily: 'Mulish, sans-serif' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <Link href={`/articles/${listing.id}`} className="hover:underline">
            <h3 className="font-bold text-gray-900 text-sm truncate">
              {listing.title || `${listing.brand || ''} ${listing.category} ${listing.size}`}
            </h3>
          </Link>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span
              className="text-xs px-2.5 py-0.5 rounded-full font-bold"
              style={{ backgroundColor: config.bg, color: config.color }}
            >
              {config.label}
            </span>
            {listing.brand && <span className="text-xs text-gray-400 font-semibold">{listing.brand}</span>}
            {listing.size && <span className="text-xs text-gray-400">T. {listing.size}</span>}
            {listing.price_standard && (
              <span className="text-xs font-bold" style={{ color: '#4852e8' }}>~{listing.price_standard}€</span>
            )}
          </div>
          <p className="text-xs text-gray-300 mt-1.5 font-semibold">
            {new Date(listing.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </p>
        </div>
        <div className="flex flex-col gap-1 flex-shrink-0">
          {actions.map(action => (
            <button
              key={action.status}
              onClick={() => changeStatus(action.status)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg font-bold transition-all disabled:opacity-50 whitespace-nowrap"
              style={{ backgroundColor: '#ebedff', color: '#4852e8' }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
