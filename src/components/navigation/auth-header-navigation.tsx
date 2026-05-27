import { LogOut } from 'lucide-react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { useAuth } from '#/features/auth'
import {
  customerReservationsNavItem,
  guestRegisterNavItem,
  ownerManagementNavItems,
} from '#/shared/config/app-navigation'

import { HeaderAuthPlaceholder } from './header-auth-placeholder'
import { HeaderNavigation } from './header-navigation'

type AuthHeaderNavigationProps = {
  onLogout: () => void | Promise<void>
}

export function AuthHeaderNavigation({ onLogout }: AuthHeaderNavigationProps) {
  const { status, user } = useAuth()

  if (status === 'checking') {
    return <HeaderAuthPlaceholder />
  }

  if (status === 'authenticated' && user) {
    return (
      <HeaderNavigation
        menuItems={
          user.type === 'owner'
            ? ownerManagementNavItems
            : [customerReservationsNavItem]
        }
        menuLabel={user.type === 'owner' ? 'Panel właściciela' : 'Twoje konto'}
        trailing={
          <>
            <Badge tone="primary">
              {user.type === 'owner' ? 'Właściciel' : 'Klient'}
            </Badge>
            <Button size="sm" variant="ghost" onClick={onLogout}>
              <LogOut aria-hidden="true" className="size-4" />
              Wyloguj
            </Button>
          </>
        }
      />
    )
  }

  return (
    <HeaderNavigation
      menuItems={[guestRegisterNavItem]}
      menuLabel="Konto"
      primaryItems={[{ label: 'Zaloguj', to: '/login', variant: 'inline' }]}
    />
  )
}
