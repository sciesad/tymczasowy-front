import type { ReactNode } from 'react'

import { Panel } from '#/components/layout/panel'

type EmptyStateProps = {
  action?: ReactNode
  description: string
  icon: ReactNode
  title: string
}

export function EmptyState({ action, description, icon, title }: EmptyStateProps) {
  return (
    <Panel border="dashed">
      <div className="text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-md bg-secondary text-primary">{icon}</div>
        <h2 className="mt-4 text-xl font-extrabold tracking-normal">{title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </Panel>
  )
}
