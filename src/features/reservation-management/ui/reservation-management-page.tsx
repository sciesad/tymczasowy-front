import { Link } from '@tanstack/react-router'
import { CalendarDays, MapPin, ShieldAlert, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '#/features/auth'
import {
  formatReservationDate,
  formatTimeRange,
  isUpcomingReservation,
  reservationStatusLabel,
  reservationStatusTone,
} from '#/entities/reservation'
import type { ReservationListItem } from '#/entities/reservation'
import { formatDuration, formatPrice } from '#/entities/service'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { EmptyState, ErrorState, FormMessage, SkeletonPanel } from '#/components/feedback'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import { NavLink } from '#/components/navigation'

import * as reservationApi from '../api/reservation-management.api'
import { getReservationManagementMessage } from '../lib/reservation-management-errors'

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'
type PendingAction =
  | { kind: 'cancel'; reservationId: string }
  | { kind: 'accept'; reservationId: string }
  | { kind: 'done'; reservationId: string }
  | null

export function CustomerReservationsPage() {
  const { status, user } = useAuth()

  if (status === 'checking') {
    return <ReservationsShell title="Moje rezerwacje" main={<SkeletonPanel />} />
  }

  if (!user) {
    return (
      <ReservationsShell
        title="Moje rezerwacje"
        main={
          <AccessPanel
            action={<AccessLink to="/login">Zaloguj się</AccessLink>}
            description="Zaloguj się kontem klienta, aby zobaczyć swoje wizyty. Test: anna@example.com, hasło password123."
            icon={<ShieldAlert aria-hidden="true" className="size-9 text-primary" />}
            title="Zaloguj się, aby zobaczyć rezerwacje"
          />
        }
      />
    )
  }

  if (user.type !== 'normal') {
    return (
      <ReservationsShell
        title="Moje rezerwacje"
        main={
          <AccessPanel
            action={<AccessLink to="/owner/reservations">Przejdź do rezerwacji firmy</AccessLink>}
            description="To miejsce pokazuje wizyty klienta. Jako właściciel zarządzasz rezerwacjami w panelu firmy."
            icon={<ShieldAlert aria-hidden="true" className="size-9 text-destructive" />}
            title="Ten widok jest dla klienta"
          />
        }
      />
    )
  }

  return <CustomerReservationsWorkspace />
}

export function OwnerReservationsPage() {
  const { status, user } = useAuth()

  if (status === 'checking') {
    return <ReservationsShell title="Rezerwacje firmy" main={<SkeletonPanel />} view="owner" />
  }

  if (!user) {
    return (
      <ReservationsShell
        title="Rezerwacje firmy"
        view="owner"
        main={
          <AccessPanel
            action={<AccessLink to="/login">Zaloguj jako właściciel</AccessLink>}
            description="Zaloguj się kontem właściciela, aby obsłużyć rezerwacje klientów. Test: marek@example.com, hasło password123."
            icon={<ShieldAlert aria-hidden="true" className="size-9 text-primary" />}
            title="Zaloguj się, aby zarządzać rezerwacjami"
          />
        }
      />
    )
  }

  if (user.type !== 'owner') {
    return (
      <ReservationsShell
        title="Rezerwacje firmy"
        view="owner"
        main={
          <AccessPanel
            action={<AccessLink to="/reservations">Przejdź do moich rezerwacji</AccessLink>}
            description="Panel rezerwacji firmy jest dostępny tylko dla właściciela."
            icon={<ShieldAlert aria-hidden="true" className="size-9 text-destructive" />}
            title="Brak uprawnień właściciela"
          />
        }
      />
    )
  }

  return <OwnerReservationsWorkspace ownerName={`${user.first_name} ${user.last_name}`} />
}

function CustomerReservationsWorkspace() {
  const [actionError, setActionError] = useState('')
  const [items, setItems] = useState<ReservationListItem[]>([])
  const [loadError, setLoadError] = useState('')
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const [status, setStatus] = useState<LoadStatus>('idle')
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')

  async function loadReservations() {
    setStatus('loading')
    setLoadError('')

    try {
      const nextItems = await reservationApi.getReservations()
      setItems(nextItems)
      setStatus('ready')
    } catch (error) {
      setLoadError(getReservationManagementMessage(error, 'Nie udało się pobrać rezerwacji. Spróbuj ponownie.'))
      setStatus('error')
    }
  }

  useEffect(() => {
    void loadReservations()
  }, [])

  const { upcoming, history } = useMemo(() => {
    const upcomingItems = items.filter((item) => isUpcomingReservation(item.reservation))
    const historyItems = items.filter((item) => !isUpcomingReservation(item.reservation))
    return { history: historyItems, upcoming: upcomingItems }
  }, [items])

  async function handleCancel(reservationId: string) {
    setSubmittingId(reservationId)
    setActionError('')
    setSuccessMessage('')

    try {
      await reservationApi.cancelReservation(reservationId)
      setItems((current) => current.filter((item) => item.reservation.id !== reservationId))
      setPendingAction(null)
      setSuccessMessage('Rezerwacja została anulowana.')
    } catch (error) {
      setActionError(getReservationManagementMessage(error, 'Nie udało się anulować rezerwacji.'))
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <ReservationsShell
      title="Moje rezerwacje"
      main={
        <ReservationsContent
          actionError={actionError}
          emptyAction={
            <Link
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              to="/"
            >
              Szukaj usług
            </Link>
          }
          emptyDescription="Nie masz jeszcze żadnych wizyt. Wróć do wyszukiwarki i zarezerwuj termin u wybranego salonu."
          emptyTitle="Brak rezerwacji"
          history={history}
          intro="Przeglądaj nadchodzące wizyty i historię odwiedzin."
          loadError={loadError}
          onReload={() => void loadReservations()}
          renderActions={(item) => {
            if (!isUpcomingReservation(item.reservation)) {
              return null
            }

            const reservationId = item.reservation.id
            const isConfirming = pendingAction?.kind === 'cancel' && pendingAction.reservationId === reservationId

            if (isConfirming) {
              return (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    isLoading={submittingId === reservationId}
                    onClick={() => void handleCancel(reservationId)}
                    size="sm"
                    variant="destructive"
                  >
                    Potwierdź anulowanie
                  </Button>
                  <Button onClick={() => setPendingAction(null)} size="sm" variant="secondary">
                    Zostaw termin
                  </Button>
                </div>
              )
            }

            return (
              <Button onClick={() => setPendingAction({ kind: 'cancel', reservationId })} size="sm" variant="destructive">
                Anuluj
              </Button>
            )
          }}
          status={status}
          successMessage={successMessage}
          title="Twoje wizyty"
          upcoming={upcoming}
          view="customer"
        />
      }
    />
  )
}

function OwnerReservationsWorkspace({ ownerName }: { ownerName: string }) {
  const [actionError, setActionError] = useState('')
  const [items, setItems] = useState<ReservationListItem[]>([])
  const [loadError, setLoadError] = useState('')
  const [status, setStatus] = useState<LoadStatus>('idle')
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')

  async function loadReservations() {
    setStatus('loading')
    setLoadError('')

    try {
      const nextItems = await reservationApi.getReservations()
      setItems(nextItems)
      setStatus('ready')
    } catch (error) {
      setLoadError(getReservationManagementMessage(error, 'Nie udało się pobrać rezerwacji. Spróbuj ponownie.'))
      setStatus('error')
    }
  }

  useEffect(() => {
    void loadReservations()
  }, [])

  const { upcoming, history } = useMemo(() => {
    const upcomingItems = items.filter((item) => isUpcomingReservation(item.reservation))
    const historyItems = items.filter((item) => !isUpcomingReservation(item.reservation))
    return { history: historyItems, upcoming: upcomingItems }
  }, [items])

  async function handleStatusChange(reservationId: string, nextStatus: 'accepted' | 'done') {
    setSubmittingId(reservationId)
    setActionError('')
    setSuccessMessage('')

    try {
      const updatedItem = await reservationApi.updateReservationStatus(reservationId, { status: nextStatus })
      setItems((current) => current.map((item) => (item.reservation.id === reservationId ? updatedItem : item)))
      setSuccessMessage(nextStatus === 'accepted' ? 'Rezerwacja została zaakceptowana.' : 'Wizyta oznaczona jako zakończona.')
    } catch (error) {
      setActionError(getReservationManagementMessage(error, 'Nie udało się zaktualizować rezerwacji.'))
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <ReservationsShell
      title="Rezerwacje firmy"
      view="owner"
      main={
        <ReservationsContent
          actionError={actionError}
          emptyDescription="Gdy klienci zarezerwują terminy, pojawią się tutaj do akceptacji i obsługi."
          emptyTitle="Brak rezerwacji klientów"
          history={history}
          intro={`${ownerName}, obsługuj rezerwacje klientów dla swoich usług.`}
          loadError={loadError}
          onReload={() => void loadReservations()}
          renderActions={(item) => {
            const reservationId = item.reservation.id
            const { status: reservationStatus } = item.reservation

            if (reservationStatus === 'to-accept') {
              return (
                <Button
                  isLoading={submittingId === reservationId}
                  onClick={() => void handleStatusChange(reservationId, 'accepted')}
                  size="sm"
                >
                  Akceptuj
                </Button>
              )
            }

            if (reservationStatus === 'accepted' && isUpcomingReservation(item.reservation)) {
              return (
                <Button
                  isLoading={submittingId === reservationId}
                  onClick={() => void handleStatusChange(reservationId, 'done')}
                  size="sm"
                  variant="secondary"
                >
                  Oznacz jako zakończoną
                </Button>
              )
            }

            return null
          }}
          status={status}
          successMessage={successMessage}
          title="Rezerwacje klientów"
          upcoming={upcoming}
          view="owner"
        />
      }
    />
  )
}

type ReservationsContentProps = {
  actionError: string
  emptyAction?: ReactNode
  emptyDescription: string
  emptyTitle: string
  history: ReservationListItem[]
  intro: string
  loadError: string
  onReload: () => void
  renderActions: (item: ReservationListItem) => ReactNode
  status: LoadStatus
  successMessage: string
  title: string
  upcoming: ReservationListItem[]
  view: 'customer' | 'owner'
}

function ReservationsContent({
  actionError,
  emptyAction,
  emptyDescription,
  emptyTitle,
  history,
  intro,
  loadError,
  onReload,
  renderActions,
  status,
  successMessage,
  title,
  upcoming,
  view,
}: ReservationsContentProps) {
  return (
    <section className="grid gap-5">
      <Panel>
        <Badge tone="primary">{view === 'customer' ? 'Klient' : 'Panel właściciela'}</Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-normal text-balance sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{intro}</p>
      </Panel>

      {successMessage ? <FormMessage tone="success">{successMessage}</FormMessage> : null}
      {actionError ? <FormMessage tone="danger">{actionError}</FormMessage> : null}

      {status === 'loading' ? (
        <div className="grid gap-3">
          <SkeletonPanel />
          <SkeletonPanel />
        </div>
      ) : status === 'error' ? (
        <ErrorState message={loadError} title="Nie można pobrać rezerwacji" onRetry={onReload} />
      ) : upcoming.length === 0 && history.length === 0 ? (
        <EmptyState
          action={emptyAction}
          description={emptyDescription}
          icon={<CalendarDays aria-hidden="true" className="size-6" />}
          title={emptyTitle}
        />
      ) : (
        <div className="grid gap-6">
          {upcoming.length > 0 ? (
            <ReservationSection items={upcoming} renderActions={renderActions} title="Nadchodzące" view={view} />
          ) : null}
          {history.length > 0 ? (
            <ReservationSection items={history} renderActions={renderActions} title="Historia" view={view} />
          ) : null}
        </div>
      )}
    </section>
  )
}

function ReservationSection({
  items,
  renderActions,
  title,
  view,
}: {
  items: ReservationListItem[]
  renderActions: (item: ReservationListItem) => ReactNode
  title: string
  view: 'customer' | 'owner'
}) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-extrabold tracking-normal">{title}</h2>
      <div className="grid gap-3">
        {items.map((item) => (
          <ReservationCard actions={renderActions(item)} item={item} key={item.reservation.id} view={view} />
        ))}
      </div>
    </section>
  )
}

function ReservationCard({
  actions,
  item,
  view,
}: {
  actions: ReactNode
  item: ReservationListItem
  view: 'customer' | 'owner'
}) {
  const serviceTitle = item.service?.title ?? 'Usługa niedostępna'
  const duration = item.service ? formatDuration(item.service.time_span) : '—'
  const price = item.service ? formatPrice(item.service.price) : '—'

  return (
    <Panel element="article" padding="sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={reservationStatusTone(item.reservation.status)}>
              {reservationStatusLabel(item.reservation.status)}
            </Badge>
            {item.service ? <Badge tone="neutral">{item.service.category}</Badge> : null}
          </div>
          <h3 className="mt-2 text-lg font-extrabold tracking-normal">{serviceTitle}</h3>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {formatReservationDate(item.reservation.date)}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatTimeRange(item.reservation.start_time, item.reservation.end_time)} · {duration} · {price}
          </p>

          {view === 'customer' && item.owner ? (
            <p className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                {item.owner.company_name}, {item.owner.city}
              </span>
            </p>
          ) : null}

          {view === 'owner' && item.customer ? (
            <p className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground">
              <UserRound aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                {item.customer.first_name} {item.customer.last_name} · {item.customer.email}
              </span>
            </p>
          ) : null}
        </div>

        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
    </Panel>
  )
}

function ReservationsShell({
  main,
  title,
  view = 'customer',
}: {
  main: ReactNode
  title: string
  view?: 'customer' | 'owner'
}) {
  return (
    <PageShell
      header={
        <AppHeader
          navigation={
            <>
              <NavLink to="/">Wyszukiwarka</NavLink>
              {view === 'owner' ? (
                <>
                  <NavLink hiddenBelowSm to="/owner/reservations">
                    Rezerwacje
                  </NavLink>
                  <NavLink hiddenBelowSm to="/owner/services">
                    Usługi
                  </NavLink>
                </>
              ) : (
                <NavLink hiddenBelowSm to="/reservations">
                  Moje rezerwacje
                </NavLink>
              )}
            </>
          }
          title={title}
        />
      }
    >
      <div className="mx-auto w-full max-w-3xl">{main}</div>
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
    <Panel>
      <div className="text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-md bg-secondary text-primary">{icon}</div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-normal">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
        <div className="mt-5">{action}</div>
      </div>
    </Panel>
  )
}

function AccessLink({ children, to }: { children: ReactNode; to: string }) {
  return (
    <Link
      className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      to={to}
    >
      {children}
    </Link>
  )
}
