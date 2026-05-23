import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

type AppHeaderProps = {
  navigation: ReactNode
  title: string
}

export function AppHeader({ navigation, title }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
      <Link className="grid gap-0.5" to="/">
        <span className="text-sm font-semibold text-primary">Booksy Clone</span>
        <span className="text-base font-bold">{title}</span>
      </Link>
      <nav className="flex items-center gap-2 text-sm font-semibold">{navigation}</nav>
    </header>
  )
}
