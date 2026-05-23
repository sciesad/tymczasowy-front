import type { z } from 'zod'

import type {
  authErrorSchema,
  authSuccessSchema,
  loginSchema,
  publicUserSchema,
  registerSchema,
  userTypeSchema,
  workingDaySchema,
} from './auth.schemas'

export type AuthError = z.infer<typeof authErrorSchema>
export type AuthSuccess = z.infer<typeof authSuccessSchema>
export type LoginPayload = z.infer<typeof loginSchema>
export type PublicUser = z.infer<typeof publicUserSchema>
export type RegisterPayload = z.infer<typeof registerSchema>
export type UserType = z.infer<typeof userTypeSchema>
export type WorkingDay = z.infer<typeof workingDaySchema>

export type AuthFieldErrors = Partial<
  Record<
    | 'address'
    | 'city'
    | 'company_name'
    | 'email'
    | 'first_name'
    | 'last_name'
    | 'password'
    | 'working_days'
    | 'working_hours_range',
    string
  >
>
