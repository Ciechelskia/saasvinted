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

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('Email ou mot de passe incorrect.')
    } else {
      router.push('/dashboard')
      router.refresh()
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
          <div className="font-extrabold text-2xl mb-6" style={{ color: '#4852e8' }}>Frippio</div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Connexion</h1>
          <p className="text-gray-400 text-sm">Accède à ton assistant vendeur</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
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
              placeholder="••••••••"
              style={fieldStyle('password')}
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl text-sm font-semibold" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full text-white py-3.5 rounded-xl font-extrabold transition-all disabled:opacity-50 mt-2"
            style={{ backgroundColor: '#4852e8' }}
          >
            {loading ? 'Connexion...' : 'Se connecter →'}
          </button>
        </form>

        <p className="text-sm text-gray-400 mt-5 text-center">
          Pas encore de compte ?{' '}
          <Link href="/auth/signup" className="font-extrabold hover:underline" style={{ color: '#4852e8' }}>
            Essai gratuit 14 jours
          </Link>
        </p>
      </div>
    </div>
  )
}
