import { cn } from '#/lib/utils'
import { formatReservationDate } from '#/entities/reservation'

import type { AvailabilityEntry } from '../model/booking.types'

type BookingSlotListProps = {
  entries: AvailabilityEntry[]
  onSelectSlot: (entry: AvailabilityEntry) => void
  selectedDate: string | null
  selectedStartTime: string | null
}

export function BookingSlotList({
  entries,
  onSelectSlot,
  selectedDate,
  selectedStartTime,
}: BookingSlotListProps) {
  if (!selectedDate) {
    return (
      <div className="rounded-md border border-dashed border-border bg-muted/40 p-5 text-center">
        <p className="text-sm font-semibold">Wybierz dzień z kalendarza</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Po wybraniu dnia zobaczysz tu dostępne godziny.
        </p>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-md border border-border bg-muted/50 p-5 text-center">
        <p className="text-sm font-semibold">Brak wolnych godzin w tym dniu</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Sprawdź inny dzień lub kolejny miesiąc.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Wybrany dzień
        </p>
        <p className="text-sm font-bold text-foreground">{formatReservationDate(selectedDate)}</p>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {entries.map((entry) => {
          const isSelected = entry.start_time === selectedStartTime
          return (
            <button
              key={`${entry.date}-${entry.start_time}`}
              aria-pressed={isSelected}
              className={cn(
                'h-11 rounded-md border text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors',
                isSelected
                  ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent/60',
              )}
              onClick={() => onSelectSlot(entry)}
              type="button"
            >
              {entry.start_time}
            </button>
          )
        })}
      </div>
    </div>
  )
}
