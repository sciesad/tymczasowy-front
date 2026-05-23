import type { ReservationError } from '#/entities/reservation'

export function isReservationError(error: unknown): error is ReservationError {
  return Boolean(error && typeof error === 'object' && 'message' in error)
}

export function getBookingMessage(error: unknown, fallback: string) {
  return isReservationError(error) ? error.message : fallback
}

export function getBookingErrorCode(error: unknown): string | undefined {
  return isReservationError(error) ? error.code : undefined
}
