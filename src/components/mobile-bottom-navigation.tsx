'use client'

import { GlassNav } from '@zakisheriff/liquid-glass'
import Link from 'next/link'
import { useOptimistic, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { getAppNavigationItems } from '@/components/app-navigation'
import { useIsMobile } from '@/hooks/use-mobile'

export function MobileBottomNavigation({ openTips }: { openTips: number }) {
  const mobile = useIsMobile()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const items = getAppNavigationItems(pathname, searchParams.get('ansicht'))
  const [activeIndex, select] = useOptimistic(items.findIndex(item => item.active))
  const [, startTransition] = useTransition()

  if (!mobile) return null

  const tabs = items.map(({ key, label, icon: Icon, href }) => {
    const count = key === 'tippen' && openTips > 0 ? openTips : 0
    const name = count ? `${label}, ${count} ${count === 1 ? 'offener Tipp' : 'offene Tipps'}` : label
    return {
      href, label, name,
      icon: (
        <span className="relative" aria-hidden="true" ref={element => {
          // GlassNav uses the visible label as the button name and has no separate badge prop.
          if (key === 'tippen') element?.closest('[role="tab"]')?.setAttribute('aria-label', name)
        }}>
          <Icon className="size-6" strokeWidth={1.5} />
          {count > 0 && <span className="mobile-bottom-badge">{count}</span>}
        </span>
      ),
    }
  })

  return (
    <div className="mobile-bottom-navigation pointer-events-none fixed inset-x-0 z-40 min-[760px]:hidden">
      <nav aria-label="Hauptnavigation" className="pointer-events-auto mx-auto w-full max-w-[30rem]">
        {activeIndex < 0 ? (
          <div className="mobile-liquid-dock mobile-bottom-nav-grid">
            {tabs.map(tab => (
              <Link key={tab.href} href={tab.href} aria-label={tab.name}
                className="mobile-bottom-tab flex min-w-0 flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-ring">
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            ))}
          </div>
        ) : (
          <GlassNav
            aria-label="Hauptbereiche"
            className="mobile-liquid-dock"
            items={tabs}
            activeIndex={activeIndex}
            onChange={index => startTransition(() => {
              select(index)
              router.push(items[index].href)
            })}
          />
        )}
      </nav>
    </div>
  )
}
