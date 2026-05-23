import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { BookingPage } from '#/features/booking'

const bookingSearchSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/u)
    .optional()
    .catch(undefined),
  start_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/u)
    .optional()
    .catch(undefined),
})

export const Route = createFileRoute('/book/$serviceId')({
  validateSearch: (search) => bookingSearchSchema.parse(search),
  component: BookingRoute,
})

function BookingRoute() {
  const { serviceId } = Route.useParams()
  const { date, start_time } = Route.useSearch()

  return <BookingPage initialDate={date} initialStartTime={start_time} serviceId={serviceId} />
}
