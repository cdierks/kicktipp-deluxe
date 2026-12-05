'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { getAppNavigationItems } from '@/components/app-navigation'
import { cn } from '@/lib/utils'

export function MobileBottomNavigation({ openTips }: { openTips: number }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const navigationItems = getAppNavigationItems(pathname, searchParams.get('ansicht'))

  return (
    <div className="mobile-bottom-navigation pointer-events-none fixed inset-x-0 z-40 min-[760px]:hidden">
      <nav aria-label="Hauptnavigation" className="mobile-liquid-dock pointer-events-auto mx-auto w-full max-w-[30rem]">
        <div className="mobile-bottom-nav-grid">
          {navigationItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              aria-label={item.key === 'tippen' && openTips > 0 ? `Tippen, ${openTips} ${openTips === 1 ? 'offener Tipp' : 'offene Tipps'}` : undefined}
              data-active={item.active}
              className={cn(
                'mobile-bottom-tab relative flex min-w-0 flex-col items-center justify-center px-1',
                'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
                item.active && 'font-semibold',
              )}
            >
              <span className="relative z-10">{item.key === 'tippen' && openTips > 0 && <span aria-hidden="true" className="mobile-bottom-badge">{openTips}</span>}<item.icon aria-hidden={true} className="size-6" strokeWidth={1.5} /></span>
              <span className="relative z-10 max-w-full truncate text-xs leading-4">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
