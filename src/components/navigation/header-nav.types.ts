import type { LinkProps } from '@tanstack/react-router'

import type { NavLinkVariant } from './nav-link.variants'

export type HeaderNavVariant = NavLinkVariant

export type HeaderNavItem = {
  label: string
  to: LinkProps['to']
  variant?: HeaderNavVariant
}
