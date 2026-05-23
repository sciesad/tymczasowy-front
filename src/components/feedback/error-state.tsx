import type { ReactNode } from 'react'

import { Button } from '#/components/ui/button'
import { Panel } from '#/components/layout/panel'

type ErrorStateProps = {
  icon?: ReactNode
  message: string
  onRetry?: () => void
  retryLabel?: string
  title: string
}

export function ErrorState({ icon, message, onRetry, retryLabel = 'Spróbuj ponownie', title }: ErrorStateProps) {
  return (
    <Panel intent="danger">
      {icon ? (
        <div className="flex items-start gap-3">
          {icon}
          <div className="min-w-0">
            <ErrorStateContent message={message} onRetry={onRetry} retryLabel={retryLabel} title={title} />
          </div>
        </div>
      ) : (
        <ErrorStateContent message={message} onRetry={onRetry} retryLabel={retryLabel} title={title} />
      )}
    </Panel>
  )
}

function ErrorStateContent({
  message,
  onRetry,
  retryLabel,
  title,
}: Pick<ErrorStateProps, 'message' | 'onRetry' | 'retryLabel' | 'title'>) {
  return (
    <>
      <h2 className="text-lg font-extrabold tracking-normal text-destructive">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
      {onRetry ? (
        <div className="mt-4">
          <Button size="sm" variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
    </>
  )
}
