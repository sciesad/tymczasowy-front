import { Search } from 'lucide-react'
import type { FormEvent } from 'react'

import { Button } from '#/components/ui/button'
import { Label } from '#/components/ui/label'

type SearchFieldProps = {
  id: string
  label: string
  onChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  placeholder?: string
  submitLabel?: string
  value: string
}

export function SearchField({
  id,
  label,
  onChange,
  onSubmit,
  placeholder = 'Szukaj',
  submitLabel = 'Szukaj',
  value,
}: SearchFieldProps) {
  return (
    <form className="grid gap-3" onSubmit={onSubmit}>
      <Label className="sr-only" htmlFor={id}>
        {label}
      </Label>
      <div className="flex h-12 items-center gap-2 rounded-md border border-input bg-card px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
        <Search aria-hidden="true" className="size-5 text-primary" />
        <input
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          id={id}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          value={value}
        />
      </div>
      <Button type="submit">{submitLabel}</Button>
    </form>
  )
}
