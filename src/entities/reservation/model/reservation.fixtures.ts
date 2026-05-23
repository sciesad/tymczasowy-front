import type { Reservation } from './reservation.types'

/**
 * Seed reservations so the calendar has realistic busy slots and the future
 * reservation-management feature has data to display. Dates use ISO format and
 * are computed at module load against the current day so demos always show
 * upcoming and past entries.
 */
function offsetDate(daysFromToday: number) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + daysFromToday)
  return date.toISOString().slice(0, 10)
}

export const reservationFixtures: Reservation[] = [
  {
    id: 'reservation-seed-1',
    service_id: 'service-haircut-1',
    owner_id: 'user-owner-1',
    user_id: 'user-normal-1',
    date: offsetDate(2),
    start_time: '10:00',
    end_time: '11:00',
    status: 'accepted',
    created_at: offsetDate(-5),
  },
  {
    id: 'reservation-seed-2',
    service_id: 'service-color-1',
    owner_id: 'user-owner-1',
    user_id: 'user-normal-1',
    date: offsetDate(2),
    start_time: '13:00',
    end_time: '15:00',
    status: 'to-accept',
    created_at: offsetDate(-2),
  },
  {
    id: 'reservation-seed-3',
    service_id: 'service-haircut-1',
    owner_id: 'user-owner-1',
    user_id: 'user-normal-1',
    date: offsetDate(5),
    start_time: '11:30',
    end_time: '12:30',
    status: 'accepted',
    created_at: offsetDate(-1),
  },
  {
    id: 'reservation-seed-4',
    service_id: 'service-barber-2',
    owner_id: 'user-owner-2',
    user_id: 'user-normal-1',
    date: offsetDate(-12),
    start_time: '12:00',
    end_time: '12:30',
    status: 'done',
    created_at: offsetDate(-20),
  },
]
