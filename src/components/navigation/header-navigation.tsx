import type { ReactNode } from 'react'

import { NavLink } from './nav-link'
import type { HeaderNavItem } from './header-nav.types'
import { MobileNavMenu } from './mobile-nav-menu'

type HeaderNavigationProps = {
  menuItems?: HeaderNavItem[]
  menuLabel?: string
  primaryItems?: HeaderNavItem[]
  trailing?: ReactNode
}

export function HeaderNavigation({
  menuItems = [],
  menuLabel,
  primaryItems = [],
  trailing,
}: HeaderNavigationProps) {
  return (
    <>
      {primaryItems.map((item) => (
        <NavLink key={`${String(item.to)}-${item.label}`} to={item.to} variant={item.variant}>
          {item.label}
        </NavLink>
      ))}

      {menuItems.map((item) => (
        <NavLink
          key={`${String(item.to)}-${item.label}`}
          hiddenBelowSm
          to={item.to}
          variant={item.variant}
        >
          {item.label}
        </NavLink>
      ))}

      <MobileNavMenu items={menuItems} label={menuLabel} />

      {trailing}
    </>
  )
}
