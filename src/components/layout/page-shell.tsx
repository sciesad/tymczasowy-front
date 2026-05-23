import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

type PageShellLayout = 'default' | 'stack'

type PageShellProps = {
  children: ReactNode
  header?: ReactNode
  layout?: PageShellLayout
}

export function PageShell({ children, header, layout = 'default' }: PageShellProps) {
  return (
    <main className="min-h-dvh bg-background px-4 py-5 text-foreground sm:px-6 lg:px-8">
      <div
        className={cn(
          'mx-auto w-full max-w-6xl',
          layout === 'stack' ? 'flex min-h-[calc(100dvh-2.5rem)] flex-col gap-6' : 'grid gap-5',
        )}
      >
        {header}
        {children}
      </div>
    </main>
  )
}
