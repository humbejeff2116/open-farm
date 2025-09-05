/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "./supabaseApi";



export interface Agent {
    id: string;
    userId: string;
    name: string;
    teamName: string;
    active: boolean;
    deletedAt?: string | null;
};

export const agentsApi = {
    list: (params?: { page?: number; pageSize?: number; q?: string; sort?:string; includeDeleted?: boolean }) => 
        api.get<Agent[]>(`/agents${params ? "?" + new URLSearchParams(params as any) : ""}`),

    get: (id: string) => 
        api.get<Agent>(`/agents/${id}`),

    update: (id: string, updates: Partial<Pick<Agent, "name" | "teamName" | "active">>) =>
        api.patch<Agent>(`/agents/${id}`, updates),

    delete: (id: string) => 
        api.delete<{ success: boolean }>(`/agents/${id}`),

    restore: (id: string) => 
        api.patch<Agent>(`/agents/${id}/restore`, {}),
}
