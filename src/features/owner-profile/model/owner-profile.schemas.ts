import { z } from 'zod'

import { opinionSummarySchema } from '#/entities/opinion'
import { workingDaySchema } from '#/features/auth/model/auth.schemas'
import { parseWorkingHoursRange } from '#/features/booking/lib/availability'
import { publicServiceSummarySchema } from '#/features/provider-search/model/provider-search.schemas'

export const ownerProfilePublicOwnerSchema = z.object({
  address: z.string(),
  city: z.string(),
  company_name: z.string(),
  description: z.string().optional(),
  first_name: z.string(),
  id: z.string(),
  last_name: z.string(),
  photo_url: z.string().optional(),
  working_days: z.array(workingDaySchema),
  working_hours_range: z.string(),
})

export const ownerProfileResponseSchema = z.object({
  opinion_summary: opinionSummarySchema,
  owner: ownerProfilePublicOwnerSchema,
  services: z.array(publicServiceSummarySchema),
})

export const ownerProfileUpdateSchema = z
  .object({
    address: z.string().min(5, 'Wpisz adres firmy.'),
    city: z.string().min(2, 'Wpisz miasto.'),
    company_name: z.string().min(2, 'Wpisz nazwę firmy.'),
    description: z.string(),
    first_name: z.string().min(2, 'Wpisz imię, minimum 2 znaki.'),
    last_name: z.string().min(2, 'Wpisz nazwisko, minimum 2 znaki.'),
    photo_url: z.string().optional(),
    working_days: z
      .array(workingDaySchema)
      .min(1, 'Wybierz przynajmniej jeden dzień pracy.'),
    working_hours_range: z
      .string()
      .min(5, 'Wpisz godziny pracy, np. 09:00-17:00.'),
  })
  .superRefine((values, context) => {
    if (!parseWorkingHoursRange(values.working_hours_range)) {
      context.addIssue({
        code: 'custom',
        message: 'Podaj poprawny zakres godzin, np. 09:00-17:00.',
        path: ['working_hours_range'],
      })
    }
  })
