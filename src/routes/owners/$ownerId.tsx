import { createFileRoute } from '@tanstack/react-router'

import { OwnerProfilePage } from '#/features/owner-profile'

export const Route = createFileRoute('/owners/$ownerId')({
  component: OwnerProfileRoute,
})

function OwnerProfileRoute() {
  const { ownerId } = Route.useParams()

  return <OwnerProfilePage ownerId={ownerId} />
}
