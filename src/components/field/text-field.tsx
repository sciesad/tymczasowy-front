import type { ComponentProps } from 'react'

import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { cn } from '#/lib/utils'

import { FieldError } from './field-error'

type TextFieldProps = Omit<ComponentProps<typeof Input>, 'className'> & {
  error?: string
  helperText?: string
  label: string
}

export function TextField({ error, helperText, id, label, ...props }: TextFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined
  const errorId = error ? `${id}-error` : undefined
  const description = [helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="grid gap-2">
      <Label className="font-semibold text-foreground" htmlFor={id}>
        {label}
      </Label>
      <Input
        {...props}
        aria-describedby={description}
        aria-invalid={Boolean(error)}
        className={cn('h-11 bg-card text-base shadow-none md:text-base', error && 'border-destructive')}
        id={id}
      />
      {helperText ? (
        <p className="text-sm leading-5 text-muted-foreground" id={helperId}>
          {helperText}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  )
}
