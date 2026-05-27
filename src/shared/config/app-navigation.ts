import type { HeaderNavItem } from '#/components/navigation/header-nav.types'

export const guestRegisterNavItem: HeaderNavItem = {
  label: 'Utwórz konto',
  to: '/register',
  variant: 'primary',
}

export const customerReservationsNavItem: HeaderNavItem = {
  label: 'Moje rezerwacje',
  to: '/reservations',
}

export const ownerReservationsNavItem: HeaderNavItem = {
  label: 'Rezerwacje',
  to: '/owner/reservations',
}

export const ownerProfileNavItem: HeaderNavItem = {
  label: 'Profil firmy',
  to: '/owner/profile',
}

export const ownerServicesNavItem: HeaderNavItem = {
  label: 'Moje usługi',
  to: '/owner/services',
}

export const ownerManagementNavItems: HeaderNavItem[] = [
  ownerReservationsNavItem,
  ownerProfileNavItem,
  ownerServicesNavItem,
]

export const searchNavItem: HeaderNavItem = {
  label: 'Wyszukiwarka',
  to: '/',
}
