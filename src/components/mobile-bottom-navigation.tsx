'use client'

import Link from 'next/link'
import { useEffect, useOptimistic, useState, useTransition } from 'react'
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform, useVelocity } from 'framer-motion'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { getAppNavigationItems } from '@/components/app-navigation'
import { cn } from '@/lib/utils'

// Position is measured in tab steps, so rest thresholds must be sub-pixel.
const pillSpring = { stiffness: 240, damping: 28, mass: 0.85, restDelta: 0.0001, restSpeed: 0.005 }

function NavigationIndicator({ index, pressed }: { index: number; pressed: boolean }) {
  const reducedMotion = useReducedMotion()
  const position = useSpring(index, pillSpring)
  const pressure = useSpring(0, { stiffness: 700, damping: 35, mass: 0.5 })
  const velocity = useVelocity(position)
  const deformationTarget = useTransform(velocity, (speed) => reducedMotion ? 0 : Math.tanh(Math.abs(speed) / 8))
  const deformation = useSpring(deformationTarget, { stiffness: 220, damping: 26, mass: 0.6 })
  const transform = useMotionTemplate`translate3d(calc(${position} * (100% + 4px)), 0, 0)`
  const scaleX = useTransform(() => reducedMotion ? 1 : 1 + deformation.get() * 0.14 + pressure.get() * 0.025)
  const scaleY = useTransform(() => reducedMotion ? 1 : 1 - deformation.get() * 0.085 - pressure.get() * 0.06)

  useEffect(() => {
    if (reducedMotion) {
      position.jump(index)
    } else {
      position.set(index)
    }
  }, [index, reducedMotion, position])

  // Releasing pressure must not restart the positional spring.
  useEffect(() => {
    if (reducedMotion) {
      pressure.jump(0)
      deformation.jump(0)
    } else {
      pressure.set(pressed ? 1 : 0)
    }
  }, [pressed, reducedMotion, pressure, deformation])

  return (
    <motion.span aria-hidden="true" className="mobile-bottom-indicator" style={{ transform }}>
      <motion.span className="mobile-bottom-indicator-surface" style={{ scaleX, scaleY }} />
    </motion.span>
  )
}

export function MobileBottomNavigation({ openTips }: { openTips: number }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [, startTransition] = useTransition()
  const navigationItems = getAppNavigationItems(pathname, searchParams.get('ansicht'))
  const currentKey = navigationItems.find((item) => item.active)?.key ?? null
  const [selectedKey, selectKey] = useOptimistic(currentKey)
  const [interaction, setInteraction] = useState<{ key: NonNullable<typeof currentKey>; pressed: boolean } | null>(null)
  const visualKey = interaction?.key ?? selectedKey
  const selectedIndex = navigationItems.findIndex((item) => item.key === visualKey)
  const cancelPress = (key: NonNullable<typeof currentKey>) => {
    setInteraction((current) => current?.key === key && current.pressed ? null : current)
  }

  return (
    <div className="mobile-bottom-navigation pointer-events-none fixed inset-x-0 z-40 min-[760px]:hidden">
      <nav aria-label="Hauptnavigation" className="mobile-liquid-dock pointer-events-auto mx-auto w-full max-w-[30rem]">
        <div className="mobile-bottom-nav-grid">
          {selectedIndex >= 0 && (
            <NavigationIndicator index={selectedIndex} pressed={interaction?.pressed ?? false} />
          )}
          {navigationItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              aria-label={item.key === 'tippen' && openTips > 0 ? `Tippen, ${openTips} ${openTips === 1 ? 'offener Tipp' : 'offene Tipps'}` : undefined}
              data-active={item.key === visualKey}
              onPointerDown={(event) => {
                if (event.isPrimary && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  setInteraction({ key: item.key, pressed: true })
                }
              }}
              onPointerUp={() => {
                // Keep the destination until navigation takes over on click.
                setInteraction((current) => current?.key === item.key ? { ...current, pressed: false } : current)
              }}
              onPointerCancel={() => cancelPress(item.key)}
              onPointerLeave={() => cancelPress(item.key)}
              onBlur={() => cancelPress(item.key)}
              onNavigate={(event) => {
                event.preventDefault()
                startTransition(() => {
                  selectKey(item.key)
                  setInteraction(null)
                  router.push(item.href)
                })
              }}
              className={cn(
                'mobile-bottom-tab relative flex min-w-0 flex-col items-center justify-center px-1',
                'focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
                item.key === visualKey && 'font-semibold',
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
