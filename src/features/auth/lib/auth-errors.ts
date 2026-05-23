import type { AuthError, AuthFieldErrors } from '../model/auth.types'

export function getAuthMessage(error: unknown, fallback: string) {
  if (isAuthError(error)) {
    return error.message
  }

  return fallback
}

export function getAuthFieldErrors(error: unknown): AuthFieldErrors {
  if (isAuthError(error)) {
    return error.fieldErrors ?? {}
  }

  return {}
}

function isAuthError(error: unknown): error is AuthError {
  return Boolean(error && typeof error === 'object' && 'message' in error)
}
