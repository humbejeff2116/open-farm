/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "./supabaseApi";


export interface Farmer {
    id: string;
    userId: string;
    agentId: string | null;
    name: string;
    phone: string;
    location: string;
    createdAt: string;
    deletedAt: string | null;
};

const mockFarmers = [
    {
        id: '1',
        userId: '01',
        agentId: '122',
        name: 'Humbe Jeffrey',
        phone: '08011122223',
        location: "Benue",
        createdAt: '02-03-2025',
        deletedAt: null,
    },
    {
        id: '12',
        userId: '001',
        agentId: '1282',
        name: 'Humbe Jeffrey',
        phone: '08011122223',
        location: "Benue",
        createdAt: '02-03-2025',
        deletedAt: null,
    },
    {
        id: '122',
        userId: '081',
        agentId: '122',
        name: 'Humbe Jeffrey',
        phone: '08011122223',
        location: "Benue",
        createdAt: '02-03-2025',
        deletedAt: null,
    }
]

export const farmersApi = {
    list: (params?: { page?: number; pageSize?: number; q?: string; sort?:string; includeDeleted?: boolean }) =>
        api.get<Farmer[]>(`/farmers${params ? "?" + new URLSearchParams(params as any) : ""}`),

    get: (id: string) => 
        api.get<Farmer>(`/farmers/${id}`),

    update: (id: string, updates: Partial<Pick<Farmer, "name" | "phone" | "location">>) =>
        api.patch<Farmer>(`/farmers/${id}`, updates),

    delete: (id: string) => 
        api.delete<{ success: boolean }>(`/farmers/${id}`),

    restore: (id: string) => 
        api.patch<Farmer>(`/farmers/${id}/restore`, {}),
};
