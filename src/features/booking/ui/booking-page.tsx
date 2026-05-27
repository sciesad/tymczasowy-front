import { Link, useNavigate } from '@tanstack/react-router'
import { CalendarDays, Info, ShieldAlert } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { useAuth } from '#/features/auth'
import {
  formatReservationDate,
  formatShortReservationDate,
  formatTimeRange,
} from '#/entities/reservation'
import type { Reservation } from '#/entities/reservation'
import { formatDuration, formatPrice } from '#/entities/service'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { EmptyState, ErrorState, FormMessage, SkeletonPanel } from '#/components/feedback'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import {
  HeaderNavigation,
  NavLink,
  customerReservationsNavItem,
  searchNavItem,
} from '#/components/navigation'

import * as bookingApi from '../api/booking.api'
import type { BookingContextResponse } from '../api/booking.api'
import { resolveCalendarYear } from '../lib/availability'
import { getBookingErrorCode, getBookingMessage } from '../lib/booking-errors'
import type { AvailabilityEntry, CalendarResponse } from '../model/booking.types'

import { BookingCalendar } from './booking-calendar'
import { BookingSlotList } from './booking-slot-list'
import { BookingSuccess } from './booking-success'
import { BookingSummary } from './booking-summary'

type ContextStatus = 'idle' | 'loading' | 'ready' | 'error'
type CalendarStatus = 'idle' | 'loading' | 'ready' | 'error'

type BookingPageProps = {
  initialDate?: string
  initialStartTime?: string
  serviceId: string
}

const TODAY = new Date()
const TODAY_MONTH = TODAY.getMonth() + 1
const TODAY_YEAR = TODAY.getFullYear()

export function BookingPage({ initialDate, initialStartTime, serviceId }: BookingPageProps) {
  return (
    <PageShell
      header={
        <AppHeader
          navigation={
            <HeaderNavigation
              menuItems={[customerReservationsNavItem]}
              menuLabel="Rezerwacja"
              primaryItems={[searchNavItem]}
              trailing={
                <NavLink to="/login" variant="primary">
                  Zaloguj
                </NavLink>
              }
            />
          }
          title="Rezerwacja terminu"
        />
      }
    >
      <BookingWorkspace
        initialDate={initialDate}
        initialStartTime={initialStartTime}
        serviceId={serviceId}
      />
    </PageShell>
  )
}

function BookingWorkspace({ initialDate, initialStartTime, serviceId }: BookingPageProps) {
  const navigate = useNavigate()
  const { status: authStatus, user } = useAuth()

  const [context, setContext] = useState<BookingContextResponse | null>(null)
  const [contextStatus, setContextStatus] = useState<ContextStatus>('idle')
  const [contextError, setContextError] = useState('')

  const [calendar, setCalendar] = useState<CalendarResponse | null>(null)
  const [calendarStatus, setCalendarStatus] = useState<CalendarStatus>('idle')
  const [calendarError, setCalendarError] = useState('')

  const [month, setMonth] = useState<number>(() => {
    if (initialDate) {
      const parsed = Number(initialDate.slice(5, 7))
      return Number.isNaN(parsed) ? TODAY_MONTH : parsed
    }
    return TODAY_MONTH
  })
  const [year, setYear] = useState<number>(() => {
    if (initialDate) {
      const parsed = Number(initialDate.slice(0, 4))
      return Number.isNaN(parsed) ? TODAY_YEAR : parsed
    }
    return TODAY_YEAR
  })

  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate ?? null)
  const [selectedStartTime, setSelectedStartTime] = useState<string | null>(initialStartTime ?? null)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState<Reservation | null>(null)

  useEffect(() => {
    let ignore = false
    setContextStatus('loading')
    setContextError('')

    bookingApi
      .fetchBookingContext(serviceId)
      .then((result) => {
        if (ignore) {
          return
        }
        setContext(result)
        setContextStatus('ready')
      })
      .catch((error) => {
        if (ignore) {
          return
        }
        setContextError(getBookingMessage(error, 'Nie udało się pobrać danych usługi.'))
        setContextStatus('error')
      })

    return () => {
      ignore = true
    }
  }, [serviceId])

  const loadCalendar = useCallback(
    async (signal?: { ignore: boolean }) => {
      if (!context) {
        return
      }
      setCalendarStatus('loading')
      setCalendarError('')

      try {
        const result = await bookingApi.fetchCalendar({
          month,
          ownerId: context.owner.id,
          serviceId: context.service.id,
          year,
        })
        if (signal?.ignore) {
          return
        }
        setCalendar(result)
        setCalendarStatus('ready')
      } catch (error) {
        if (signal?.ignore) {
          return
        }
        setCalendarError(getBookingMessage(error, 'Nie udało się pobrać dostępności.'))
        setCalendarStatus('error')
      }
    },
    [context, month, year],
  )

  useEffect(() => {
    const signal = { ignore: false }
    void loadCalendar(signal)
    return () => {
      signal.ignore = true
    }
  }, [loadCalendar])

  const entriesByDate = useMemo(() => {
    const map = new Map<string, AvailabilityEntry[]>()
    calendar?.entries.forEach((entry) => {
      const existing = map.get(entry.date) ?? []
      existing.push(entry)
      map.set(entry.date, existing)
    })
    map.forEach((entries) => entries.sort((a, b) => a.start_time.localeCompare(b.start_time)))
    return map
  }, [calendar])

  const availableDates = useMemo(() => new Set(entriesByDate.keys()), [entriesByDate])

  const slotsForSelectedDate = useMemo(() => {
    if (!selectedDate) {
      return []
    }
    return entriesByDate.get(selectedDate) ?? []
  }, [entriesByDate, selectedDate])

  const selectedSlot = useMemo(() => {
    if (!selectedDate || !selectedStartTime) {
      return null
    }
    return slotsForSelectedDate.find((entry) => entry.start_time === selectedStartTime) ?? null
  }, [selectedDate, selectedStartTime, slotsForSelectedDate])

  function handleMonthChange(delta: number) {
    const next = month + delta
    if (next < 1 || next > 12) {
      return
    }
    setMonth(next)
    setYear(resolveCalendarYear(next))
    setSelectedDate(null)
    setSelectedStartTime(null)
    setSubmitError('')
  }

  function handleSelectDate(date: string) {
    setSelectedDate(date)
    setSelectedStartTime(null)
    setSubmitError('')
  }

  function handleSelectSlot(entry: AvailabilityEntry) {
    setSelectedDate(entry.date)
    setSelectedStartTime(entry.start_time)
    setSubmitError('')
  }

  function buildLoginRedirect() {
    const params = new URLSearchParams()
    if (selectedDate) {
      params.set('date', selectedDate)
    }
    if (selectedStartTime) {
      params.set('start_time', selectedStartTime)
    }
    const query = params.toString()
    return query ? `/book/${serviceId}?${query}` : `/book/${serviceId}`
  }

  async function handleConfirm() {
    if (!context || !selectedSlot) {
      return
    }

    if (authStatus !== 'authenticated' || !user) {
      void navigate({
        to: '/login',
        search: { redirect: buildLoginRedirect() },
      })
      return
    }

    if (user.type !== 'normal') {
      setSubmitError('Tylko konto klienta może utworzyć rezerwację.')
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const reservation = await bookingApi.createReservation({
        date: selectedSlot.date,
        service_id: context.service.id,
        start_time: selectedSlot.start_time,
      })
      setConfirmation(reservation)
    } catch (error) {
      const code = getBookingErrorCode(error)
      setSubmitError(getBookingMessage(error, 'Nie udało się utworzyć rezerwacji.'))
      if (code === 'slot_unavailable') {
        void loadCalendar()
        setSelectedStartTime(null)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleBookAgain() {
    setConfirmation(null)
    setSelectedDate(null)
    setSelectedStartTime(null)
    setSubmitError('')
    void loadCalendar()
  }

  if (contextStatus === 'loading' || contextStatus === 'idle') {
    return <BookingLayout aside={<SkeletonPanel />} main={<SkeletonPanel />} />
  }

  if (contextStatus === 'error' || !context) {
    return (
      <BookingLayout
        aside={null}
        main={
          <ErrorState
            icon={<ShieldAlert aria-hidden="true" className="size-6 text-destructive" />}
            message={contextError || 'Spróbuj ponownie później lub wybierz inną usługę.'}
            title="Nie można otworzyć rezerwacji"
          />
        }
      />
    )
  }

  if (confirmation) {
    return (
      <BookingLayout
        aside={null}
        main={
          <BookingSuccess
            onBookAgain={handleBookAgain}
            owner={context.owner}
            reservation={confirmation}
            service={context.service}
          />
        }
      />
    )
  }

  const ownerLoggedIn = authStatus === 'authenticated' && user?.type === 'owner'
  const canConfirm = Boolean(selectedSlot) && !ownerLoggedIn

  return (
    <BookingLayout
      main={
        <div className="grid gap-5">
          <Panel>
            <BookingSummary owner={context.owner} service={context.service} />
          </Panel>

          <Panel>
            {calendarStatus === 'error' ? (
              <ErrorState
                icon={<ShieldAlert aria-hidden="true" className="size-6 text-destructive" />}
                message={calendarError}
                onRetry={() => void loadCalendar()}
                title="Nie udało się pobrać dostępności"
              />
            ) : calendarStatus === 'loading' || calendarStatus === 'idle' ? (
              <CalendarSkeleton />
            ) : calendar && availableDates.size === 0 ? (
              <EmptyState
                action={
                  <Button onClick={() => handleMonthChange(1)} size="md">
                    Sprawdź kolejny miesiąc
                  </Button>
                }
                description="W tym miesiącu nie ma wolnych terminów dla wybranej usługi. Sprawdź kolejny miesiąc."
                icon={<CalendarDays aria-hidden="true" className="size-6" />}
                title="Brak wolnych terminów"
              />
            ) : (
              <div className="grid gap-6">
                <BookingCalendar
                  availableDates={availableDates}
                  canGoPrev={!(month === TODAY_MONTH && year === TODAY_YEAR)}
                  month={month}
                  onMonthChange={handleMonthChange}
                  onSelectDate={handleSelectDate}
                  selectedDate={selectedDate}
                  year={year}
                />
                <BookingSlotList
                  entries={slotsForSelectedDate}
                  onSelectSlot={handleSelectSlot}
                  selectedDate={selectedDate}
                  selectedStartTime={selectedStartTime}
                />
              </div>
            )}
          </Panel>
        </div>
      }
      aside={
        <ConfirmPanel
          authStatus={authStatus}
          canConfirm={canConfirm}
          isOwner={ownerLoggedIn}
          isSubmitting={isSubmitting}
          onConfirm={handleConfirm}
          ownerLabel={context.owner.company_name}
          selectedSlot={selectedSlot}
          serviceDuration={formatDuration(context.service.time_span)}
          servicePrice={formatPrice(context.service.price)}
          submitError={submitError}
          willRedirectToLogin={authStatus !== 'authenticated'}
        />
      }
    />
  )
}

type BookingLayoutProps = {
  aside: React.ReactNode
  main: React.ReactNode
}

function BookingLayout({ aside, main }: BookingLayoutProps) {
  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">{main}</div>
      {aside ? <aside className="grid gap-5 lg:sticky lg:top-5 lg:self-start">{aside}</aside> : null}
    </section>
  )
}

function CalendarSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="h-7 w-40 animate-pulse rounded bg-muted" />
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 35 }).map((_, index) => (
          <div key={index} className="aspect-square animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    </div>
  )
}

type ConfirmPanelProps = {
  authStatus: 'checking' | 'authenticated' | 'unauthenticated'
  canConfirm: boolean
  isOwner: boolean
  isSubmitting: boolean
  onConfirm: () => void
  ownerLabel: string
  selectedSlot: AvailabilityEntry | null
  serviceDuration: string
  servicePrice: string
  submitError: string
  willRedirectToLogin: boolean
}

function ConfirmPanel({
  authStatus,
  canConfirm,
  isOwner,
  isSubmitting,
  onConfirm,
  ownerLabel,
  selectedSlot,
  serviceDuration,
  servicePrice,
  submitError,
  willRedirectToLogin,
}: ConfirmPanelProps) {
  return (
    <Panel>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-normal">Podsumowanie</h2>
        <Badge tone={selectedSlot ? 'primary' : 'neutral'}>
          {selectedSlot ? 'Wybrany termin' : 'Brak terminu'}
        </Badge>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <ConfirmRow label="Firma" value={ownerLabel} />
        <ConfirmRow label="Czas trwania" value={serviceDuration} />
        <ConfirmRow label="Cena" value={servicePrice} />
        <ConfirmRow
          label="Termin"
          value={
            selectedSlot
              ? `${formatShortReservationDate(selectedSlot.date)}, ${formatTimeRange(selectedSlot.start_time, selectedSlot.end_time)}`
              : '—'
          }
        />
      </dl>

      {submitError ? (
        <div className="mt-5">
          <FormMessage tone="danger">{submitError}</FormMessage>
        </div>
      ) : null}

      {isOwner ? (
        <div className="mt-5 rounded-md border border-border bg-secondary/40 p-3">
          <p className="flex items-start gap-2 text-sm font-semibold text-secondary-foreground">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            Konto właściciela nie tworzy rezerwacji. Zaloguj się jako klient, aby zarezerwować termin.
          </p>
        </div>
      ) : null}

      <div className="mt-5 grid gap-2">
        <Button
          disabled={!canConfirm || isSubmitting || authStatus === 'checking'}
          isLoading={isSubmitting}
          onClick={onConfirm}
          size="lg"
        >
          {willRedirectToLogin ? 'Zaloguj i zarezerwuj' : 'Zarezerwuj'}
        </Button>
        {willRedirectToLogin && !isOwner ? (
          <p className="text-xs leading-5 text-muted-foreground">
            Musisz być zalogowany, aby potwierdzić rezerwację. Wybrany termin zachowamy po zalogowaniu.
          </p>
        ) : null}
      </div>

      <p className="mt-5 text-xs leading-5 text-muted-foreground">
        Nowa rezerwacja trafia do właściciela ze statusem <strong>Do akceptacji</strong>. Status zobaczysz później w sekcji „Moje rezerwacje”.{' '}
        <Link className="font-semibold text-primary hover:text-primary/80" to="/">
          Wróć do wyszukiwarki
        </Link>
        .
      </p>
    </Panel>
  )
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold text-foreground">{value}</dd>
    </div>
  )
}
