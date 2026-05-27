import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

type AppHeaderProps = {
  navigation: ReactNode
  title: string
}

export function AppHeader({ navigation, title }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
      <Link className="text-base font-bold text-foreground" to="/">
        {title}
      </Link>
      <nav
        aria-label="Nawigacja główna"
        className="flex flex-wrap items-center justify-end gap-2 text-sm font-semibold"
      >
        {navigation}
      </nav>
    </header>
  )
}
