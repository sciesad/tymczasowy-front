import { Link } from '@tanstack/react-router'
import {
  CalendarDays,
  Clock3,
  MapPin,
  Pencil,
  Scissors,
  Star,
  Store,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '#/features/auth'
import { OwnerOpinionsSection } from '#/features/opinions'
import {
  formatDuration,
  formatOpinionSummary,
  formatPrice,
  initials,
} from '#/features/provider-search/lib/provider-search-format'
import { Badge } from '#/components/ui/badge'
import { EmptyState, ErrorState, SkeletonPanel } from '#/components/feedback'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import { HeaderNavigation, searchNavItem } from '#/components/navigation'

import { getOwnerProfile } from '../api/owner-profile.api'
import { getOwnerProfileMessage } from '../lib/owner-profile-errors'
import {
  formatWorkingDays,
  formatWorkingHoursRange,
  ownerDisplayName,
} from '../lib/owner-profile-format'
import type { OwnerProfileResponse } from '../model/owner-profile.types'

type OwnerProfilePageProps = {
  ownerId: string
}

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error' | 'not-found'

export function OwnerProfilePage({ ownerId }: OwnerProfilePageProps) {
  const { status: authStatus, user } = useAuth()
  const [loadError, setLoadError] = useState('')
  const [profile, setProfile] = useState<OwnerProfileResponse | null>(null)
  const [status, setStatus] = useState<LoadStatus>('idle')

  const loadProfile = useCallback(async () => {
    setStatus('loading')
    setLoadError('')

    try {
      const result = await getOwnerProfile(ownerId)
      setProfile(result)
      setStatus('ready')
    } catch (error) {
      const message = getOwnerProfileMessage(
        error,
        'Nie udało się pobrać profilu. Spróbuj ponownie.',
      )
      if (message.includes('Nie znaleziono')) {
        setStatus('not-found')
        return
      }

      setLoadError(message)
      setStatus('error')
    }
  }, [ownerId])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  const canEditOwnProfile =
    authStatus === 'authenticated' &&
    user?.type === 'owner' &&
    user.id === ownerId

  const handleOpinionSummaryChange = useCallback(
    (summary: OwnerProfileResponse['opinion_summary']) => {
      setProfile((current) =>
        current ? { ...current, opinion_summary: summary } : current,
      )
    },
    [],
  )

  return (
    <PageShell
      header={
        <AppHeader
          navigation={
            <HeaderNavigation
              menuItems={
                canEditOwnProfile
                  ? [{ label: 'Edytuj profil', to: '/owner/profile' }]
                  : []
              }
              menuLabel="Profil salonu"
              primaryItems={[searchNavItem]}
            />
          }
          title="Profil salonu"
        />
      }
    >
      {status === 'loading' ? (
        <div className="grid gap-4">
          <SkeletonPanel />
          <SkeletonPanel />
        </div>
      ) : status === 'not-found' ? (
        <EmptyState
          action={
            <Link
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              to="/"
            >
              Wróć do wyszukiwarki
            </Link>
          }
          description="Sprawdź link z wyników wyszukiwania albo wybierz inny salon z listy."
          icon={<Store aria-hidden="true" className="size-6" />}
          title="Nie znaleziono profilu"
        />
      ) : status === 'error' ? (
        <ErrorState
          message={loadError}
          title="Nie można pobrać profilu"
          onRetry={() => void loadProfile()}
        />
      ) : profile ? (
        <div className="grid gap-5">
          <ProfileHeader canEdit={canEditOwnProfile} profile={profile} />
          <AboutSection profile={profile} />
          <ServicesSection profile={profile} />
          <OwnerOpinionsSection
            initialSummary={profile.opinion_summary}
            ownerId={profile.owner.id}
            onSummaryChange={handleOpinionSummaryChange}
          />
        </div>
      ) : null}
    </PageShell>
  )
}

function ProfileHeader({
  canEdit,
  profile,
}: {
  canEdit: boolean
  profile: OwnerProfileResponse
}) {
  const { owner, opinion_summary: opinionSummary } = profile
  const ownerName = ownerDisplayName(owner.first_name, owner.last_name)

  return (
    <Panel padding="md">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <OwnerAvatar
            firstName={owner.first_name}
            lastName={owner.last_name}
            photoUrl={owner.photo_url}
          />
          <div className="min-w-0">
            <Badge tone="primary">Profil publiczny</Badge>
            <h1 className="mt-3 text-2xl font-extrabold tracking-normal text-balance sm:text-3xl">
              {owner.company_name}
            </h1>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              {ownerName}
            </p>
            <p className="mt-3 flex items-start gap-1.5 text-sm leading-6 text-muted-foreground">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>
                {owner.city}, {owner.address}
              </span>
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1.5 text-xs font-semibold text-muted-foreground">
              <Star
                aria-hidden="true"
                className="size-3.5 fill-[oklch(0.72_0.14_72)] text-[oklch(0.72_0.14_72)]"
              />
              {formatOpinionSummary(opinionSummary)}
            </div>
          </div>
        </div>
        {canEdit ? (
          <Link
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-secondary px-4 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            to="/owner/profile"
          >
            <Pencil aria-hidden="true" className="size-4" />
            Edytuj profil
          </Link>
        ) : null}
      </div>
    </Panel>
  )
}

function AboutSection({ profile }: { profile: OwnerProfileResponse }) {
  const { owner } = profile

  return (
    <Panel>
      <h2 className="text-lg font-bold">O firmie</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {owner.description?.trim()
          ? owner.description
          : 'Salon nie dodał jeszcze opisu. Sprawdź usługi i dostępne terminy rezerwacji.'}
      </p>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md bg-secondary/60 p-3">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock3 aria-hidden="true" className="size-3.5 text-primary" />
            Godziny pracy
          </dt>
          <dd className="mt-2 text-sm font-semibold">
            {formatWorkingHoursRange(owner.working_hours_range)}
          </dd>
        </div>
        <div className="rounded-md bg-secondary/60 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Dni pracy
          </dt>
          <dd className="mt-2 text-sm font-semibold">
            {formatWorkingDays(owner.working_days)}
          </dd>
        </div>
      </dl>
    </Panel>
  )
}

function ServicesSection({ profile }: { profile: OwnerProfileResponse }) {
  const { owner, services } = profile

  if (services.length === 0) {
    return (
      <EmptyState
        description="Ten salon nie ma jeszcze aktywnych usług w mockowanych danych. Wróć później albo wybierz inny wynik wyszukiwania."
        icon={<Scissors aria-hidden="true" className="size-6" />}
        title="Brak usług do rezerwacji"
      />
    )
  }

  return (
    <section className="grid gap-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Usługi</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {services.length}{' '}
            {services.length === 1
              ? 'usługa'
              : services.length < 5
                ? 'usługi'
                : 'usług'}{' '}
            dostępnych do rezerwacji
          </p>
        </div>
      </div>
      <div className="grid gap-3">
        {services.map((service) => (
          <Panel element="article" key={service.id} padding="sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="primary">{service.category}</Badge>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {formatDuration(service.time_span)}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold">{service.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {service.description}
                </p>
                <p className="mt-2 text-sm font-extrabold text-secondary-foreground">
                  {formatPrice(service.price)}
                </p>
              </div>
              <Link
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                params={{ serviceId: service.id }}
                to="/book/$serviceId"
              >
                <CalendarDays aria-hidden="true" className="size-4" />
                Zarezerwuj
              </Link>
            </div>
          </Panel>
        ))}
      </div>
    </section>
  )
}

function OwnerAvatar({
  firstName,
  lastName,
  photoUrl,
}: {
  firstName: string
  lastName: string
  photoUrl?: string
}) {
  if (photoUrl) {
    return (
      <img
        alt=""
        className="size-16 shrink-0 rounded-md object-cover"
        src={photoUrl}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className="grid size-16 shrink-0 place-items-center rounded-md bg-secondary text-lg font-extrabold text-primary"
    >
      {initials(firstName, lastName)}
    </div>
  )
}
