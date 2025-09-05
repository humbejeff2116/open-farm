

export const mockAgents = [
  { id: "a1", name: "Agent One", teamName: "Team X", active: true, deletedAt: null },
  { id: "a2", name: "Agent Two", teamName: "Team Y", active: false, deletedAt: "2025-07-20" },
]

export const agentsApi = {
  list: async () => mockAgents,
  delete: async (id: string) => ({ success: true }),
  restore: async (id: string) => ({ success: true }),
}
