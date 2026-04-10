'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { href: '/articles', label: 'Mes articles', icon: '◫' },
  { href: '/articles/new', label: 'Nouvel article', icon: '+', highlight: true },
  { href: '/settings/billing', label: 'Abonnement', icon: '◈' },
]

export default function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const isActive = (href: string) =>
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:flex fixed left-0 top-0 h-full w-56 bg-white border-r border-gray-100 flex-col py-6" style={{ fontFamily: 'Mulish, sans-serif' }}>
        <div className="px-5 mb-8">
          <span className="font-extrabold text-xl" style={{ color: '#4852e8' }}>Frippio</span>
        </div>
        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                item.highlight
                  ? 'text-white mt-2 mb-1'
                  : isActive(item.href)
                  ? 'text-white'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
              style={
                item.highlight
                  ? { backgroundColor: '#4852e8' }
                  : isActive(item.href)
                  ? { backgroundColor: '#4852e8' }
                  : {}
              }
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="px-3 pt-4 border-t border-gray-100 mx-3 space-y-0.5">
          <Link
            href="/settings/telegram"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              pathname.startsWith('/settings/telegram')
                ? 'text-white'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
            style={pathname.startsWith('/settings/telegram') ? { backgroundColor: '#4852e8' } : {}}
          >
            <span>✈</span>
            <span>Telegram</span>
          </Link>
          <button
            onClick={signOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-gray-600 hover:bg-gray-50 w-full transition-all"
          >
            <span>→</span>
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex z-50">
        {NAV_ITEMS.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center py-3 text-xs font-semibold transition-colors ${
              isActive(item.href) ? '' : 'text-gray-400'
            }`}
            style={isActive(item.href) && !item.highlight ? { color: '#4852e8' } : {}}
          >
            {item.highlight ? (
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xl -mt-5 shadow-lg"
                style={{ backgroundColor: '#4852e8', boxShadow: '0 4px 14px rgba(72,82,232,0.4)' }}
              >
                +
              </span>
            ) : (
              <span className="text-lg">{item.icon}</span>
            )}
            <span className={item.highlight ? 'mt-0.5' : ''}>{item.highlight ? '' : item.label}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
