'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  border: '1.5px solid #e5e7eb',
  borderRadius: '10px',
  fontSize: '14px',
  fontFamily: 'Mulish, sans-serif',
  outline: 'none',
  transition: 'border-color 0.15s',
}

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
    })
    if (error) {
      setError(error.message)
    } else if (data.user && !data.session) {
      // Email confirmation required
      setError('Vérifie ta boîte mail pour confirmer ton compte avant de te connecter.')
    } else {
      router.push('/auth/onboarding')
    }
    setLoading(false)
  }

  const fieldStyle = (name: string) => ({
    ...inputStyle,
    borderColor: focused === name ? '#4852e8' : '#e5e7eb',
    boxShadow: focused === name ? '0 0 0 3px rgba(72,82,232,0.1)' : 'none',
  })

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="bg-white rounded-2xl p-8 w-full max-w-md" style={{ border: '1px solid #e5e7eb', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>

        <div className="mb-8">
          <div className="font-extrabold text-2xl mb-4" style={{ color: '#4852e8' }}>Frippio</div>
          <span
            className="inline-block text-xs font-extrabold px-3 py-1.5 rounded-full mb-4 uppercase tracking-wider"
            style={{ backgroundColor: '#ebedff', color: '#4852e8' }}
          >
            14 jours gratuits · Sans carte bancaire
          </span>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Créer mon compte</h1>
          <p className="text-gray-400 text-sm">Photo → annonces sur 4 plateformes en 30 secondes</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
              required
              placeholder="ton@email.com"
              style={fieldStyle('email')}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused(null)}
              required
              minLength={8}
              placeholder="8 caractères minimum"
              style={fieldStyle('password')}
            />
          </div>

          {error && (
            <div
              className="p-3 rounded-xl text-sm font-semibold"
              style={
                error.includes('boîte mail')
                  ? { backgroundColor: '#ebedff', color: '#4852e8' }
                  : { backgroundColor: '#fef2f2', color: '#dc2626' }
              }
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full text-white py-3.5 rounded-xl font-extrabold transition-all disabled:opacity-50"
            style={{ backgroundColor: '#4852e8', boxShadow: '0 4px 16px rgba(72,82,232,0.3)' }}
          >
            {loading ? 'Création...' : 'Commencer gratuitement →'}
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-4 text-center font-semibold">
          Ton compte Vinted ne nous touche jamais · 100% safe
        </p>
        <p className="text-sm text-gray-400 mt-3 text-center">
          Déjà un compte ?{' '}
          <Link href="/auth/login" className="font-extrabold hover:underline" style={{ color: '#4852e8' }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
