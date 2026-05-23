import { z } from 'zod'

export const serviceCategorySchema = z.enum(['Fryzjer', 'Barber', 'Kosmetyka', 'Paznokcie', 'Masaż', 'Brwi i rzęsy'])

export const serviceTimeSpanSchema = z
  .number({ error: 'Wybierz czas trwania usługi.' })
  .int('Czas trwania musi być wielokrotnością 30 minut.')
  .min(1, 'Wybierz czas trwania usługi.')
  .max(8, 'Czas trwania może wynosić maksymalnie 240 minut.')

export const servicePriceSchema = z
  .number({ error: 'Podaj cenę usługi.' })
  .int('Cena powinna być pełną kwotą w złotych.')
  .min(0, 'Cena nie może być ujemna.')
  .max(9999, 'Cena jest za wysoka dla wersji MVP.')

export const servicePayloadSchema = z.object({
  category: serviceCategorySchema,
  description: z.string().trim().min(12, 'Opis powinien mieć co najmniej 12 znaków.').max(420, 'Opis jest za długi.'),
  price: servicePriceSchema,
  time_span: serviceTimeSpanSchema,
  title: z.string().trim().min(3, 'Podaj nazwę usługi.').max(80, 'Nazwa usługi jest za długa.'),
})

export const serviceSchema = servicePayloadSchema.extend({
  future_reservations_count: z.number().int().min(0),
  id: z.string(),
  user_id: z.string(),
})

export const serviceSuccessSchema = z.object({
  service: serviceSchema,
})

export const servicesSuccessSchema = z.object({
  services: z.array(serviceSchema),
})

export const serviceErrorSchema = z.object({
  fieldErrors: z.record(z.string(), z.string()).optional(),
  message: z.string(),
})
