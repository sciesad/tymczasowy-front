import { Link } from '@tanstack/react-router'
import { useFormik } from 'formik'
import {
  AlertTriangle,
  Check,
  Clock3,
  Edit3,
  Plus,
  Scissors,
  ShieldAlert,
  Trash2,
  WalletCards,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import type { ZodType } from 'zod'

import { useAuth } from '#/features/auth'
import { cn } from '#/lib/utils'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { EmptyState, ErrorState, FormMessage, SkeletonPanel } from '#/components/feedback'
import { SelectField, TextAreaField, TextField } from '#/components/field'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import { NavLink } from '#/components/navigation'

import * as serviceApi from '../api/service-management.api'
import { getServiceFieldErrors, getServiceMessage } from '../lib/service-management-errors'
import { formatDuration, formatPrice, reservationCountLabel } from '../lib/service-management-format'
import { serviceCategoryOptions, serviceDurationOptions } from '../model/service-management.constants'
import { servicePayloadSchema } from '../model/service-management.schemas'
import type { ServiceFieldErrors, ServiceItem, ServicePayload } from '../model/service-management.types'

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'
type ServiceFormValues = ServicePayload

const blankServiceValues: ServiceFormValues = {
  category: 'Fryzjer',
  description: '',
  price: 120,
  time_span: 2,
  title: '',
}

function validateWithSchema(schema: ZodType) {
  return (values: unknown) => {
    const result = schema.safeParse(values)

    if (result.success) {
      return {}
    }

    return Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message]))
  }
}

export function ServiceManagementPage() {
  const { status, user } = useAuth()

  if (status === 'checking') {
    return <ServiceShell aside={<SkeletonPanel />} main={<SkeletonPanel />} />
  }

  if (!user) {
    return (
      <ServiceShell
        aside={<AccessNote tone="neutral" title="Wymagane logowanie" />}
        main={
          <AccessPanel
            action={<AccessLink to="/login">Zaloguj jako właściciel</AccessLink>}
            description="Panel usług jest częścią konta właściciela. Zaloguj się kontem testowym marek@example.com, hasło password123."
            icon={<ShieldAlert aria-hidden="true" className="size-9 text-primary" />}
            title="Zaloguj się, aby zarządzać usługami"
          />
        }
      />
    )
  }

  if (user.type !== 'owner') {
    return (
      <ServiceShell
        aside={<AccessNote tone="danger" title="Brak uprawnień" />}
        main={
          <AccessPanel
            action={<AccessLink to="/">Wróć do aplikacji</AccessLink>}
            description="Konto klienta może przeglądać i rezerwować usługi, ale nie ma dostępu do kontrolek zarządzania firmą."
            icon={<ShieldAlert aria-hidden="true" className="size-9 text-destructive" />}
            title="Panel usług jest tylko dla właściciela"
          />
        }
      />
    )
  }

  return <OwnerServiceWorkspace ownerName={`${user.first_name} ${user.last_name}`} />
}

function OwnerServiceWorkspace({ ownerName }: { ownerName: string }) {
  const [deleteError, setDeleteError] = useState('')
  const [editingService, setEditingService] = useState<ServiceItem | null>(null)
  const [loadError, setLoadError] = useState('')
  const [services, setServices] = useState<ServiceItem[]>([])
  const [status, setStatus] = useState<LoadStatus>('idle')
  const [successMessage, setSuccessMessage] = useState('')

  async function loadServices() {
    setStatus('loading')
    setLoadError('')

    try {
      const nextServices = await serviceApi.getOwnerServices()
      setServices(nextServices)
      setStatus('ready')
    } catch (error) {
      setLoadError(getServiceMessage(error, 'Nie udało się pobrać usług. Spróbuj ponownie.'))
      setStatus('error')
    }
  }

  useEffect(() => {
    void loadServices()
  }, [])

  function handleSaved(service: ServiceItem, mode: 'created' | 'updated') {
    setServices((current) => {
      if (mode === 'created') {
        return [service, ...current]
      }

      return current.map((item) => (item.id === service.id ? service : item))
    })
    setEditingService(null)
    setSuccessMessage(mode === 'created' ? 'Usługa została dodana.' : 'Zmiany zostały zapisane.')
    setDeleteError('')
  }

  async function handleDelete(service: ServiceItem) {
    setDeleteError('')
    setSuccessMessage('')

    try {
      await serviceApi.deleteService(service.id)
      setServices((current) => current.filter((item) => item.id !== service.id))
      if (editingService?.id === service.id) {
        setEditingService(null)
      }
      setSuccessMessage('Usługa została usunięta.')
    } catch (error) {
      setDeleteError(getServiceMessage(error, 'Nie udało się usunąć usługi. Spróbuj ponownie.'))
    }
  }

  const aside = (
    <ServiceEditor
      editingService={editingService}
      onCancelEdit={() => setEditingService(null)}
      onSaved={handleSaved}
      serviceCount={services.length}
    />
  )

  return (
    <ServiceShell
      aside={aside}
      main={
        <section className="grid gap-5">
          <Panel>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge tone="primary">Panel właściciela</Badge>
              <h1 className="mt-3 text-2xl font-extrabold tracking-normal text-balance sm:text-3xl">Usługi firmy</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {ownerName}, zarządzaj ofertą widoczną w wyszukiwarce i na profilu firmy.
              </p>
            </div>
            <Button size="sm" onClick={() => setEditingService(null)}>
              <Plus aria-hidden="true" className="size-4" />
              Dodaj usługę
            </Button>
          </div>
          </Panel>

          {successMessage ? <FormMessage tone="success">{successMessage}</FormMessage> : null}
          {deleteError ? <FormMessage tone="danger">{deleteError}</FormMessage> : null}

          {status === 'loading' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <SkeletonPanel />
              <SkeletonPanel />
            </div>
          ) : status === 'error' ? (
            <ErrorState
              icon={<AlertTriangle aria-hidden="true" className="mt-1 size-5 shrink-0 text-destructive" />}
              message={loadError}
              title="Nie można pobrać usług"
              onRetry={() => void loadServices()}
            />
          ) : services.length === 0 ? (
            <EmptyState
              description="Dodaj pierwszą usługę, aby pokazać klientom, co mogą zarezerwować."
              icon={<Plus aria-hidden="true" className="size-6" />}
              title="Nie masz jeszcze usług"
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((service) => (
                <ServiceTile
                  isEditing={editingService?.id === service.id}
                  key={service.id}
                  onDelete={() => handleDelete(service)}
                  onEdit={() => {
                    setEditingService(service)
                    setSuccessMessage('')
                    setDeleteError('')
                  }}
                  service={service}
                />
              ))}
            </div>
          )}
        </section>
      }
    />
  )
}

function ServiceEditor({
  editingService,
  onCancelEdit,
  onSaved,
  serviceCount,
}: {
  editingService: ServiceItem | null
  onCancelEdit: () => void
  onSaved: (service: ServiceItem, mode: 'created' | 'updated') => void
  serviceCount: number
}) {
  const [fieldErrors, setFieldErrors] = useState<ServiceFieldErrors>({})
  const [formError, setFormError] = useState('')

  const initialValues = useMemo<ServiceFormValues>(() => {
    if (!editingService) {
      return blankServiceValues
    }

    return {
      category: editingService.category,
      description: editingService.description,
      price: editingService.price,
      time_span: editingService.time_span,
      title: editingService.title,
    }
  }, [editingService])

  const formik = useFormik<ServiceFormValues>({
    enableReinitialize: true,
    initialValues,
    validate: validateWithSchema(servicePayloadSchema),
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: async (values, helpers) => {
      setFieldErrors({})
      setFormError('')

      const parsed = servicePayloadSchema.safeParse(values)
      if (!parsed.success) {
        helpers.setErrors(
          Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])),
        )
        return
      }

      try {
        const service = editingService
          ? await serviceApi.updateService(editingService.id, parsed.data)
          : await serviceApi.createService(parsed.data)

        onSaved(service, editingService ? 'updated' : 'created')
        helpers.resetForm({ values: blankServiceValues })
      } catch (error) {
        setFormError(getServiceMessage(error, 'Nie udało się zapisać usługi. Spróbuj ponownie.'))
        setFieldErrors(getServiceFieldErrors(error))
      }
    },
  })

  function handleCancelEdit() {
    setFieldErrors({})
    setFormError('')
    formik.resetForm({ values: blankServiceValues })
    onCancelEdit()
  }

  return (
    <Panel element="aside">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge tone={editingService ? 'primary' : 'neutral'}>{editingService ? 'Edycja' : 'Nowa usługa'}</Badge>
          <h2 className="mt-3 text-xl font-extrabold tracking-normal">
            {editingService ? 'Edytuj usługę' : 'Dodaj usługę'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {serviceCount === 0
              ? 'Pierwsza usługa pokaże recenzentowi pełny przepływ CRUD.'
              : 'Cena jest zwykłym polem informacyjnym w projekcie szkolnym.'}
          </p>
        </div>
        <Scissors aria-hidden="true" className="mt-1 size-7 text-primary" />
      </div>

      {formError ? (
        <div className="mt-5">
          <FormMessage tone="danger">{formError}</FormMessage>
        </div>
      ) : null}

      <form className="mt-5 grid gap-4" onSubmit={formik.handleSubmit}>
        <TextField
          error={fieldErrors.title ?? formik.errors.title}
          id="service-title"
          label="Nazwa usługi"
          name="title"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          placeholder="Strzyżenie damskie"
          value={formik.values.title}
        />

        <SelectField
          error={fieldErrors.category ?? formik.errors.category}
          id="service-category"
          label="Kategoria"
          name="category"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          value={formik.values.category}
        >
          {serviceCategoryOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            error={fieldErrors.time_span ?? formik.errors.time_span}
            id="service-time-span"
            label="Czas"
            name="time_span"
            onBlur={formik.handleBlur}
            onChange={(event) => void formik.setFieldValue('time_span', Number(event.target.value))}
            value={String(formik.values.time_span)}
          >
            {serviceDurationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>

          <TextField
            error={fieldErrors.price ?? formik.errors.price}
            id="service-price"
            inputMode="numeric"
            label="Cena"
            min={0}
            name="price"
            onBlur={formik.handleBlur}
            onChange={(event) => {
              const nextValue = event.target.value === '' ? Number.NaN : Number(event.target.value)
              void formik.setFieldValue('price', nextValue)
            }}
            placeholder="120"
            type="number"
            value={Number.isNaN(formik.values.price) ? '' : formik.values.price}
          />
        </div>

        <TextAreaField
          error={fieldErrors.description ?? formik.errors.description}
          id="service-description"
          label="Opis"
          name="description"
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
          placeholder="Krótko opisz, co obejmuje usługa."
          rows={5}
          value={formik.values.description}
        />

        <div className="grid gap-2 sm:grid-cols-2">
          <Button isLoading={formik.isSubmitting} size="lg" onClick={() => void formik.submitForm()}>
            <Check aria-hidden="true" className="size-4" />
            {editingService ? 'Zapisz zmiany' : 'Dodaj usługę'}
          </Button>
          {editingService ? (
            <Button size="lg" variant="secondary" onClick={handleCancelEdit}>
              Przerwij edycję
            </Button>
          ) : null}
        </div>
      </form>
    </Panel>
  )
}

function ServiceTile({
  isEditing,
  onDelete,
  onEdit,
  service,
}: {
  isEditing: boolean
  onDelete: () => Promise<void>
  onEdit: () => void
  service: ServiceItem
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    try {
      await onDelete()
    } finally {
      setIsDeleting(false)
      setConfirmingDelete(false)
    }
  }

  return (
    <article
      className={cn(
        'grid gap-4 rounded-lg border bg-card p-4 shadow-sm transition-colors',
        isEditing ? 'border-primary bg-accent/35' : 'border-border',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{service.category}</Badge>
            {service.future_reservations_count > 0 ? (
              <Badge tone="neutral">{reservationCountLabel(service.future_reservations_count)}</Badge>
            ) : null}
          </div>
          <h3 className="mt-3 text-lg font-extrabold tracking-normal text-balance">{service.title}</h3>
        </div>
        <div className="grid size-10 place-items-center rounded-md bg-secondary text-primary">
          <Scissors aria-hidden="true" className="size-5" />
        </div>
      </div>

      <p className="text-sm leading-6 text-muted-foreground">{service.description}</p>

      <div className="flex flex-wrap gap-2 text-sm font-semibold text-secondary-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1.5">
          <Clock3 aria-hidden="true" className="size-4 text-primary" />
          {formatDuration(service.time_span)}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1.5">
          <WalletCards aria-hidden="true" className="size-4 text-primary" />
          {formatPrice(service.price)}
        </span>
      </div>

      {confirmingDelete ? (
        <div className="rounded-md border border-destructive/25 bg-destructive/10 p-3">
          <p className="text-sm font-semibold text-destructive">Usunąć tę usługę?</p>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            Jeśli usługa ma przyszłe rezerwacje, mock API zablokuje usunięcie.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Button isLoading={isDeleting} size="sm" variant="destructive" onClick={handleDelete}>
              Usuń usługę
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setConfirmingDelete(false)}>
              Zostaw usługę
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button size="sm" variant="secondary" onClick={onEdit}>
            <Edit3 aria-hidden="true" className="size-4" />
            Edytuj
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmingDelete(true)}>
            <Trash2 aria-hidden="true" className="size-4" />
            Usuń
          </Button>
        </div>
      )}
    </article>
  )
}

function ServiceShell({ aside, main }: { aside: ReactNode; main: ReactNode }) {
  return (
    <PageShell
      header={
        <AppHeader
          navigation={
            <>
              <NavLink to="/">Wyszukiwarka</NavLink>
              <NavLink hiddenBelowSm to="/owner/profile">
                Profil firmy
              </NavLink>
              <NavLink hiddenBelowSm to="/owner/reservations">
                Rezerwacje
              </NavLink>
            </>
          }
          title="Zarządzanie usługami"
        />
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        {main}
        {aside}
      </div>
    </PageShell>
  )
}

function AccessPanel({
  action,
  description,
  icon,
  title,
}: {
  action: ReactNode
  description: string
  icon: ReactNode
  title: string
}) {
  return (
    <Panel padding="md">
      {icon}
      <h1 className="mt-4 text-2xl font-extrabold tracking-normal">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
      <div className="mt-5">{action}</div>
    </Panel>
  )
}

function AccessNote({ title, tone }: { title: string; tone: 'danger' | 'neutral' }) {
  return (
    <Panel element="aside">
      <Badge tone={tone}>{title}</Badge>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        Kontrolki tworzenia, edycji i usuwania usług są widoczne tylko w mockowanej roli właściciela.
      </p>
    </Panel>
  )
}

function AccessLink({ children, to }: { children: ReactNode; to: '/' | '/login' }) {
  return (
    <Link
      className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      to={to}
    >
      {children}
    </Link>
  )
}
