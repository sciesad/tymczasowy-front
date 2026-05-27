export type NavLinkVariant = 'inline' | 'muted' | 'primary'

export const navLinkClass: Record<NavLinkVariant, string> = {
  inline:
    'inline-flex h-11 items-center rounded-md px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  muted:
    'inline-flex h-11 items-center rounded-md px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  primary:
    'inline-flex h-11 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:text-current',
}

export const mobileNavLinkClass: Record<NavLinkVariant, string> = {
  inline: `${navLinkClass.inline} w-full`,
  muted: `${navLinkClass.muted} w-full`,
  primary: `${navLinkClass.primary} w-full justify-center`,
}
