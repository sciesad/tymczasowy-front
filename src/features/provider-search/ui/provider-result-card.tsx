import { CalendarDays, MapPin, Store } from 'lucide-react'

import { Badge } from '#/components/ui/badge'
import { InitialsAvatar, RatingDisplay } from '#/components/feedback'
import { Panel } from '#/components/layout'
import { RouteLinkButton } from '#/components/navigation'

import {
  formatDuration,
  formatOpinionSummary,
  formatPrice,
  initials,
} from '../lib/provider-search-format'
import type { ProviderSearchResult } from '../model/provider-search.types'

type ProviderResultCardProps = {
  result: ProviderSearchResult
  viewerIsOwner: boolean
}

export function ProviderResultCard({ result, viewerIsOwner }: ProviderResultCardProps) {
  const primaryService = result.services[0]

  if (!primaryService) {
    return null
  }

  return (
    <Panel element="article" padding="sm">
      <div className="flex items-start gap-3">
        <InitialsAvatar
          initials={initials(result.owner.first_name, result.owner.last_name)}
        />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-extrabold tracking-normal">
            {result.owner.company_name}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <Badge tone="primary">{primaryService.category}</Badge>
            <RatingDisplay label={formatOpinionSummary(result.opinion_summary)} />
          </p>
          <p className="mt-1 flex min-w-0 items-start gap-1.5 text-sm leading-6 text-muted-foreground">
            <MapPin
              aria-hidden="true"
              className="mt-1 size-4 shrink-0 text-primary"
            />
            <span className="min-w-0 break-words">
              {result.owner.city}, {result.owner.address}
            </span>
          </p>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-border border-t border-border">
        {result.services.slice(0, 3).map((service) => (
          <li
            className="flex min-w-0 items-start justify-between gap-3 py-3 first:pt-4"
            key={service.id}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{service.title}</p>
              <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                {service.description}
              </p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {formatDuration(service.time_span)}
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold">{formatPrice(service.price)}</p>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {viewerIsOwner ? (
          <>
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Rezerwacja tylko dla klientów.
            </p>
            <RouteLinkButton
              layout="block"
              params={{ ownerId: result.owner.id }}
              to="/owners/$ownerId"
            >
              <Store aria-hidden="true" className="size-4" />
              Profil salonu
            </RouteLinkButton>
          </>
        ) : (
          <>
            <RouteLinkButton
              params={{ serviceId: primaryService.id }}
              to="/book/$serviceId"
            >
              <CalendarDays aria-hidden="true" className="size-4" />
              Zarezerwuj
            </RouteLinkButton>
            <RouteLinkButton
              params={{ ownerId: result.owner.id }}
              to="/owners/$ownerId"
              variant="secondary"
            >
              <Store aria-hidden="true" className="size-4" />
              Profil salonu
            </RouteLinkButton>
          </>
        )}
      </div>
    </Panel>
  )
}
