import type { ComponentProps, ReactNode } from 'react'

import { Label } from '#/components/ui/label'
import { cn } from '#/lib/utils'

import { FieldError } from './field-error'

type SelectFieldProps = Omit<ComponentProps<'select'>, 'className'> & {
  children: ReactNode
  error?: string
  hint?: string
  label: string
}

export function SelectField({
  children,
  error,
  hint,
  id,
  label,
  ...props
}: SelectFieldProps) {
  const errorId = error ? `${id}-error` : undefined
  const hintId = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="grid gap-2">
      <Label className="font-semibold text-foreground" htmlFor={id}>
        {label}
      </Label>
      <select
        {...props}
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        className={cn(
          'h-11 w-full rounded-md border bg-card px-3 text-base font-medium text-foreground shadow-none outline-none',
          'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted',
          error ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : 'border-input',
        )}
        id={id}
      >
        {children}
      </select>
      {hint ? (
        <p className="text-xs leading-5 text-muted-foreground" id={hintId}>
          {hint}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  )
}
