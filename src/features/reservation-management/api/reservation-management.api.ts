import { mockAuthSessionStorageKey, mockSessionHeader } from '#/shared/api/mock/constants'

import type { ReservationError, ReservationListItem, ReservationUpdatePayload } from '#/entities/reservation'

type ReservationsResponse = {
  items: ReservationListItem[]
}

type ReservationItemResponse = {
  item: ReservationListItem
}

function getSessionId() {
  if (typeof localStorage === 'undefined') {
    return null
  }

  return localStorage.getItem(mockAuthSessionStorageKey)
}

async function requestJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  if (typeof window !== 'undefined') {
    const { ensureMockWorker } = await import('#/shared/api/mock/browser')
    await ensureMockWorker()
  }

  const sessionId = getSessionId()

  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(sessionId ? { [mockSessionHeader]: sessionId } : {}),
      ...init?.headers,
    },
  })

  const data = (await response.json()) as TResponse | ReservationError
  if (!response.ok) {
    throw data
  }

  return data as TResponse
}

export async function getReservations() {
  const result = await requestJson<ReservationsResponse>('/reservations')
  return result.items
}

export async function updateReservationStatus(reservationId: string, payload: ReservationUpdatePayload) {
  const result = await requestJson<ReservationItemResponse>(`/reservations/${reservationId}`, {
    body: JSON.stringify(payload),
    method: 'PATCH',
  })

  return result.item
}

export async function cancelReservation(reservationId: string) {
  await requestJson<{ ok: true }>(`/reservations/${reservationId}`, {
    method: 'DELETE',
  })
}
