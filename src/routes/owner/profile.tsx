import { createFileRoute } from '@tanstack/react-router'

import { OwnerProfileEditPage } from '#/features/owner-profile'

export const Route = createFileRoute('/owner/profile')({
  component: OwnerProfileEditPage,
})
