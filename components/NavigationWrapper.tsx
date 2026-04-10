'use client'
import { usePathname } from 'next/navigation'
import Navigation from './Navigation'

// Pages où la sidebar ne doit pas apparaître
const HIDDEN_ON = ['/auth/onboarding', '/onboarding/plan', '/onboarding/checkout', '/auth/login', '/auth/signup']

export default function NavigationWrapper() {
  const pathname = usePathname()
  const hidden = HIDDEN_ON.some(p => pathname.startsWith(p))
  if (hidden) return null
  return <Navigation />
}
