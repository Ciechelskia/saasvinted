import type { Metadata } from 'next'
import { Mulish } from 'next/font/google'
import './globals.css'
import { createClient } from '@/lib/supabase/server'
import NavigationWrapper from '@/components/NavigationWrapper'

const mulish = Mulish({
  variable: '--font-mulish',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'Frippio — Cross-listing IA pour revendeurs',
  description: "1 photo → annonces sur Vinted, Leboncoin, eBay et Facebook Marketplace en 30 secondes.",
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <html lang="fr" className={mulish.variable}>
      <body className="antialiased" style={{ fontFamily: 'Mulish, sans-serif' }}>
        {user ? (
          <>
            <NavigationWrapper />
            <div className="md:ml-56 pb-20 md:pb-0">
              {children}
            </div>
          </>
        ) : (
          <>{children}</>
        )}
      </body>
    </html>
  )
}
