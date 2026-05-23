import type { WorkingDay } from '#/features/auth/model/auth.types'
import type { Reservation } from '#/entities/reservation'

import { SLOT_STEP_MINUTES, WORKING_DAY_BY_WEEKDAY } from '../model/booking.constants'
import type { AvailabilityEntry } from '../model/booking.types'

type WorkingHours = {
  startMinutes: number
  endMinutes: number
}

function parseTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/u.exec(value.trim())
  if (!match) {
    return null
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59) {
    return null
  }

  return hours * 60 + minutes
}

export function parseWorkingHoursRange(range: string): WorkingHours | null {
  const [rawStart, rawEnd] = range.split('-')
  if (!rawStart || !rawEnd) {
    return null
  }

  const startMinutes = parseTime(rawStart)
  const endMinutes = parseTime(rawEnd)
  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes) {
    return null
  }

  return { startMinutes, endMinutes }
}

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function isoDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`
}

export function todayIso(now = new Date()) {
  return isoDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function nowMinutes(now = new Date()) {
  return now.getHours() * 60 + now.getMinutes()
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate()
}

export function workingDayForDate(date: Date): WorkingDay {
  return WORKING_DAY_BY_WEEKDAY[date.getDay()]
}

/**
 * Resolve the year that month_number refers to when only a month is passed.
 * If the requested month is earlier than the current month, treat it as the
 * next calendar year so navigation only ever moves forward.
 */
export function resolveCalendarYear(monthNumber: number, now = new Date()): number {
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  return monthNumber >= currentMonth ? currentYear : currentYear + 1
}

type BuildAvailabilityArgs = {
  serviceId: string
  ownerId: string
  serviceDurationMinutes: number
  workingDays: WorkingDay[]
  workingHoursRange: string
  month: number
  year: number
  reservations: Pick<Reservation, 'date' | 'end_time' | 'owner_id' | 'start_time' | 'status'>[]
  now?: Date
}

/**
 * Derive open booking slots for a single (owner, service, month) by walking
 * each day of the month, intersecting working days/hours with the service
 * duration, and dropping any slot that overlaps an existing reservation.
 *
 * Busy slots are never returned. Past slots in the current day are also
 * dropped so the UI never offers a time that is already gone.
 */
export function buildAvailability({
  serviceId,
  ownerId,
  serviceDurationMinutes,
  workingDays,
  workingHoursRange,
  month,
  year,
  reservations,
  now = new Date(),
}: BuildAvailabilityArgs): AvailabilityEntry[] {
  const hours = parseWorkingHoursRange(workingHoursRange)
  if (!hours || serviceDurationMinutes <= 0) {
    return []
  }

  const workingSet = new Set(workingDays)
  const totalDays = daysInMonth(year, month)
  const today = todayIso(now)
  const currentMinutes = nowMinutes(now)

  const conflictsByDate = new Map<string, Array<{ start: number; end: number }>>()
  reservations.forEach((reservation) => {
    if (reservation.owner_id !== ownerId) {
      return
    }
    if (reservation.status === 'done') {
      return
    }

    const start = parseTime(reservation.start_time)
    const end = parseTime(reservation.end_time)
    if (start === null || end === null) {
      return
    }

    const existing = conflictsByDate.get(reservation.date) ?? []
    existing.push({ start, end })
    conflictsByDate.set(reservation.date, existing)
  })

  const entries: AvailabilityEntry[] = []

  for (let day = 1; day <= totalDays; day += 1) {
    const date = new Date(year, month - 1, day)
    if (!workingSet.has(workingDayForDate(date))) {
      continue
    }

    const dateIso = isoDate(year, month, day)
    if (dateIso < today) {
      continue
    }

    const conflicts = conflictsByDate.get(dateIso) ?? []
    const lastStart = hours.endMinutes - serviceDurationMinutes

    for (let start = hours.startMinutes; start <= lastStart; start += SLOT_STEP_MINUTES) {
      const end = start + serviceDurationMinutes

      if (dateIso === today && start <= currentMinutes) {
        continue
      }

      const overlaps = conflicts.some((conflict) => start < conflict.end && end > conflict.start)
      if (overlaps) {
        continue
      }

      entries.push({
        service_id: serviceId,
        owner_id: ownerId,
        date: dateIso,
        start_time: formatMinutes(start),
        end_time: formatMinutes(end),
      })
    }
  }

  return entries
}

export function computeEndTime(startTime: string, durationMinutes: number): string {
  const start = parseTime(startTime)
  if (start === null) {
    return startTime
  }
  return formatMinutes(start + durationMinutes)
}

export function timeToMinutes(value: string): number | null {
  return parseTime(value)
}

export function minutesToTime(value: number): string {
  return formatMinutes(value)
}
