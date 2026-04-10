import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: userData } = await supabase
    .from('users')
    .select('plan, trial_ends_at')
    .eq('id', user.id)
    .single()

  const { data: listings } = await supabase
    .from('listings')
    .select('status, price_standard, sold_at, created_at')
    .eq('user_id', user.id)

  const totalListings = listings?.length || 0
  const publishedListings = listings?.filter(l => l.status === 'published').length || 0
  const soldListings = listings?.filter(l => l.status === 'sold').length || 0
  const totalRevenue = listings
    ?.filter(l => l.status === 'sold')
    .reduce((sum, l) => sum + (l.price_standard || 0), 0) || 0

  const plan = userData?.plan || 'trial'
  const isTrialing = plan === 'trial'
  const trialDaysLeft = userData?.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(userData.trial_ends_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0

  const stats = [
    { label: 'Articles total', value: totalListings, icon: '◫' },
    { label: 'En ligne', value: publishedListings, icon: '◉' },
    { label: 'Vendus', value: soldListings, icon: '✓' },
    { label: 'CA total', value: `${totalRevenue.toFixed(0)}€`, icon: '€' },
  ]

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="max-w-3xl mx-auto">

        {/* Trial banner */}
        {isTrialing && trialDaysLeft > 0 && (
          <div
            className="mb-6 p-4 rounded-xl flex items-center justify-between"
            style={{ backgroundColor: '#ebedff', border: '1px solid #c7caf9' }}
          >
            <div>
              <p className="font-bold text-sm" style={{ color: '#4852e8' }}>Essai gratuit</p>
              <p className="text-sm" style={{ color: '#4852e8', opacity: 0.7 }}>
                {trialDaysLeft} jour{trialDaysLeft > 1 ? 's' : ''} restant{trialDaysLeft > 1 ? 's' : ''}
              </p>
            </div>
            <Link
              href="/settings/billing"
              className="text-white px-4 py-2 rounded-lg text-sm font-bold transition-all"
              style={{ backgroundColor: '#4852e8' }}
            >
              Voir les plans
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-gray-900">Bonjour 👋</h1>
          <p className="text-gray-400 mt-1 text-sm">Voici l'état de tes ventes</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {stats.map(stat => (
            <div
              key={stat.label}
              className="bg-white rounded-xl p-5"
              style={{ border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
            >
              <p className="text-2xl font-extrabold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-400 mt-1 font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        {totalListings === 0 ? (
          <div
            className="bg-white rounded-2xl p-10 text-center"
            style={{ border: '1px solid #e5e7eb' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl"
              style={{ backgroundColor: '#ebedff' }}
            >
              📸
            </div>
            <h2 className="font-extrabold text-gray-900 mb-2">Crée ton premier article</h2>
            <p className="text-gray-400 text-sm mb-6">Upload une photo et génère tes annonces sur 4 plateformes en 30 secondes</p>
            <Link
              href="/articles/new"
              className="inline-block text-white px-8 py-3 rounded-xl font-bold transition-all"
              style={{ backgroundColor: '#4852e8' }}
            >
              Commencer →
            </Link>
          </div>
        ) : (
          <div className="flex gap-3">
            <Link
              href="/articles/new"
              className="flex-1 text-white py-3.5 rounded-xl font-bold transition-all text-center text-sm"
              style={{ backgroundColor: '#4852e8' }}
            >
              + Nouvel article
            </Link>
            <Link
              href="/articles"
              className="flex-1 bg-white text-gray-700 py-3.5 rounded-xl font-bold transition-all text-center text-sm hover:bg-gray-50"
              style={{ border: '1px solid #e5e7eb' }}
            >
              Voir tous mes articles
            </Link>
          </div>
        )}

        {/* Plateformes rapide info */}
        {totalListings > 0 && (
          <div className="mt-6 bg-white rounded-xl p-5" style={{ border: '1px solid #e5e7eb' }}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Plateformes disponibles</p>
            <div className="flex gap-2 flex-wrap">
              {[
                { name: 'Vinted', color: '#09B1BA' },
                { name: 'Leboncoin', color: '#F56B2A' },
                { name: 'eBay', color: '#E43137' },
                { name: 'Facebook', color: '#1877F2' },
              ].map(p => (
                <span
                  key={p.name}
                  className="px-3 py-1 rounded-full text-white text-xs font-bold"
                  style={{ backgroundColor: p.color }}
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
