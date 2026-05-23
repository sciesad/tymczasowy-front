import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'

type PanelElement = 'article' | 'aside' | 'div' | 'form' | 'nav' | 'section'

type PanelPadding = 'md' | 'sm'
type PanelBorder = 'dashed' | 'solid'
type PanelIntent = 'danger' | 'default'

type PanelProps = {
  border?: PanelBorder
  children: ReactNode
  element?: PanelElement
  intent?: PanelIntent
  padding?: PanelPadding
} & Omit<ComponentProps<'div'>, 'className'>

const paddingClass: Record<PanelPadding, string> = {
  md: 'p-5',
  sm: 'p-4',
}

export function Panel({
  border = 'solid',
  children,
  element: Element = 'section',
  intent = 'default',
  padding = 'md',
  ...props
}: PanelProps) {
  return (
    <Element
      {...props}
      className={cn(
        'rounded-lg border border-border bg-card text-card-foreground shadow-sm',
        paddingClass[padding],
        border === 'dashed' && 'border-dashed',
        intent === 'danger' && 'border-destructive/25',
      )}
    >
      {children}
    </Element>
  )
}
