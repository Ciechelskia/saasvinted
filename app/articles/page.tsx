import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ListingCard from '@/components/ListingCard'

type StatusFilter = 'all' | 'draft' | 'ready' | 'published' | 'sold'

export default async function ArticlesPage({
  searchParams
}: {
  searchParams: { status?: StatusFilter }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: userData } = await supabase
    .from('users')
    .select('plan, trial_ends_at')
    .eq('id', user.id)
    .single()

  const isPro = userData?.plan === 'pro' || userData?.plan === 'growth'
  const activeFilter = searchParams.status || 'all'

  let query = supabase
    .from('listings')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (activeFilter !== 'all') {
    query = query.eq('status', activeFilter)
  }

  const { data: listings } = await query

  const filters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Tous' },
    { value: 'draft', label: 'Brouillons' },
    { value: 'ready', label: 'Prêts' },
    { value: 'published', label: 'En ligne' },
    { value: 'sold', label: 'Vendus' },
  ]

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900">Mes articles</h1>
          <Link
            href="/articles/new"
            className="text-white px-4 py-2 rounded-lg text-sm font-bold transition-all"
            style={{ backgroundColor: '#4852e8' }}
          >
            + Nouveau
          </Link>
        </div>

        {/* Filtres */}
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {filters.map(f => (
            <Link
              key={f.value}
              href={f.value === 'all' ? '/articles' : `/articles?status=${f.value}`}
              className="px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-all"
              style={{
                backgroundColor: activeFilter === f.value ? '#4852e8' : 'white',
                color: activeFilter === f.value ? 'white' : '#6c757d',
                border: activeFilter === f.value ? 'none' : '1px solid #e5e7eb',
              }}
            >
              {f.label}
            </Link>
          ))}
        </div>

        {listings && listings.length > 0 ? (
          <div className="space-y-3">
            {listings.map(listing => (
              <ListingCard key={listing.id} listing={listing as any} />
            ))}
          </div>
        ) : (
          <div
            className="bg-white rounded-2xl p-12 text-center"
            style={{ border: '1px solid #e5e7eb' }}
          >
            <p className="text-gray-400 text-lg font-bold mb-2">Aucun article</p>
            <p className="text-gray-400 text-sm mb-6">Crée ton premier article en 30 secondes</p>
            <Link
              href="/articles/new"
              className="inline-block text-white px-6 py-3 rounded-xl font-bold transition-all"
              style={{ backgroundColor: '#4852e8' }}
            >
              Créer mon premier article →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
