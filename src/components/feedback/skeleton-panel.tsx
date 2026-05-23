import { Skeleton } from '#/components/ui/skeleton'
import { Panel } from '#/components/layout/panel'

export function SkeletonPanel() {
  return (
    <Panel>
      <Skeleton className="h-4 w-24 bg-muted" />
      <Skeleton className="mt-4 h-8 w-2/3 bg-muted" />
      <Skeleton className="mt-3 h-4 w-full bg-muted" />
      <Skeleton className="mt-2 h-4 w-4/5 bg-muted" />
    </Panel>
  )
}

export function SkeletonResultCard() {
  return (
    <Panel padding="sm">
      <div className="flex gap-3">
        <Skeleton className="size-12 bg-muted" />
        <div className="flex-1">
          <Skeleton className="h-4 w-32 bg-muted" />
          <Skeleton className="mt-3 h-6 w-56 bg-muted" />
          <Skeleton className="mt-3 h-4 w-44 bg-muted" />
        </div>
      </div>
      <Skeleton className="mt-4 h-20 bg-muted" />
    </Panel>
  )
}
