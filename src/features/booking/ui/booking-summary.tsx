import { Clock3, MapPin, Store } from 'lucide-react'

import { formatDuration, formatPrice } from '#/entities/service'
import type { ServiceItem } from '#/entities/service'
import type { PublicUser } from '#/features/auth'
import { Badge } from '#/components/ui/badge'

type BookingSummaryProps = {
  owner: Extract<PublicUser, { type: 'owner' }>
  service: ServiceItem
}

export function BookingSummary({ owner, service }: BookingSummaryProps) {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="primary">{service.category}</Badge>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Clock3 aria-hidden="true" className="size-3.5" />
          {formatDuration(service.time_span)}
        </span>
        <span className="text-xs font-semibold text-muted-foreground">{formatPrice(service.price)}</span>
      </div>
      <div>
        <h1 className="text-2xl font-extrabold tracking-normal text-balance sm:text-3xl">{service.title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{service.description}</p>
      </div>
      <dl className="grid gap-2 text-sm">
        <div className="flex items-start gap-2">
          <Store aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <dt className="sr-only">Firma</dt>
            <dd className="font-semibold">{owner.company_name}</dd>
            <p className="text-xs text-muted-foreground">
              {owner.first_name} {owner.last_name}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <dt className="sr-only">Adres</dt>
            <dd className="text-sm">
              {owner.city}, {owner.address}
            </dd>
            <p className="text-xs text-muted-foreground">Godziny pracy: {owner.working_hours_range}</p>
          </div>
        </div>
      </dl>
    </div>
  )
}
