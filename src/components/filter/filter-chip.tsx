import { cn } from '#/lib/utils'

type FilterChipProps = {
  active: boolean
  label: string
  onClick: () => void
}

export function FilterChip({ active, label, onClick }: FilterChipProps) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        'h-11 shrink-0 snap-start rounded-md border px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        active
          ? 'border-primary bg-accent text-accent-foreground'
          : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-secondary-foreground',
      )}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  )
}
