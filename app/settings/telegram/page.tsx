'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TelegramSettingsPage() {
  const [connection, setConnection] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [connectionData, setConnectionData] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase
      .from('telegram_connections')
      .select('*')
      .eq('is_active', true)
      .single()
      .then(({ data }) => { setConnection(data); setLoading(false) })
  }, [])

  async function generateToken() {
    setGenerating(true)
    const res = await fetch('/api/telegram/connect', { method: 'POST' })
    const data = await res.json()
    setConnectionData(data)
    setGenerating(false)
  }

  async function disconnect() {
    await fetch('/api/telegram/connect', { method: 'DELETE' })
    setConnection(null)
    setConnectionData(null)
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f4f4f4' }}>
      <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#4852e8', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Notifications Telegram</h1>

        {connection ? (
          <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e5e7eb' }}>
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-extrabold text-lg"
                style={{ backgroundColor: '#4852e8' }}
              >
                ✓
              </div>
              <div>
                <p className="font-extrabold text-gray-900">Telegram connecté</p>
                <p className="text-sm text-gray-400">
                  Depuis le {new Date(connection.connected_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>

            <div className="space-y-2 mb-5">
              {['Résumé quotidien à 20h', 'Rappels de baisse de prix', 'Alertes bonnes affaires'].map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-bold" style={{ color: '#22c55e' }}>✓</span>
                  <span>{f}</span>
                </div>
              ))}
            </div>

            <button
              onClick={disconnect}
              className="text-sm font-bold text-red-400 hover:text-red-600 transition-colors"
            >
              Déconnecter Telegram
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e5e7eb' }}>
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">✈️</div>
              <h2 className="font-extrabold text-gray-900 mb-1">Connecter Telegram</h2>
              <p className="text-sm text-gray-400">
                Reçois tes résumés quotidiens et alertes directement dans Telegram.
              </p>
            </div>

            {!connectionData ? (
              <button
                onClick={generateToken}
                disabled={generating}
                className="w-full text-white py-3.5 rounded-xl font-extrabold transition-all disabled:opacity-50"
                style={{ backgroundColor: '#4852e8' }}
              >
                {generating ? 'Génération...' : 'Générer un code de connexion'}
              </button>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl" style={{ backgroundColor: '#ebedff', border: '1px solid #c7caf9' }}>
                  <p className="text-sm font-extrabold mb-2" style={{ color: '#4852e8' }}>Étapes :</p>
                  <ol className="text-sm space-y-1 list-decimal list-inside mb-3" style={{ color: '#4852e8', opacity: 0.8 }}>
                    <li>Ouvre Telegram</li>
                    <li>Envoie ce message au bot :</li>
                  </ol>
                  <div
                    className="p-3 rounded-lg font-mono text-sm text-gray-900 font-bold select-all"
                    style={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
                  >
                    CONNECT_{connectionData.token}
                  </div>
                </div>

                <a
                  href={connectionData.deeplink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center text-white py-3.5 rounded-xl font-extrabold transition-all text-sm"
                  style={{ backgroundColor: '#229ED9' }}
                >
                  ✈️ Ouvrir Telegram directement →
                </a>

                <p className="text-xs text-gray-400 text-center font-semibold">Code valide 15 minutes</p>

                <button
                  onClick={generateToken}
                  className="w-full text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Générer un nouveau code
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
