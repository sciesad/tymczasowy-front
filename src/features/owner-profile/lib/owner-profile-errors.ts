import type { OwnerProfileError, OwnerProfileFieldErrors } from '../model/owner-profile.types'

export function isOwnerProfileError(error: unknown): error is OwnerProfileError {
  return Boolean(error && typeof error === 'object' && 'message' in error)
}

export function getOwnerProfileMessage(error: unknown, fallback: string) {
  return isOwnerProfileError(error) ? error.message : fallback
}

export function getOwnerProfileFieldErrors(error: unknown): OwnerProfileFieldErrors {
  if (!isOwnerProfileError(error)) {
    return {}
  }

  return error.fieldErrors ?? {}
}
