import type { ReservationError } from '#/entities/reservation'

export function isReservationManagementError(error: unknown): error is ReservationError {
  return Boolean(error && typeof error === 'object' && 'message' in error)
}

export function getReservationManagementMessage(error: unknown, fallback: string) {
  return isReservationManagementError(error) ? error.message : fallback
}
