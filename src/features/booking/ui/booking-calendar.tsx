import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'

import { SHORT_WEEKDAY_LABELS } from '../model/booking.constants'
import { daysInMonth, todayIso } from '../lib/availability'
import { formatMonthLabel, isoDateOf, mondayFirstWeekday } from '../lib/booking-format'

type BookingCalendarProps = {
  availableDates: Set<string>
  canGoPrev: boolean
  month: number
  onMonthChange: (delta: number) => void
  onSelectDate: (date: string) => void
  selectedDate: string | null
  year: number
}

type CalendarCell =
  | { kind: 'empty'; key: string }
  | {
      kind: 'day'
      key: string
      day: number
      date: string
      isPast: boolean
      isToday: boolean
      isAvailable: boolean
      isSelected: boolean
    }

function buildCalendarCells({
  availableDates,
  month,
  selectedDate,
  today,
  year,
}: {
  availableDates: Set<string>
  month: number
  selectedDate: string | null
  today: string
  year: number
}): CalendarCell[] {
  const totalDays = daysInMonth(year, month)
  const firstWeekday = mondayFirstWeekday(new Date(year, month - 1, 1))
  const cells: CalendarCell[] = []

  for (let index = 0; index < firstWeekday; index += 1) {
    cells.push({ kind: 'empty', key: `empty-pre-${index}` })
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const date = isoDateOf(year, month, day)
    cells.push({
      date,
      day,
      isAvailable: availableDates.has(date),
      isPast: date < today,
      isSelected: selectedDate === date,
      isToday: date === today,
      key: `day-${date}`,
      kind: 'day',
    })
  }

  const trailing = (7 - (cells.length % 7)) % 7
  for (let index = 0; index < trailing; index += 1) {
    cells.push({ kind: 'empty', key: `empty-post-${index}` })
  }

  return cells
}

export function BookingCalendar({
  availableDates,
  canGoPrev,
  month,
  onMonthChange,
  onSelectDate,
  selectedDate,
  year,
}: BookingCalendarProps) {
  const cells = buildCalendarCells({
    availableDates,
    month,
    selectedDate,
    today: todayIso(),
    year,
  })

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <Button
          aria-label="Poprzedni miesiąc"
          disabled={!canGoPrev}
          onClick={() => onMonthChange(-1)}
          size="sm"
          variant="secondary"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Poprzedni
        </Button>
        <h2
          aria-live="polite"
          className="text-base font-extrabold tracking-normal sm:text-lg"
        >
          {formatMonthLabel(month, year)}
        </h2>
        <Button
          aria-label="Następny miesiąc"
          onClick={() => onMonthChange(1)}
          size="sm"
          variant="secondary"
        >
          Następny
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {SHORT_WEEKDAY_LABELS.map((label) => (
          <span key={label} className="py-1">
            {label}
          </span>
        ))}
      </div>

      <div role="grid" aria-label="Kalendarz dostępności" className="grid grid-cols-7 gap-1.5">
        {cells.map((cell) => {
          if (cell.kind === 'empty') {
            return <span key={cell.key} aria-hidden="true" className="aspect-square" />
          }

          const interactive = cell.isAvailable && !cell.isPast
          const baseClass =
            'relative grid aspect-square place-items-center rounded-md border text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors'

          if (!interactive) {
            return (
              <div
                key={cell.key}
                aria-disabled="true"
                className={cn(
                  baseClass,
                  'cursor-not-allowed border-transparent text-muted-foreground/60',
                  cell.isPast ? 'bg-transparent' : 'bg-muted/40',
                  cell.isToday && 'ring-1 ring-border',
                )}
                role="gridcell"
              >
                {cell.day}
              </div>
            )
          }

          return (
            <button
              key={cell.key}
              aria-label={`${cell.day}, dostępne terminy`}
              aria-pressed={cell.isSelected}
              className={cn(
                baseClass,
                'cursor-pointer',
                cell.isSelected
                  ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent/60',
                cell.isToday && !cell.isSelected && 'ring-1 ring-primary/30',
              )}
              onClick={() => onSelectDate(cell.date)}
              role="gridcell"
              type="button"
            >
              {cell.day}
              {!cell.isSelected ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-primary"
                />
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <LegendDot tone="available" label="Dostępny dzień" />
        <LegendDot tone="selected" label="Wybrany dzień" />
        <LegendDot tone="unavailable" label="Brak terminów" />
      </div>
    </div>
  )
}

function LegendDot({ label, tone }: { label: string; tone: 'available' | 'selected' | 'unavailable' }) {
  const dotClass: Record<typeof tone, string> = {
    available: 'border border-border bg-card',
    selected: 'bg-primary',
    unavailable: 'bg-muted',
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={cn('inline-block size-3 rounded-sm', dotClass[tone])} />
      {label}
    </span>
  )
}
