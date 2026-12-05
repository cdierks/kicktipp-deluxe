import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PageHeader({
  eyebrow,
  title,
  description,
  leading,
  aside,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  leading?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  const hasIdentityVisual = Boolean(leading)

  return (
    <header
      className={cn(
        'grid gap-4 border-b border-border pb-4 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center',
        !hasIdentityVisual && !aside && 'max-lg:sr-only',
        !hasIdentityVisual && aside && 'max-lg:border-0 max-lg:pb-0',
        className,
      )}
    >
      <div className={cn('min-w-0', !hasIdentityVisual && 'max-lg:sr-only')}>
        {eyebrow && (
          <div className={cn('text-xs font-medium text-secondary-text', hasIdentityVisual && 'page-header-identity-copy')}>
            {eyebrow}
          </div>
        )}
        <div className={cn('page-header-title-row', eyebrow && 'mt-1')}>
          {leading && <div className="shrink-0">{leading}</div>}
          <h1 className="min-w-0 text-2xl font-semibold leading-8 text-foreground sm:text-[32px] sm:leading-10">
            {title}
          </h1>
        </div>
        {description && (
          <div className={cn('mt-1 max-w-2xl text-sm leading-6 text-secondary-text sm:text-base', hasIdentityVisual && 'page-header-identity-copy')}>
            {description}
          </div>
        )}
      </div>
      {aside && <div className="w-full lg:w-auto lg:justify-self-end">{aside}</div>}
    </header>
  )
}
