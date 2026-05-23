import { delay, http, HttpResponse } from 'msw'

import { authFixtures } from '#/features/auth/model/auth.fixtures'
import type { MockUserRecord } from '#/features/auth/model/auth.fixtures'
import { serviceFixtures } from '#/entities/service'
import type { ServiceItem } from '#/entities/service'
import { mockServicesStorageKey, mockUsersStorageKey } from '#/shared/api/mock/constants'
import { readMockJson } from '#/shared/api/mock/storage'

import { opinionFixtures } from '../model/provider-search.fixtures'
import { providerSearchCategorySchema, providerSearchQuerySchema } from '../model/provider-search.schemas'
import type { OpinionSummary, ProviderSearchResult } from '../model/provider-search.types'

const validCategories = new Set(providerSearchCategorySchema.options)

function getUsers() {
  return readMockJson<MockUserRecord[]>(mockUsersStorageKey, authFixtures)
}

function getServices() {
  return readMockJson<ServiceItem[]>(mockServicesStorageKey, serviceFixtures)
}

function publicOwners() {
  return getUsers().filter((user) => user.type === 'owner')
}

function opinionSummary(ownerId: string): OpinionSummary {
  const ratings = opinionFixtures.filter((opinion) => opinion.owner_id === ownerId).map((opinion) => opinion.rating)

  if (ratings.length === 0) {
    return {
      average_rate: null,
      count: 0,
    }
  }

  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length

  return {
    average_rate: Math.round(average * 10) / 10,
    count: ratings.length,
  }
}

function normalize(value: string) {
  return value.trim().toLowerCase()
}

function ownerLabel(owner: MockUserRecord) {
  return owner.company_name || `${owner.first_name} ${owner.last_name}`
}

function ownerSearchText(owner: MockUserRecord, services: ServiceItem[]) {
  return normalize(
    [
      owner.first_name,
      owner.last_name,
      owner.company_name,
      owner.description,
      owner.city,
      owner.address,
      ...services.flatMap((service) => [service.title, service.description, service.category]),
    ]
      .filter(Boolean)
      .join(' '),
  )
}

function serviceSummary(service: ServiceItem) {
  return {
    category: service.category,
    description: service.description,
    id: service.id,
    price: service.price,
    time_span: service.time_span,
    title: service.title,
  }
}

function toResult(owner: MockUserRecord, services: ServiceItem[]): ProviderSearchResult {
  return {
    owner: {
      address: owner.address,
      city: owner.city,
      company_name: owner.company_name,
      description: owner.description,
      first_name: owner.first_name,
      id: owner.id,
      last_name: owner.last_name,
      photo_url: owner.photo_url,
    },
    opinion_summary: opinionSummary(owner.id),
    services: services.map(serviceSummary),
  }
}

function minPrice(result: ProviderSearchResult) {
  return Math.min(...result.services.map((service) => service.price))
}

export const providerSearchHandlers = [
  http.get('/providers', async ({ request }) => {
    await delay(250)

    const url = new URL(request.url)
    const parsedQuery = providerSearchQuerySchema.parse(Object.fromEntries(url.searchParams))
    const category = validCategories.has(parsedQuery.category as never) ? parsedQuery.category : ''
    const search = normalize(parsedQuery.search)

    const services = getServices()
    const owners = publicOwners()
    const servicesByOwner = new Map<string, ServiceItem[]>()

    services.forEach((service) => {
      servicesByOwner.set(service.user_id, [...(servicesByOwner.get(service.user_id) ?? []), service])
    })

    const filters = {
      categories: Array.from(new Set(services.map((service) => service.category))).sort((a, b) => a.localeCompare(b, 'pl')),
      cities: Array.from(new Set(owners.map((owner) => owner.city).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pl')),
      owners: owners
        .map((owner) => ({ id: owner.id, label: ownerLabel(owner) }))
        .sort((a, b) => a.label.localeCompare(b.label, 'pl')),
    }

    let results = owners
      .map((owner) => {
        let ownerServices = servicesByOwner.get(owner.id) ?? []

        if (category) {
          ownerServices = ownerServices.filter((service) => service.category === category)
        }

        return { owner, services: ownerServices }
      })
      .filter(({ services: ownerServices }) => ownerServices.length > 0)

    if (parsedQuery.city) {
      results = results.filter(({ owner }) => owner.city === parsedQuery.city)
    }

    if (parsedQuery.owner_id) {
      results = results.filter(({ owner }) => owner.id === parsedQuery.owner_id)
    }

    if (search) {
      results = results.filter(({ owner, services: ownerServices }) => ownerSearchText(owner, ownerServices).includes(search))
    }

    let items = results.map(({ owner, services: ownerServices }) => toResult(owner, ownerServices))

    if (parsedQuery.sort === 'rating_desc') {
      items = [...items].sort((a, b) => {
        const ratingDelta = (b.opinion_summary.average_rate ?? 0) - (a.opinion_summary.average_rate ?? 0)
        return ratingDelta || b.opinion_summary.count - a.opinion_summary.count
      })
    }

    if (parsedQuery.sort === 'price_asc') {
      items = [...items].sort((a, b) => minPrice(a) - minPrice(b))
    }

    if (parsedQuery.sort === 'price_desc') {
      items = [...items].sort((a, b) => minPrice(b) - minPrice(a))
    }

    const pageSize = parsedQuery.page_size || 10
    const totalItems = items.length
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
    const page = Math.min(Math.max(parsedQuery.page, 1), totalPages)
    const start = (page - 1) * pageSize

    return HttpResponse.json({
      filters,
      items: items.slice(start, start + pageSize),
      page,
      page_size: pageSize,
      total_items: totalItems,
      total_pages: totalPages,
    })
  }),
]
