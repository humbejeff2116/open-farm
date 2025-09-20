import { useMemo } from "react";

// Example role + user from auth (replace with Supabase context/session)
export type Role = "admin" | "agent" | "farmer";

export interface AuthContext {
    role: Role;
    userId: string;
}

// Object being checked
export interface Ownership {
    userId?: string | null;
    agentId?: string | null;
}

export const useRBAC = (auth: AuthContext, entity: Ownership) => {
    return useMemo(() => {
        const { role, userId } = auth;

        const canView = true;

        const canEdit =
        role === "admin" ||
        (role === "agent" && entity.agentId === userId) ||
        (role === "farmer" && entity.userId === userId);

        const canDelete = role === "admin"; // only admins can soft-delete
        const canRestore = role === "admin"; // only admins can restore

        return { canView, canEdit, canDelete, canRestore };
    }, [auth, entity]);
}
