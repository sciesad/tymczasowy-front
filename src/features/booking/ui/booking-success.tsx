import { Link } from '@tanstack/react-router'
import { CheckCircle2 } from 'lucide-react'

import {
  formatReservationDate,
  formatTimeRange,
  reservationStatusLabel,
} from '#/entities/reservation'
import type { Reservation } from '#/entities/reservation'
import { formatDuration, formatPrice } from '#/entities/service'
import type { ServiceItem } from '#/entities/service'
import type { PublicUser } from '#/features/auth'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Panel } from '#/components/layout'

type BookingSuccessProps = {
  onBookAgain: () => void
  owner: Extract<PublicUser, { type: 'owner' }>
  reservation: Reservation
  service: ServiceItem
}

export function BookingSuccess({ onBookAgain, owner, reservation, service }: BookingSuccessProps) {
  return (
    <Panel>
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-md bg-accent text-primary">
          <CheckCircle2 aria-hidden="true" className="size-6" />
        </div>
        <div className="min-w-0">
          <Badge tone="primary">{reservationStatusLabel(reservation.status)}</Badge>
          <h2 className="mt-2 text-2xl font-extrabold tracking-normal text-balance">
            Rezerwacja wysłana
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Właściciel potwierdzi termin. Status możesz później sprawdzić w sekcji „Moje rezerwacje”.
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 rounded-md border border-border bg-secondary/40 p-4 text-sm sm:grid-cols-2">
        <SummaryRow label="Usługa" value={service.title} />
        <SummaryRow label="Czas trwania" value={formatDuration(service.time_span)} />
        <SummaryRow label="Firma" value={owner.company_name} />
        <SummaryRow label="Miasto" value={`${owner.city}, ${owner.address}`} />
        <SummaryRow label="Termin" value={formatReservationDate(reservation.date)} />
        <SummaryRow label="Godzina" value={formatTimeRange(reservation.start_time, reservation.end_time)} />
        <SummaryRow label="Cena" value={formatPrice(service.price)} />
      </dl>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          to="/reservations"
        >
          Moje rezerwacje
        </Link>
        <Button onClick={onBookAgain} variant="secondary">
          Wybierz inny termin
        </Button>
      </div>
    </Panel>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold text-foreground">{value}</dd>
    </div>
  )
}
