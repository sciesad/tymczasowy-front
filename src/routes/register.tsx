import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AuthPage } from '#/features/auth'

const registerSearchSchema = z.object({
  redirect: z
    .string()
    .refine((value) => value.startsWith('/') && !value.startsWith('//'), {
      message: 'Niepoprawny adres przekierowania.',
    })
    .optional()
    .catch(undefined),
})

export const Route = createFileRoute('/register')({
  validateSearch: (search) => registerSearchSchema.parse(search),
  component: RegisterRoute,
})

function RegisterRoute() {
  const { redirect } = Route.useSearch()
  return <AuthPage mode="register" redirectTo={redirect} />
}

