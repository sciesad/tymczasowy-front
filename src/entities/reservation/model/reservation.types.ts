import type { z } from 'zod'

import type {
  reservationCreatePayloadSchema,
  reservationErrorSchema,
  reservationListItemSchema,
  reservationSchema,
  reservationStatusSchema,
  reservationUpdatePayloadSchema,
} from './reservation.schemas'

export type Reservation = z.infer<typeof reservationSchema>
export type ReservationCreatePayload = z.infer<typeof reservationCreatePayloadSchema>
export type ReservationError = z.infer<typeof reservationErrorSchema>
export type ReservationListItem = z.infer<typeof reservationListItemSchema>
export type ReservationStatus = z.infer<typeof reservationStatusSchema>
export type ReservationUpdatePayload = z.infer<typeof reservationUpdatePayloadSchema>
