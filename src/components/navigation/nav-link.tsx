import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { navLinkClass, type NavLinkVariant } from './nav-link.variants'

type NavLinkProps = {
  children: ReactNode
  hiddenBelowSm?: boolean
  to: LinkProps['to']
  variant?: NavLinkVariant
}

export function NavLink({
  children,
  hiddenBelowSm = false,
  to,
  variant = 'muted',
}: NavLinkProps) {
  return (
    <Link
      className={cn(navLinkClass[variant], hiddenBelowSm && 'hidden sm:inline-flex')}
      data-slot="nav-link"
      to={to}
    >
      {children}
    </Link>
  )
}
