import { createFileRoute } from '@tanstack/react-router'

import { ServiceManagementPage } from '#/features/service-management'

export const Route = createFileRoute('/owner/services')({
  component: ServiceManagementPage,
})
