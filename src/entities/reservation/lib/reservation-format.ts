import type { Reservation, ReservationStatus } from '../model/reservation.types'

const POLISH_WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'] as const

const POLISH_MONTHS = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
] as const

export const POLISH_MONTH_NAMES = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
] as const

const statusLabel: Record<ReservationStatus, string> = {
  'to-accept': 'Do akceptacji',
  accepted: 'Zaakceptowana',
  done: 'Zakończona',
}

export function reservationStatusLabel(status: ReservationStatus) {
  return statusLabel[status]
}

export function formatReservationDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  const weekday = POLISH_WEEKDAYS[parsed.getDay()]
  const monthName = POLISH_MONTHS[parsed.getMonth()]
  return `${weekday}, ${parsed.getDate()} ${monthName} ${parsed.getFullYear()}`
}

export function formatShortReservationDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  const monthName = POLISH_MONTHS[parsed.getMonth()]
  return `${parsed.getDate()} ${monthName} ${parsed.getFullYear()}`
}

export function formatTimeRange(startTime: string, endTime: string) {
  return `${startTime} – ${endTime}`
}

export function reservationStatusTone(status: ReservationStatus): 'neutral' | 'primary' | 'danger' {
  if (status === 'to-accept') {
    return 'danger'
  }

  if (status === 'accepted') {
    return 'primary'
  }

  return 'neutral'
}

export function isUpcomingReservation(
  reservation: Pick<Reservation, 'date' | 'status'>,
  today = new Date(),
) {
  if (reservation.status === 'done') {
    return false
  }

  const [year, month, day] = reservation.date.split('-').map(Number)
  const reservationDate = new Date(year, month - 1, day)
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return reservationDate >= todayDate
}
