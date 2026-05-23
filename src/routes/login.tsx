import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AuthPage } from '#/features/auth'

const loginSearchSchema = z.object({
  redirect: z
    .string()
    .refine((value) => value.startsWith('/') && !value.startsWith('//'), {
      message: 'Niepoprawny adres przekierowania.',
    })
    .optional()
    .catch(undefined),
})

export const Route = createFileRoute('/login')({
  validateSearch: (search) => loginSearchSchema.parse(search),
  component: LoginRoute,
})

function LoginRoute() {
  const { redirect } = Route.useSearch()
  return <AuthPage mode="login" redirectTo={redirect} />
}

