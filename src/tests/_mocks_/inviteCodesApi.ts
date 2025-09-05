



export const mockInviteCodes = [
    { id: "1", code: "ABC123", teamName: "Team A", role: "agent", uses: 0, maxUses: 3 },
    { id: "2", code: "XYZ789", teamName: "Team B", role: "farmer", uses: 3, maxUses: 3 },
]

export const inviteCodesApi = {
    list: async () => mockInviteCodes,
    delete: async (id: string) => ({ success: true }),
    restore: async (id: string) => ({ success: true }),
}
