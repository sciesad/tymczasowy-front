import type { ServiceError, ServiceFieldErrors } from '../model/service-management.types'

export function isServiceError(error: unknown): error is ServiceError {
  return Boolean(error && typeof error === 'object' && 'message' in error)
}

export function getServiceMessage(error: unknown, fallback: string) {
  return isServiceError(error) ? error.message : fallback
}

export function getServiceFieldErrors(error: unknown): ServiceFieldErrors {
  if (!isServiceError(error)) {
    return {}
  }

  return error.fieldErrors ?? {}
}
