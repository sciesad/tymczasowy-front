import type { ReactNode } from 'react'

import { Button } from '#/components/ui/button'

type ListSummaryProps = {
  action?: ReactNode
  onResetPage?: () => void
  resetPageLabel?: string
  showResetPage?: boolean
  summary: string | null
}

export function ListSummary({
  action,
  onResetPage,
  resetPageLabel = 'Pierwsza strona',
  showResetPage = false,
  summary,
}: ListSummaryProps) {
  if (!summary && !showResetPage && !action) {
    return null
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      {summary ? (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {summary}
        </p>
      ) : (
        <span />
      )}
      <div className="flex flex-wrap items-center gap-2">
        {showResetPage && onResetPage ? (
          <Button size="sm" variant="secondary" onClick={onResetPage}>
            {resetPageLabel}
          </Button>
        ) : null}
        {action}
      </div>
    </div>
  )
}
