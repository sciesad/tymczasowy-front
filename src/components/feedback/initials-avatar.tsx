type InitialsAvatarProps = {
  initials: string
  size?: 'md' | 'sm'
}

const sizeClass = {
  md: 'size-12 text-sm',
  sm: 'size-10 text-xs',
} as const

export function InitialsAvatar({ initials, size = 'md' }: InitialsAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-md bg-secondary font-extrabold text-primary ${sizeClass[size]}`}
    >
      {initials}
    </div>
  )
}
