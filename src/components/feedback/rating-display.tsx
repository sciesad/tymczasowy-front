import { Star } from 'lucide-react'

type RatingDisplayProps = {
  label: string
}

export function RatingDisplay({ label }: RatingDisplayProps) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground">
      <Star aria-hidden="true" className="size-3.5 fill-chart-3 text-chart-3" />
      {label}
    </span>
  )
}
