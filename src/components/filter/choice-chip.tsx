import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

type ChoiceChipProps = {
  checked: boolean
  icon?: ReactNode
  label: string
  onClick: () => void
}

export function ChoiceChip({ checked, icon, label, onClick }: ChoiceChipProps) {
  return (
    <button
      aria-checked={checked}
      className={cn(
        'flex h-12 items-center justify-center gap-2 rounded-md border text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        checked
          ? 'border-primary bg-accent text-accent-foreground'
          : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-secondary-foreground',
      )}
      onClick={onClick}
      role="radio"
      type="button"
    >
      {icon}
      {label}
    </button>
  )
}
