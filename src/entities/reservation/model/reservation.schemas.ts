import { z } from 'zod'

export const reservationStatusSchema = z.enum(['to-accept', 'accepted', 'done'])

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/u, 'Data powinna mieć format YYYY-MM-DD.')

const timeSchema = z
  .string()
  .regex(/^\d{2}:\d{2}$/u, 'Godzina powinna mieć format HH:MM.')

export const reservationSchema = z.object({
  id: z.string(),
  service_id: z.string(),
  owner_id: z.string(),
  user_id: z.string(),
  date: dateSchema,
  start_time: timeSchema,
  end_time: timeSchema,
  status: reservationStatusSchema,
  created_at: z.string(),
})

export const reservationCreatePayloadSchema = z.object({
  service_id: z.string().min(1, 'Brak identyfikatora usługi.'),
  date: dateSchema,
  start_time: timeSchema,
})

export const reservationUpdatePayloadSchema = z.object({
  status: reservationStatusSchema.optional(),
})

export const reservationListCustomerSchema = z.object({
  email: z.string(),
  first_name: z.string(),
  id: z.string(),
  last_name: z.string(),
})

export const reservationListOwnerSchema = z.object({
  city: z.string(),
  company_name: z.string(),
  first_name: z.string(),
  id: z.string(),
  last_name: z.string(),
})

export const reservationListServiceSchema = z.object({
  category: z.string(),
  id: z.string(),
  price: z.number(),
  time_span: z.number(),
  title: z.string(),
})

export const reservationListItemSchema = z.object({
  customer: reservationListCustomerSchema.nullable(),
  owner: reservationListOwnerSchema.nullable(),
  reservation: reservationSchema,
  service: reservationListServiceSchema.nullable(),
})

export const reservationsListSuccessSchema = z.object({
  items: z.array(reservationListItemSchema),
})

export const reservationSuccessSchema = z.object({
  reservation: reservationSchema,
})

export const reservationItemSuccessSchema = z.object({
  item: reservationListItemSchema,
})

export const reservationErrorSchema = z.object({
  message: z.string(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
  code: z.string().optional(),
})
