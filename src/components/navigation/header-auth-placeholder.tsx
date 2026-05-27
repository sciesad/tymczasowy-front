export function HeaderAuthPlaceholder() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="flex items-center justify-end gap-2"
    >
      <span className="sr-only">Sprawdzanie sesji</span>
      <div className="h-11 w-[4.5rem] animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
      <div className="h-11 w-11 animate-pulse rounded-md bg-muted motion-reduce:animate-none sm:w-24" />
    </div>
  )
}
