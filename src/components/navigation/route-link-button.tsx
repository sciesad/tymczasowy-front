import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { Button } from '#/components/ui/button'

type RouteLinkButtonVariant = 'primary' | 'secondary'

type RouteLinkButtonLayout = 'inline' | 'block'

type RouteLinkButtonProps = {
  children: ReactNode
  layout?: RouteLinkButtonLayout
  params?: LinkProps['params']
  search?: LinkProps['search']
  to: LinkProps['to']
  variant?: RouteLinkButtonVariant
}

export function RouteLinkButton({
  children,
  layout = 'inline',
  params,
  search,
  to,
  variant = 'primary',
}: RouteLinkButtonProps) {
  const button = (
    <Button asChild className={layout === 'block' ? 'w-full' : undefined} variant={variant}>
      <Link params={params} search={search} to={to}>
        {children}
      </Link>
    </Button>
  )

  if (layout === 'block') {
    return <div className="sm:col-span-2">{button}</div>
  }

  return button
}
