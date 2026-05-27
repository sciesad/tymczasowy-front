import type { OpinionError, OpinionFieldErrors } from '../model/opinion.types'

export function isOpinionError(error: unknown): error is OpinionError {
  return Boolean(error && typeof error === 'object' && 'message' in error)
}

export function getOpinionMessage(error: unknown, fallback: string) {
  if (isOpinionError(error)) {
    return error.message
  }

  return fallback
}

export function getOpinionFieldErrors(error: unknown): OpinionFieldErrors {
  if (isOpinionError(error)) {
    return error.fieldErrors ?? {}
  }

  return {}
}
