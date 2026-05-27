import type { ReactNode } from 'react'

import { Alert, AlertDescription } from '#/components/ui/alert'
import { cn } from '#/lib/utils'

type FormMessageTone = 'danger' | 'success'

type FormMessageProps = {
  children: ReactNode
  tone: FormMessageTone
}

const toneClass: Record<FormMessageTone, string> = {
  danger: 'border-destructive/25 bg-destructive/10 text-destructive',
  success: 'border-primary/20 bg-accent text-accent-foreground',
}

export function FormMessage({ children, tone }: FormMessageProps) {
  return (
    <Alert
      className={cn(
        'grid-cols-[1fr] rounded-md px-3 py-2 font-semibold',
        toneClass[tone],
      )}
      variant={tone === 'danger' ? 'destructive' : 'default'}
    >
      <AlertDescription className="col-start-1 text-sm">{children}</AlertDescription>
    </Alert>
  )
}
