'use client'
import { usePathname } from 'next/navigation'

const HIDDEN_ON = ['/auth/onboarding', '/onboarding/plan', '/onboarding/checkout', '/auth/login', '/auth/signup']

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const noSidebar = HIDDEN_ON.some(p => pathname.startsWith(p))

  return (
    <div className={noSidebar ? '' : 'md:ml-56'}>
      <div className={noSidebar ? '' : 'pb-20 md:pb-0'}>
        {children}
      </div>
    </div>
  )
}
