import { Link, type LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

type NavLinkVariant = 'inline' | 'muted' | 'primary'

type NavLinkProps = {
  children: ReactNode
  hiddenBelowSm?: boolean
  to: LinkProps['to']
  variant?: NavLinkVariant
}

const variantClass: Record<NavLinkVariant, string> = {
  inline:
    'inline-flex h-11 items-center rounded-md px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  muted:
    'rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  primary:
    'rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
}

export function NavLink({ children, hiddenBelowSm = false, to, variant = 'muted' }: NavLinkProps) {
  return (
    <Link
      className={cn(variantClass[variant], hiddenBelowSm && 'hidden sm:inline-flex')}
      to={to}
    >
      {children}
    </Link>
  )
}
