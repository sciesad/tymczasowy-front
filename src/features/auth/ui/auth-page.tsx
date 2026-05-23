import { Link, useNavigate } from '@tanstack/react-router'
import { useFormik } from 'formik'
import { Check, CalendarDays, UserRound, Building2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import type { ZodType } from 'zod'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { FormMessage } from '#/components/feedback'
import { ChoiceChip, FilterChip } from '#/components/filter'
import { TextField } from '#/components/field'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import { NavLink } from '#/components/navigation'

import { getAuthFieldErrors, getAuthMessage } from '../lib/auth-errors'
import { workingDayOptions } from '../model/auth.constants'
import { loginSchema, registerSchema } from '../model/auth.schemas'
import type { AuthFieldErrors, UserType, WorkingDay } from '../model/auth.types'
import { useAuth } from '../model/auth-context'

type AuthPageMode = 'login' | 'register'

function validateWithSchema(schema: ZodType) {
  return (values: unknown) => {
    const result = schema.safeParse(values)

    if (result.success) {
      return {}
    }

    return Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message]))
  }
}

const initialRegisterValues = {
  address: '',
  city: '',
  company_name: '',
  email: '',
  first_name: '',
  last_name: '',
  password: '',
  type: 'normal' as UserType,
  working_days: [] as WorkingDay[],
  working_hours_range: '',
}

type AuthPageProps = {
  mode: AuthPageMode
  redirectTo?: string
}

export function AuthPage({ mode, redirectTo }: AuthPageProps) {
  const { status, user } = useAuth()
  const signedIn = status === 'authenticated' && user

  return (
    <PageShell header={<AuthHeader />} layout="stack">
      <section className="grid flex-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="mx-auto w-full max-w-md">
          {signedIn ? (
            <AlreadySignedInPanel redirectTo={redirectTo} user={user} />
          ) : mode === 'login' ? (
            <LoginForm redirectTo={redirectTo} />
          ) : (
            <RegisterForm redirectTo={redirectTo} />
          )}
        </div>
        <AuthContextPanel status={status} user={user} />
      </section>
    </PageShell>
  )
}

function AlreadySignedInPanel({
  redirectTo,
  user,
}: {
  redirectTo?: string
  user: NonNullable<ReturnType<typeof useAuth>['user']>
}) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    await navigate({ to: '/login' })
  }

  async function handleContinue() {
    if (redirectTo) {
      await navigate({ href: redirectTo })
      return
    }
    await navigate({ to: '/' })
  }

  return (
    <Panel>
      <Badge tone="primary">Sesja aktywna</Badge>
      <h1 className="mt-4 text-2xl font-extrabold tracking-normal">Jesteś zalogowany</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {user.first_name} {user.last_name}, konto: {user.type === 'owner' ? 'właściciel' : 'klient'}.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button onClick={handleContinue}>
          {redirectTo ? 'Wróć do rezerwacji' : 'Przejdz do aplikacji'}
        </Button>
        <Button variant="secondary" onClick={handleLogout}>
          Wyloguj
        </Button>
      </div>
    </Panel>
  )
}

function AuthHeader() {
  return (
    <AppHeader
      navigation={<NavLink to="/">Wróć do wyszukiwarki</NavLink>}
      title="Dostęp do konta"
    />
  )
}

function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({})

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validate: validateWithSchema(loginSchema),
    validateOnChange: false,
    onSubmit: async (values) => {
      setFormError('')
      setFieldErrors({})

      try {
        await login(values)
        if (redirectTo) {
          await navigate({ href: redirectTo })
        } else {
          await navigate({ to: '/' })
        }
      } catch (error) {
        setFormError(getAuthMessage(error, 'Nie udało się zalogować. Spróbuj ponownie.'))
        setFieldErrors(getAuthFieldErrors(error))
      }
    },
  })

  return (
    <Panel>
      <form method="post" onSubmit={formik.handleSubmit}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge tone="primary">Logowanie</Badge>
          <h1 className="mt-4 text-2xl font-extrabold tracking-normal">Zaloguj się</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Użyj konta testowego, aby przejść do rezerwacji albo panelu firmy.
          </p>
        </div>
        <CalendarDays aria-hidden="true" className="mt-1 size-9 text-primary" />
      </div>

      {formError ? (
        <div className="mt-5">
          <FormMessage tone="danger">{formError}</FormMessage>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4">
        <TextField
          autoComplete="email"
          error={fieldErrors.email ?? formik.errors.email}
          id="login-email"
          label="Adres e-mail"
          name="email"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          placeholder="anna@example.com"
          type="email"
          value={formik.values.email}
        />
        <TextField
          autoComplete="current-password"
          error={fieldErrors.password ?? formik.errors.password}
          id="login-password"
          label="Hasło"
          name="password"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          placeholder="Minimum 8 znaków"
          type="password"
          value={formik.values.password}
        />
      </div>

      <div className="mt-6 grid">
        <Button isLoading={formik.isSubmitting} size="lg" type="submit">
          Zaloguj
        </Button>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        Nie masz konta?{' '}
        <Link className="font-semibold text-primary hover:text-primary/80" to="/register">
          Utwórz konto
        </Link>
      </p>
      </form>
    </Panel>
  )
}

function RegisterForm({ redirectTo }: { redirectTo?: string }) {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({})

  const formik = useFormik({
    initialValues: initialRegisterValues,
    validate: validateWithSchema(registerSchema),
    validateOnChange: false,
    onSubmit: async (values) => {
      setFormError('')
      setFieldErrors({})

      try {
        await register(values)
        if (redirectTo) {
          await navigate({ href: redirectTo })
        } else {
          await navigate({ to: '/' })
        }
      } catch (error) {
        setFormError(getAuthMessage(error, 'Nie udało się utworzyć konta. Spróbuj ponownie.'))
        setFieldErrors(getAuthFieldErrors(error))
      }
    },
  })

  const isOwner = formik.values.type === 'owner'

  function setRole(type: UserType) {
    void formik.setFieldValue('type', type)
    setFieldErrors({})
  }

  function toggleWorkingDay(value: WorkingDay) {
    const currentDays = formik.values.working_days
    const nextDays = currentDays.includes(value)
      ? currentDays.filter((day) => day !== value)
      : [...currentDays, value]

    void formik.setFieldValue('working_days', nextDays)
  }

  return (
    <Panel>
      <form method="post" onSubmit={formik.handleSubmit}>
      <div>
        <Badge tone="primary">Rejestracja</Badge>
        <h1 className="mt-4 text-2xl font-extrabold tracking-normal">Utwórz konto</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Najpierw wybierz typ konta. Pola firmy pojawią się tylko dla właściciela.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Typ konta">
        <ChoiceChip
          checked={formik.values.type === 'normal'}
          icon={<UserRound aria-hidden="true" className="size-4" />}
          label="Klient"
          onClick={() => setRole('normal')}
        />
        <ChoiceChip
          checked={isOwner}
          icon={<Building2 aria-hidden="true" className="size-4" />}
          label="Właściciel"
          onClick={() => setRole('owner')}
        />
      </div>

      {formError ? (
        <div className="mt-5">
          <FormMessage tone="danger">{formError}</FormMessage>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <TextField
          autoComplete="given-name"
          error={fieldErrors.first_name ?? formik.errors.first_name}
          id="register-first-name"
          label="Imię"
          name="first_name"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          value={formik.values.first_name}
        />
        <TextField
          autoComplete="family-name"
          error={fieldErrors.last_name ?? formik.errors.last_name}
          id="register-last-name"
          label="Nazwisko"
          name="last_name"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          value={formik.values.last_name}
        />
        <div className="sm:col-span-2">
          <TextField
            autoComplete="email"
            error={fieldErrors.email ?? formik.errors.email}
            id="register-email"
            label="Adres e-mail"
            name="email"
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            placeholder="nowe.konto@example.com"
            type="email"
            value={formik.values.email}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            autoComplete="new-password"
            error={fieldErrors.password ?? formik.errors.password}
            helperText="Minimum 8 znaków. To mockowane logowanie do projektu szkolnego."
            id="register-password"
            label="Hasło"
            name="password"
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="password"
            value={formik.values.password}
          />
        </div>
      </div>

      {isOwner ? (
        <div className="mt-6 rounded-md border border-border bg-secondary/45 p-4">
          <div className="flex items-center gap-2">
            <Building2 aria-hidden="true" className="size-4 text-primary" />
            <h2 className="text-sm font-bold">Dane firmy</h2>
          </div>
          <div className="mt-4 grid gap-4">
            <TextField
              error={fieldErrors.company_name ?? formik.errors.company_name}
              id="register-company"
              label="Nazwa firmy"
              name="company_name"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.company_name}
            />
            <TextField
              error={fieldErrors.city ?? formik.errors.city}
              id="register-city"
              label="Miasto"
              name="city"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.city}
            />
            <TextField
              error={fieldErrors.address ?? formik.errors.address}
              id="register-address"
              label="Adres"
              name="address"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.address}
            />
            <TextField
              error={fieldErrors.working_hours_range ?? formik.errors.working_hours_range}
              helperText="Przykładowy format: 09:00-17:00."
              id="register-hours"
              label="Godziny pracy"
              name="working_hours_range"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.working_hours_range}
            />
            <fieldset className="grid gap-2">
              <legend className="text-sm font-semibold text-foreground">Dni pracy</legend>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {workingDayOptions.map((option) => (
                  <FilterChip
                    active={formik.values.working_days.includes(option.value)}
                    key={option.value}
                    label={option.label}
                    onClick={() => toggleWorkingDay(option.value)}
                  />
                ))}
              </div>
              {fieldErrors.working_days || formik.errors.working_days ? (
                <p className="text-sm font-medium leading-5 text-destructive">
                  {fieldErrors.working_days ?? String(formik.errors.working_days)}
                </p>
              ) : null}
            </fieldset>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid">
        <Button isLoading={formik.isSubmitting} size="lg" type="submit">
          Utwórz konto
        </Button>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        Masz już konto?{' '}
        <Link className="font-semibold text-primary hover:text-primary/80" to="/login">
          Zaloguj się
        </Link>
      </p>
      </form>
    </Panel>
  )
}

function AuthContextPanel({ status, user }: Pick<ReturnType<typeof useAuth>, 'status' | 'user'>) {
  const signedIn = status === 'authenticated' && user

  return (
    <Panel element="aside">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Po zalogowaniu</h2>
        <Badge tone={signedIn ? 'primary' : 'neutral'}>{signedIn ? 'Sesja aktywna' : 'Brak sesji'}</Badge>
      </div>
      <div className="mt-5 grid gap-3">
        <ContextRow checked label="Publiczne wyszukiwanie usług" />
        <ContextRow checked={Boolean(signedIn)} label="Moje rezerwacje" />
        <ContextRow checked={user?.type === 'owner'} label="Panel firmy i usługi" />
      </div>
      <div className="mt-5 rounded-md bg-secondary p-4 text-sm leading-6 text-muted-foreground">
        {signedIn
          ? `${user.first_name} ${user.last_name}, konto: ${user.type === 'owner' ? 'właściciel' : 'klient'}.`
          : 'Konta testowe: anna@example.com oraz marek@example.com, hasło password123.'}
      </div>
    </Panel>
  )
}

function ContextRow({ checked, label }: { checked: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border px-3 py-2">
      <span
        className={[
          'inline-flex size-6 items-center justify-center rounded-md border',
          checked ? 'border-primary bg-accent text-primary' : 'border-border bg-muted text-muted-foreground',
        ].join(' ')}
      >
        <Check aria-hidden="true" className="size-3.5" />
      </span>
      <span className="text-sm font-semibold">{label}</span>
    </div>
  )
}
