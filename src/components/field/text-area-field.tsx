import type { ComponentProps } from 'react'

import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'
import { cn } from '#/lib/utils'

import { FieldError } from './field-error'

type TextAreaFieldProps = Omit<ComponentProps<typeof Textarea>, 'className'> & {
  error?: string
  label: string
}

export function TextAreaField({ error, id, label, ...props }: TextAreaFieldProps) {
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className="grid gap-2">
      <Label className="font-semibold text-foreground" htmlFor={id}>
        {label}
      </Label>
      <Textarea
        {...props}
        aria-describedby={errorId}
        aria-invalid={Boolean(error)}
        className={cn(
          'min-h-28 resize-y bg-card text-base leading-6 shadow-none md:text-base',
          error && 'border-destructive',
        )}
        id={id}
      />
      <FieldError id={errorId} message={error} />
    </div>
  )
}
