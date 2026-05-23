import { createFileRoute } from '@tanstack/react-router'

import { OwnerReservationsPage } from '#/features/reservation-management'

export const Route = createFileRoute('/owner/reservations')({
  component: OwnerReservationsPage,
})
