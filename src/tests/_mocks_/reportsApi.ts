/* eslint-disable @typescript-eslint/no-explicit-any */
export const mockReports = [
    {
        id: "r1",
        title: "Pest infestation",
        description: "Detected in maize field",
        status: "open",
        farmerId: "f123",
        agentId: "a456",
        createdAt: "2025-08-01T10:00:00Z",
        deletedAt: null,
        reporter: "Farmer Joe",
    },
    {
        id: "r2",
        title: "Soil erosion",
        description: "Field boundary collapsing",
        status: "resolved",
        reporter: "Agent Smith",
        farmerId: "f123",
        agentId: "a456",
        createdAt: "2025-08-01T10:00:00Z",
        deletedAt: null,
    },
]

// tests/dashboard/ReportsDashboard.test.tsx
// import { renderWithClient } from "../utils";
// import { screen, fireEvent, waitFor } from "@testing-library/react";
// import { vi } from "vitest";
// import { ReportsAnalytics } from "@/components/reports/ReportsAnalytics";
// import { FilterBar } from "@/components/reports/FilterBar";


export const mockReport = {
    id: "r1",
    title: "Pest infestation",
    description: "Detected in maize field",
    status: "open",
    farmerId: "f123",
    agentId: "a456",
    createdAt: "2025-08-01T10:00:00Z",
    deletedAt: null,
}

export const mockComments = [
    {
        id: "c1",
        reportId: "r1",
        author: "Admin User",
        text: "First comment",
        createdAt: "2025-08-01T12:00:00Z",
        reactions: [{ emoji: "👍", user: "Agent Smith" }],
        isResolved: false,
        replies: [
            {
                id: "c2",
                reportId: "r1",
                author: "Agent Smith",
                text: "First reply",
                createdAt: "2025-08-01T13:00:00Z",
                parentId: "c1",
            },
            {
                id: "c3",
                reportId: "r1",
                author: "Farmer Joe",
                text: "Second reply",
                createdAt: "2025-08-01T14:00:00Z",
                parentId: "c1",
            },
            {
                id: "c4",
                reportId: "r1",
                author: "Agent Lee",
                text: "Third reply",
                createdAt: "2025-08-01T15:00:00Z",
                parentId: "c1",
            },
        ],
    },
    {
        id: "c2",
        reportId: "r1",
        author: "Agent Smith",
        text: "Follow-up note",
        createdAt: "2025-08-01T14:30:00Z",
        reactions: [{ emoji: "👍", user: "Agent Smith" }],
        isResolved: false,
        replies: [
            {
                id: "c2",
                reportId: "r1",
                author: "Agent Smith",
                text: "First reply",
                createdAt: "2025-08-01T13:00:00Z",
                parentId: "c1",
            },
            {
                id: "c3",
                reportId: "r1",
                author: "Farmer Joe",
                text: "Second reply",
                createdAt: "2025-08-01T14:00:00Z",
                parentId: "c1",
            },
            {
                id: "c4",
                reportId: "r1",
                author: "Agent Lee",
                text: "Third reply",
                createdAt: "2025-08-01T15:00:00Z",
                parentId: "c1",
            },
        ],
    },
]


const mockAttachments = [
    "https://example.com/file1.png", // image
    "https://example.com/file2.pdf", // pdf
    "https://example.com/file3.docx", // doc
    "https://example.com/file4.zip", // generic
];

export const reportsApi = {
    list: async () => mockReports,
    get: async (id: string) => mockReports.find((r) => r.id === id),
    delete: async (id: string) => ({ success: true }),
    restore: async (id: string) => ({ success: true }),
    updateStatus: async () => ({ success: true }),
    uploadAttachment: async () => ({ success: true }),
    addComment: async () => ({ success: true }),
    listComments: async () => mockComments,
    updateComment: async () => ({ success: true }),
    deleteComment: async () => ({ success: true }),
    addReaction: async () => ({ success: true }),
    removeReaction: async () => ({ success: true }),
    listAttachments: async () => mockAttachments,
    exportCsv: async () => new Blob(["csv"], { type: "text/csv" }),
    exportPdf: async () => new Blob(["pdf"], { type: "application/pdf" }),
    exportXlsx: async () => new Blob(["xlsx"], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    resolveThread: async (commentId: string) => ({ success: true }),
    unresolveThread: async (commentId: string) => ({ success: true }),


    listPresets: async () => [
        { id: "p1", name: "Open Disease Reports", filters: { status: "open", type: "disease" } },
    ],
    savePreset: async ({ name, filters }: {name: string; filters: Record<string, any>}) => ({ id: "p2", name, filters }),
    deletePreset: async (id: string) => true,
    analytics: async () => ({
        byType: [
            { type: "disease", count: 5 },
            { type: "soil", count: 2 },
        ],
        byStatus: [
            { status: "open", count: 3 },
            { status: "resolved", count: 4 },
        ],
        trends: [
            { week: "2025-08-01", count: 2 },
            { week: "2025-08-08", count: 5 },
        ],
    }),

}
