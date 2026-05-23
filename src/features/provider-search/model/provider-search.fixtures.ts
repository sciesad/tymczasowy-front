export type OpinionRecord = {
  owner_id: string
  rating: number
}

export const opinionFixtures: OpinionRecord[] = [
  { owner_id: 'user-owner-1', rating: 5 },
  { owner_id: 'user-owner-1', rating: 4.7 },
  { owner_id: 'user-owner-1', rating: 4.8 },
  { owner_id: 'user-owner-2', rating: 4.9 },
  { owner_id: 'user-owner-2', rating: 4.6 },
  { owner_id: 'user-owner-3', rating: 4.8 },
  { owner_id: 'user-owner-3', rating: 5 },
  { owner_id: 'user-owner-3', rating: 4.7 },
]
