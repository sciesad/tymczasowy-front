import { z } from 'zod'

export const userTypeSchema = z.enum(['normal', 'owner'])

export const workingDaySchema = z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])

const baseUserSchema = z.object({
  id: z.string(),
  type: userTypeSchema,
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  description: z.string().optional(),
  photo_url: z.string().optional(),
})

export const normalUserSchema = baseUserSchema.extend({
  type: z.literal('normal'),
})

export const ownerUserSchema = baseUserSchema.extend({
  type: z.literal('owner'),
  company_name: z.string(),
  city: z.string(),
  address: z.string(),
  working_hours_range: z.string(),
  working_days: z.array(workingDaySchema).min(1),
})

export const publicUserSchema = z.discriminatedUnion('type', [normalUserSchema, ownerUserSchema])

export const loginSchema = z.object({
  email: z.email('Podaj poprawny adres e-mail.'),
  password: z.string().min(1, 'Wpisz hasło.'),
})

const registerBaseSchema = z.object({
  first_name: z.string().min(2, 'Wpisz imie, minimum 2 znaki.'),
  last_name: z.string().min(2, 'Wpisz nazwisko, minimum 2 znaki.'),
  email: z.email('Podaj poprawny adres e-mail.'),
  password: z.string().min(8, 'Hasło musi mieć minimum 8 znaków.'),
})

export const registerNormalSchema = registerBaseSchema.extend({
  type: z.literal('normal'),
})

export const registerOwnerSchema = registerBaseSchema.extend({
  type: z.literal('owner'),
  company_name: z.string().min(2, 'Wpisz nazwe firmy.'),
  city: z.string().min(2, 'Wpisz miasto.'),
  address: z.string().min(5, 'Wpisz adres firmy.'),
  working_hours_range: z.string().min(5, 'Wpisz godziny pracy, np. 09:00-17:00.'),
  working_days: z.array(workingDaySchema).min(1, 'Wybierz przynajmniej jeden dzien pracy.'),
})

export const registerSchema = z.discriminatedUnion('type', [registerNormalSchema, registerOwnerSchema])

export const authSuccessSchema = z.object({
  sessionId: z.string(),
  user: publicUserSchema,
})

export const authErrorSchema = z.object({
  message: z.string(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
})
