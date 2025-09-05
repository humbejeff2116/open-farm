/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "./supabaseApi";


export interface InviteCode {
  id: string;
  code: string;
  role: "admin" | "agent" | "farmer";
  teamName: string | null;
  maxUses: number;
  uses: number;
  active: boolean;
  expiresAt: string | null;
  deletedAt?: string | null;
}





export const inviteCodesApi = {
  list: (params?: {
    includeDeleted?: boolean; 
    role?: string; 
    teamName?: string; 
    sortBy?: "createdAt" | "uses" | "maxUses";
    sortDir?: "asc" | "desc"; 
  }) =>
    api.get<InviteCode[]>(
      `/invite-codes${params ? "?" + new URLSearchParams(params as any) : ""}`
    ),

  get: (id: string) => 
    api.get<InviteCode>(`/invite-codes/${id}`),

  create: (payload: Pick<InviteCode, "teamName" | "role" | "maxUses">) =>
    api.post<InviteCode>(`/invite-codes`, payload),

  update: (id: string, updates: Partial<InviteCode>) =>
    api.patch<InviteCode>(`/invite-codes/${id}`, updates),

  delete: (id: string) => 
    api.delete<{ success: boolean }>(`/invite-codes/${id}`),

  restore: (id: string) => 
    api.patch<InviteCode>(`/invite-codes/${id}/restore`, {}),
}
