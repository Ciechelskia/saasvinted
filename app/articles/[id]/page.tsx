import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ListingResult from '@/components/ListingResult'
import PriceEstimate from '@/components/PriceEstimate'

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: listing } = await supabase
    .from('listings')
    .select('*, listing_images(*), ai_generations(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!listing) redirect('/articles')

  const generations = listing.ai_generations?.[0]?.raw_output

  const STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
    draft: { label: 'Brouillon', bg: '#fff8ed', color: '#92400e' },
    ready: { label: 'Prêt à publier', bg: '#ebedff', color: '#4852e8' },
    published: { label: 'En ligne', bg: '#dcfce7', color: '#166534' },
    sold: { label: 'Vendu', bg: '#f3f4f6', color: '#6b7280' },
  }
  const statusCfg = STATUS_CONFIG[listing.status] || STATUS_CONFIG.draft

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/articles" className="text-gray-400 hover:text-gray-600 font-bold text-sm">← Retour</Link>
          <span
            className="px-3 py-1 rounded-full text-xs font-extrabold"
            style={{ backgroundColor: statusCfg.bg, color: statusCfg.color }}
          >
            {statusCfg.label}
          </span>
        </div>

        {/* Annonce générée */}
        {generations ? (
          <div className="bg-white rounded-2xl p-6 mb-4" style={{ border: '1px solid #e5e7eb' }}>
            <h2 className="font-extrabold text-gray-900 mb-1">Ton annonce</h2>
            <p className="text-gray-400 text-xs mb-5">Contenu généré pour 4 plateformes</p>
            <ListingResult listingId={listing.id} generations={generations} />
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center mb-4" style={{ border: '1px solid #e5e7eb' }}>
            <p className="text-gray-400 font-semibold">Annonce en cours de génération...</p>
          </div>
        )}

        {/* Estimation de prix */}
        {listing.category && listing.size && listing.condition && (
          <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e5e7eb' }}>
            <h2 className="font-extrabold text-gray-900 mb-4">Estimation de prix</h2>
            <PriceEstimate
              listingId={listing.id}
              brand={listing.brand || undefined}
              category={listing.category}
              size={listing.size}
              condition={listing.condition}
            />
          </div>
        )}
      </div>
    </div>
  )
}
