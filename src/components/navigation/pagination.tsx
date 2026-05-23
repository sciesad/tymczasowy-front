import { ArrowLeft, ArrowRight } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Panel } from '#/components/layout/panel'

type PaginationProps = {
  ariaLabel?: string
  nextLabel?: string
  onNext: () => void
  onPrevious: () => void
  page: number
  previousLabel?: string
  totalPages: number
}

export function Pagination({
  ariaLabel = 'Paginacja',
  nextLabel = 'Następna',
  onNext,
  onPrevious,
  page,
  previousLabel = 'Poprzednia',
  totalPages,
}: PaginationProps) {
  return (
    <Panel aria-label={ariaLabel} element="nav" padding="sm">
      <div className="flex items-center justify-between gap-3">
        <Button disabled={page <= 1} size="sm" variant="secondary" onClick={onPrevious}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          {previousLabel}
        </Button>
        <span className="text-sm font-semibold text-muted-foreground">
          {page} / {totalPages}
        </span>
        <Button disabled={page >= totalPages} size="sm" variant="secondary" onClick={onNext}>
          {nextLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </Panel>
  )
}
