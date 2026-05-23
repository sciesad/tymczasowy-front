import type { z } from 'zod'

import type {
  ownerProfilePublicOwnerSchema,
  ownerProfileResponseSchema,
  ownerProfileUpdateSchema,
} from './owner-profile.schemas'

export type OwnerProfilePublicOwner = z.infer<typeof ownerProfilePublicOwnerSchema>
export type OwnerProfileResponse = z.infer<typeof ownerProfileResponseSchema>
export type OwnerProfileUpdatePayload = z.infer<typeof ownerProfileUpdateSchema>

export type OwnerProfileError = {
  fieldErrors?: Record<string, string>
  message: string
}

export type OwnerProfileFieldErrors = Record<string, string>
