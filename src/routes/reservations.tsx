import { createFileRoute } from '@tanstack/react-router'

import { CustomerReservationsPage } from '#/features/reservation-management'

export const Route = createFileRoute('/reservations')({
  component: CustomerReservationsPage,
})
