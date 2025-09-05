/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "./supabaseApi";

export interface Report {
    id: string;
    title: string;
    description: string;
    type: string
    status: "open" | "resolved" | "dismissed";
    farmerId?: string;
    agentId?: string;
    createdAt: string;
    deletedAt?: string | null;
}

export interface ReportComment {
    id: string;
    reportId: string;
    author: string;
    text: string;
    createdAt: string;
    parentId?: string;
}

// / --- Analytics ---

export type ReportAnalytics = {
    byType: { type: string; count: number }[];
    byStatus: { status: string; count: number }[];
    trends: { week: string; count: number }[];
}

// export async function getReportAnalytics(): Promise<ReportAnalytics> {
//   const { data } = await apiClient.get("/api/reports/analytics");
//   return data;
// }

// --- Filter Presets ---
export type ReportFilterPreset = {
    id: string;
    name: string;
    filters: Record<string, unknown>;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        pageSize: number;
        total: number;
    };
}

export interface ReportAttachment {
    id: string;
    reportId: string;
    url: string;
    filename: string;
    createdAt: string;
}

export const reportsApi = {
    listReports: (params?: {          
        includeDeleted?: boolean; 
        status?: string;
        page?: number;
        limit?: number;
        // sortBy?: "createdAt" | "status";
        // sortOrder?: "asc" | "desc";
        type?: string;
        pageSize?: number;
        sort?: string;
    }) =>
        api.get<{
            data: Report[];
            pagination: { page: number; pageSize: number; total: number };
        }>(`/reports${params ? "?" + new URLSearchParams(params as any) : ""}`),

    getReport: (id: string) => 
        api.get<Report>(`/reports/${id}`),

    deleteReport: (id: string) => 
        api.delete(`/reports/${id}`),

    restoreReport: (id: string) => 
        api.post(`/reports/${id}/restore`, {}),

    updateStatus: (id: string, status: "open" | "resolved" | "dismissed") =>
        api.patch(`/reports/${id}/status`, { status }),

    uploadAttachment: (id: string, file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        return api.post(`/reports/${id}/attachments`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },

    listAttachments: (id: string) => 
        api.get<ReportAttachment[]>(`/reports/${id}/attachments`),

    listComments: (id: string) => 
        api.get<ReportComment[]>(`/reports/${id}/comments`),

    addComment: (id: string, text: string) =>
        api.post<ReportComment>(`/reports/${id}/comments`, { text }),

    updateComment: (reportId: string, commentId: string, text: string) =>
        api.patch(`/reports/${reportId}/comments/${commentId}`, { text }),

    deleteComment: (reportId: string, commentId: string) =>
        api.delete(`/reports/${reportId}/comments/${commentId}`),

    addReaction: (reportId: string, commentId: string, emoji: string) =>
        api.post(`/reports/${reportId}/comments/${commentId}/reactions`, { emoji }),

    removeReaction: (reportId: string, commentId: string, emoji: string) =>
        api.delete(`/reports/${reportId}/comments/${commentId}/reactions/${emoji}`),

    resolveThread: (reportId: string, commentId: string) =>
        api.patch(`/reports/${reportId}/comments/${commentId}/resolve`, {}),

    unresolveThread: (reportId: string, commentId: string) =>
        api.patch(`/reports/${reportId}/comments/${commentId}/unresolve`, {}),

    createFilterPreset: (payload: {name: string; filters: Record<string, any>}) =>
        api.post<ReportFilterPreset>(`/reports-filters`, payload),

    listFilterPresets: () =>
        api.get<ReportFilterPreset[]>(`/reports-filters`),

    deleteFilterPreset: (presetId: string) =>
        api.delete(`/reports-filters/${presetId}`),

    getReportAnalytics: () =>
        api.get<ReportAnalytics>(`/reports/analytics`),

}