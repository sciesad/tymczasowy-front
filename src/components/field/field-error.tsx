type FieldErrorProps = {
  id?: string
  message?: string
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null
  }

  return (
    <p className="text-sm font-medium leading-5 text-destructive" id={id}>
      {message}
    </p>
  )
}
