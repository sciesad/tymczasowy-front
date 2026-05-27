import { Link } from '@tanstack/react-router'
import { useFormik } from 'formik'
import { Building2, Check, ShieldAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import type { ZodType } from 'zod'

import { useAuth } from '#/features/auth'
import { workingDayOptions } from '#/features/auth/model/auth.constants'
import type { WorkingDay } from '#/features/auth/model/auth.types'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { FormMessage, SkeletonPanel } from '#/components/feedback'
import { FilterChip } from '#/components/filter'
import { TextAreaField, TextField } from '#/components/field'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import {
  HeaderNavigation,
  ownerServicesNavItem,
  searchNavItem,
} from '#/components/navigation'

import { updateOwnerProfile } from '../api/owner-profile.api'
import { getOwnerProfileFieldErrors, getOwnerProfileMessage } from '../lib/owner-profile-errors'
import { ownerProfileUpdateSchema } from '../model/owner-profile.schemas'
import type { OwnerProfileUpdatePayload } from '../model/owner-profile.types'

function validateWithSchema(schema: ZodType) {
  return (values: unknown) => {
    const result = schema.safeParse(values)

    if (result.success) {
      return {}
    }

    return Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message]))
  }
}

function ownerToFormValues(user: Extract<ReturnType<typeof useAuth>['user'], { type: 'owner' }>): OwnerProfileUpdatePayload {
  return {
    address: user.address,
    city: user.city,
    company_name: user.company_name,
    description: user.description ?? '',
    first_name: user.first_name,
    last_name: user.last_name,
    photo_url: user.photo_url,
    working_days: user.working_days,
    working_hours_range: user.working_hours_range,
  }
}

export function OwnerProfileEditPage() {
  const { refreshUser, status, user } = useAuth()

  if (status === 'checking') {
    return (
      <PageShell header={<EditHeader />}>
        <SkeletonPanel />
      </PageShell>
    )
  }

  if (!user) {
    return (
      <PageShell header={<EditHeader />}>
        <AccessPanel
          action={
            <Link
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              to="/login"
            >
              Zaloguj się
            </Link>
          }
          description="Edycja profilu firmy wymaga konta właściciela. Użyj konta testowego marek@example.com, hasło password123."
          title="Zaloguj się, aby edytować profil"
        />
      </PageShell>
    )
  }

  if (user.type !== 'owner') {
    return (
      <PageShell header={<EditHeader />}>
        <AccessPanel
          action={
            <Link
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              to="/"
            >
              Wróć do wyszukiwarki
            </Link>
          }
          description="Konto klienta może przeglądać profile salonów, ale nie edytuje danych firmy."
          title="Edycja profilu jest tylko dla właściciela"
        />
      </PageShell>
    )
  }

  return <OwnerProfileEditor onRefreshUser={refreshUser} ownerId={user.id} initialValues={ownerToFormValues(user)} />
}

function OwnerProfileEditor({
  initialValues,
  onRefreshUser,
  ownerId,
}: {
  initialValues: OwnerProfileUpdatePayload
  onRefreshUser: () => Promise<void>
  ownerId: string
}) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const formik = useFormik<OwnerProfileUpdatePayload>({
    enableReinitialize: true,
    initialValues,
    validate: validateWithSchema(ownerProfileUpdateSchema),
    onSubmit: async (values, helpers) => {
      setFormError('')
      setFieldErrors({})
      setSuccessMessage('')

      try {
        await updateOwnerProfile(ownerId, values)
        await onRefreshUser()
        setSuccessMessage('Profil firmy został zapisany.')
        helpers.setSubmitting(false)
      } catch (error) {
        setFormError(getOwnerProfileMessage(error, 'Nie udało się zapisać profilu. Spróbuj ponownie.'))
        setFieldErrors(getOwnerProfileFieldErrors(error))
        helpers.setSubmitting(false)
      }
    },
  })

  useEffect(() => {
    if (!successMessage) {
      return
    }

    const timeout = window.setTimeout(() => setSuccessMessage(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [successMessage])

  function toggleWorkingDay(value: WorkingDay) {
    const currentDays = formik.values.working_days
    const nextDays = currentDays.includes(value)
      ? currentDays.filter((day) => day !== value)
      : [...currentDays, value]

    void formik.setFieldValue('working_days', nextDays)
  }

  return (
    <PageShell header={<EditHeader />}>
      <div className="mx-auto grid max-w-2xl gap-5">
        <Panel>
          <Badge tone="primary">Panel właściciela</Badge>
          <h1 className="mt-3 text-2xl font-extrabold tracking-normal">Profil firmy</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Zaktualizuj dane widoczne na publicznym profilu i w wyszukiwarce salonów.
          </p>
          <p className="mt-3">
            <Link className="text-sm font-semibold text-primary hover:text-primary/80" params={{ ownerId }} to="/owners/$ownerId">
              Zobacz profil publiczny
            </Link>
          </p>
        </Panel>

        {successMessage ? <FormMessage tone="success">{successMessage}</FormMessage> : null}
        {formError ? <FormMessage tone="danger">{formError}</FormMessage> : null}

        <Panel>
          <form className="grid gap-5" method="post" onSubmit={formik.handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                autoComplete="given-name"
                error={fieldErrors.first_name || formik.errors.first_name}
                id="profile-first-name"
                label="Imię"
                name="first_name"
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                value={formik.values.first_name}
              />
              <TextField
                autoComplete="family-name"
                error={fieldErrors.last_name || formik.errors.last_name}
                id="profile-last-name"
                label="Nazwisko"
                name="last_name"
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                value={formik.values.last_name}
              />
            </div>

            <div className="rounded-md border border-border bg-secondary/45 p-4">
              <div className="flex items-center gap-2">
                <Building2 aria-hidden="true" className="size-4 text-primary" />
                <h2 className="text-sm font-bold">Dane firmy</h2>
              </div>
              <div className="mt-4 grid gap-4">
                <TextField
                  error={fieldErrors.company_name || formik.errors.company_name}
                  id="profile-company"
                  label="Nazwa firmy"
                  name="company_name"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  value={formik.values.company_name}
                />
                <TextAreaField
                  error={fieldErrors.description || formik.errors.description}
                  id="profile-description"
                  label="Opis"
                  name="description"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  placeholder="Krótki opis salonu widoczny na profilu publicznym."
                  value={formik.values.description}
                />
                <TextField
                  error={fieldErrors.photo_url || formik.errors.photo_url}
                  helperText="Opcjonalny adres URL zdjęcia. W projekcie szkolnym nie ma uploadu plików."
                  id="profile-photo"
                  label="Adres zdjęcia"
                  name="photo_url"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  placeholder="https://..."
                  value={formik.values.photo_url || ''}
                />
                <TextField
                  error={fieldErrors.city || formik.errors.city}
                  id="profile-city"
                  label="Miasto"
                  name="city"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  value={formik.values.city}
                />
                <TextField
                  error={fieldErrors.address || formik.errors.address}
                  id="profile-address"
                  label="Adres"
                  name="address"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  value={formik.values.address}
                />
                <TextField
                  error={fieldErrors.working_hours_range || formik.errors.working_hours_range}
                  helperText="Format: 09:00-17:00"
                  id="profile-hours"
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
                      {fieldErrors.working_days || String(formik.errors.working_days)}
                    </p>
                  ) : null}
                </fieldset>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button isLoading={formik.isSubmitting} size="lg" type="submit">
                <Check aria-hidden="true" className="size-4" />
                Zapisz profil
              </Button>
              <Button
                disabled={formik.isSubmitting}
                size="lg"
                type="button"
                variant="secondary"
                onClick={() => void formik.resetForm()}
              >
                Cofnij zmiany
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </PageShell>
  )
}

function EditHeader() {
  return (
    <AppHeader
      navigation={
        <HeaderNavigation
          menuItems={[ownerServicesNavItem]}
          menuLabel="Panel właściciela"
          primaryItems={[searchNavItem]}
        />
      }
      title="Profil firmy"
    />
  )
}

function AccessPanel({
  action,
  description,
  title,
}: {
  action: ReactNode
  description: string
  title: string
}) {
  return (
    <Panel padding="md">
      <ShieldAlert aria-hidden="true" className="size-9 text-primary" />
      <h1 className="mt-4 text-2xl font-extrabold tracking-normal">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
      <div className="mt-5">{action}</div>
    </Panel>
  )
}
