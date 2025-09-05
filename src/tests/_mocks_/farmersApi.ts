

export const mockFarmers = [
    { id: "f1", name: "Alice", location: "Lagos", crops: "Maize", deletedAt: null },
    { id: "f2", name: "Bob", location: "Abuja", crops: "Cassava", deletedAt: "2025-08-01" },
]

export const farmersApi = {
    list: async () => mockFarmers,
    delete: async (id: string) => ({ success: true }),
    restore: async (id: string) => ({ success: true }),
}
