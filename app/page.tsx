import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'Mulish, sans-serif' }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto border-b border-gray-100">
        <div className="font-extrabold text-xl" style={{ color: '#4852e8' }}>Frippio</div>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-sm font-semibold text-gray-500 hover:text-gray-900">Se connecter</Link>
          <Link
            href="/auth/signup"
            className="text-white px-4 py-2 rounded-lg text-sm font-bold transition-all"
            style={{ backgroundColor: '#4852e8' }}
          >
            Essai gratuit
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 pt-20 pb-24 max-w-3xl mx-auto">
        <div
          className="inline-block text-xs font-extrabold px-4 py-1.5 rounded-full mb-6 uppercase tracking-widest"
          style={{ backgroundColor: '#ebedff', color: '#4852e8' }}
        >
          Cross-listing · IA · Multi-plateformes
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-5">
          1 photo → annonces sur<br />
          <span style={{ color: '#4852e8' }}>Vinted, Leboncoin, eBay & Facebook</span>
        </h1>
        <p className="text-xl text-gray-500 mb-8 max-w-xl mx-auto leading-relaxed">
          L'IA génère le contenu optimisé pour chaque plateforme. Tu copies-colles. Vends 4x plus vite.
        </p>
        <Link
          href="/auth/signup"
          className="inline-block text-white px-8 py-4 rounded-xl text-lg font-bold transition-all"
          style={{ backgroundColor: '#4852e8', boxShadow: '0 8px 24px rgba(72,82,232,0.3)' }}
        >
          Démarrer l'essai gratuit — 14 jours →
        </Link>
        <p className="text-sm text-gray-400 mt-3">Sans carte bancaire · Résiliation en 1 clic</p>
      </section>

      {/* Comment ça marche */}
      <section className="py-20 px-6 max-w-4xl mx-auto">
        <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-14">Comment ça marche</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Upload une photo', desc: "L'IA analyse ton article en 10 secondes : marque, catégorie, état, matière." },
            { step: '2', title: "L'IA génère tout", desc: "Titre, description et mots-clés optimisés pour Vinted, Leboncoin, eBay et Facebook." },
            { step: '3', title: 'Tu copies-colles', desc: "Un clic pour copier le contenu adapté à chaque plateforme. Ton compte reste privé." },
          ].map(item => (
            <div key={item.step} className="text-center">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-xl font-extrabold"
                style={{ backgroundColor: '#4852e8' }}
              >
                {item.step}
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platforms */}
      <section className="py-16 px-6" style={{ backgroundColor: '#f4f4f4' }}>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-3">4 plateformes, 1 seul outil</h2>
          <p className="text-gray-500 mb-8">Contenu adapté aux règles de chaque plateforme</p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { name: 'Vinted', color: '#09B1BA' },
              { name: 'Leboncoin', color: '#F56B2A' },
              { name: 'eBay', color: '#E43137' },
              { name: 'Facebook', color: '#1877F2' },
            ].map(p => (
              <div
                key={p.name}
                className="px-6 py-3 rounded-xl font-bold text-white text-sm"
                style={{ backgroundColor: p.color }}
              >
                {p.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-3">Tarifs simples</h2>
          <p className="text-gray-500 text-center mb-12">14 jours gratuits · Sans carte bancaire</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Starter', price: '9', tagline: 'Pour commencer',
                features: ['Articles illimités', 'Cross-listing 4 plateformes', 'Génération IA', 'Estimation de prix'],
                recommended: false,
              },
              {
                name: 'Croissance', price: '19', tagline: 'Pour les revendeurs actifs',
                features: ['Tout Starter +', 'Génération IA avancée (3 styles)', 'Bulk upload (20 photos)', 'Analytics & suivi ventes', 'Notifications Telegram'],
                recommended: true,
              },
              {
                name: 'Pro', price: '39', tagline: 'Pour les pros',
                features: ['Tout Croissance +', 'Republication automatique', 'Export comptable', 'Support prioritaire'],
                recommended: false,
              },
            ].map(plan => (
              <div
                key={plan.name}
                className="bg-white rounded-2xl p-7 relative"
                style={{
                  border: plan.recommended ? '2px solid #4852e8' : '1px solid #e5e7eb',
                  boxShadow: plan.recommended ? '0 8px 32px rgba(72,82,232,0.12)' : '0 2px 8px rgba(0,0,0,0.05)',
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
                <h3 className="font-extrabold text-lg mb-0.5" style={{ color: '#4852e8' }}>{plan.name}</h3>
                <p className="text-xs text-gray-400 mb-4">{plan.tagline}</p>
                <div className="flex items-end gap-1 mb-5">
                  <span className="text-3xl font-extrabold text-gray-900">{plan.price}€</span>
                  <span className="text-gray-400 text-sm mb-0.5">/mois</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="font-bold" style={{ color: '#22c55e' }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/auth/signup"
                  className="block text-center py-3 rounded-xl font-bold text-sm transition-all"
                  style={{
                    backgroundColor: plan.recommended ? '#4852e8' : 'white',
                    color: plan.recommended ? 'white' : '#4852e8',
                    border: plan.recommended ? 'none' : '2px solid #4852e8',
                  }}
                >
                  Essayer gratuitement 14 jours
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-6 max-w-2xl mx-auto">
        <h2 className="text-2xl font-extrabold text-gray-900 text-center mb-10">Questions fréquentes</h2>
        <div className="space-y-6">
          {[
            { q: 'Est-ce que vous accédez à mon compte Vinted ?', r: "Non, jamais. On génère le contenu, tu le publies toi-même. Aucun identifiant Vinted n'est demandé." },
            { q: 'Puis-je vendre sur plusieurs plateformes en même temps ?', r: "Oui, c'est exactement le but. Frippio génère un contenu différent et optimisé pour Vinted, Leboncoin, eBay et Facebook Marketplace." },
            { q: 'Puis-je annuler à tout moment ?', r: "Oui, en 1 clic depuis ton profil. Aucun engagement, aucune pénalité." },
            { q: "Comment fonctionne l'estimation de prix ?", r: "Basée sur des milliers d'annonces similaires analysées sur Vinted. 3 stratégies : vente rapide, standard, marge maximale." },
          ].map(item => (
            <div key={item.q} className="border-b border-gray-100 pb-6">
              <h3 className="font-bold text-gray-900 mb-2">{item.q}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item.r}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center text-white" style={{ backgroundColor: '#4852e8' }}>
        <h2 className="text-3xl font-extrabold mb-4">Prêt à vendre plus vite ?</h2>
        <p className="mb-8 text-lg opacity-80">14 jours gratuits · Sans carte bancaire · 100% safe</p>
        <Link
          href="/auth/signup"
          className="inline-block bg-white px-8 py-4 rounded-xl text-lg font-bold transition-all hover:opacity-90"
          style={{ color: '#4852e8' }}
        >
          Commencer gratuitement →
        </Link>
      </section>

      <footer className="py-8 px-6 text-center text-sm text-gray-400 border-t">
        <p>© 2025 Frippio · Ton compte Vinted ne nous touche jamais</p>
      </footer>
    </div>
  )
}
