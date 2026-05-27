import { useNavigate } from '@tanstack/react-router'

import { AppHeader } from '#/components/layout'
import { AuthHeaderNavigation } from '#/components/navigation'
import { useAuth } from '#/features/auth'

export function ProviderSearchHeader() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    await navigate({ to: '/', search: {} })
  }

  return (
    <AppHeader
      navigation={<AuthHeaderNavigation onLogout={handleLogout} />}
      title="Szukaj usług"
    />
  )
}
