import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

import type { HeaderNavItem } from './header-nav.types'
import { mobileNavLinkClass } from './nav-link.variants'

type MobileNavMenuProps = {
  items: HeaderNavItem[]
  label?: string
}

export function MobileNavMenu({ items, label = 'Menu nawigacji' }: MobileNavMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const labelId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    function handleCancel() {
      dialog.close()
    }

    dialog.addEventListener('cancel', handleCancel)

    return () => {
      dialog.removeEventListener('cancel', handleCancel)
    }
  }, [])

  if (items.length === 0) {
    return null
  }

  function openMenu() {
    dialogRef.current?.showModal()
  }

  function closeMenu() {
    dialogRef.current?.close()
  }

  return (
    <>
      <Button
        aria-controls={labelId}
        aria-haspopup="dialog"
        className="sm:hidden"
        size="sm"
        type="button"
        variant="secondary"
        onClick={openMenu}
      >
        <Menu aria-hidden="true" className="size-4" />
        <span className="sr-only">{label}</span>
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={labelId}
        className={cn(
          'fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0',
          'backdrop:bg-foreground/30',
          'open:flex open:items-stretch open:justify-end',
        )}
      >
        <button
          aria-label="Zamknij menu"
          className="absolute inset-0 cursor-default"
          type="button"
          onClick={closeMenu}
        />
        <div className="relative z-10 flex h-full w-full max-w-xs flex-col border-l border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold" id={labelId}>
              {label}
            </p>
            <Button size="icon-sm" type="button" variant="ghost" onClick={closeMenu}>
              <X aria-hidden="true" className="size-4" />
              <span className="sr-only">Zamknij</span>
            </Button>
          </div>

          <nav aria-label={label} className="mt-4 grid gap-1">
            {items.map((item) => (
              <Link
                key={`${String(item.to)}-${item.label}`}
                className={mobileNavLinkClass[item.variant ?? 'muted']}
                data-slot="nav-link"
                to={item.to}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  )
}
