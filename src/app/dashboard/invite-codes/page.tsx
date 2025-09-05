/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InviteCode, inviteCodesApi } from "@/user.interface/_core/services/api/inviteCodesApi";
import { useRBAC } from "@/user.interface/_core/hooks/useRBAC";
import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";
import { CopyButton } from "@/user.interface/_core/components/core/buttons/copyButtons";


// Simulated role from auth (replace with Supabase session later)
const useAuth = () => ({
    role: "admin" as const,
    userId: "system",
});

export default function InviteCodesPage() {
    const auth = useAuth();
    const [includeDeleted, setIncludeDeleted] = useState(false);
    const [roleFilter, setRoleFilter] = useState<string>("");
    const [teamFilter, setTeamFilter] = useState<string>("");
    const [sortBy, setSortBy] = useState<"createdAt" | "uses" | "maxUses">("createdAt");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["inviteCodes", { includeDeleted, roleFilter, teamFilter, sortBy, sortDir }],
        queryFn: () =>
            inviteCodesApi.list({
                includeDeleted,
                role: roleFilter || undefined,
                teamName: teamFilter || undefined,
                sortBy,
                sortDir,
            }),
    });

    return (
        <div className="p-6 bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] min-h-screen">
        <Card className="bg-[rgb(var(--color-card))] border border-[rgb(var(--color-border))]">
            <CardHeader>
            <CardTitle>Invite Codes</CardTitle>
            </CardHeader>
            <CardContent>
            <label className="flex items-center gap-2 mb-4">
                <input
                type="checkbox"
                checked={includeDeleted}
                onChange={(e) => setIncludeDeleted(e.target.checked)}
                />
                Show deleted invite codes
            </label>

            {isLoading && <p>Loading...</p>}
            {!isLoading && data && (
                <>
                {auth.role === "admin" && (
                    <Button
                        className="mb-4"
                        onClick={() => (window.location.href = "/dashboard/invite-codes/new")}
                    >
                        + New Invite Code
                    </Button>
                )}
                {/* Sort begins */}
                <div className="flex flex-wrap gap-4 mb-4">
                <label className="flex items-center gap-2">
                    <input
                    type="checkbox"
                    checked={includeDeleted}
                    onChange={(e) => setIncludeDeleted(e.target.checked)}
                    />
                    Show deleted
                </label>

                <div>
                    <label className="block text-xs mb-1">Role</label>
                    <select
                    title="Role"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                    >
                    <option value="">All</option>
                    <option value="admin">Admin</option>
                    <option value="agent">Agent</option>
                    <option value="farmer">Farmer</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs mb-1">Team</label>
                    <input
                    type="text"
                    placeholder="Search team..."
                    value={teamFilter}
                    onChange={(e) => setTeamFilter(e.target.value)}
                    className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                    />
                </div>

                <div>
                    <label className="block text-xs mb-1">Sort By</label>
                    <select
                    title="Sort By"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                    >
                    <option value="createdAt">Created At</option>
                    <option value="uses">Uses</option>
                    <option value="maxUses">Max Uses</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs mb-1">Order</label>
                    <select
                    title="Sort Order By"
                    value={sortDir}
                    onChange={(e) => setSortDir(e.target.value as any)}
                    className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                    >
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                    </select>
                </div>
                </div>
                {/* table begins */}
                <table className="w-full text-sm border-collapse border border-[rgb(var(--color-border))]">
                <thead className="bg-[rgb(var(--color-card))]">
                    <tr>
                    <th className="border border-[rgb(var(--color-border))] p-2">Code</th>
                    <th className="border border-[rgb(var(--color-border))] p-2">Team</th>
                    <th className="border border-[rgb(var(--color-border))] p-2">Role</th>
                    <th className="border border-[rgb(var(--color-border))] p-2">Uses</th>
                    <th className="border border-[rgb(var(--color-border))] p-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                {data.map((invite) =>
                    <InviteCodeWrapper 
                    key={invite.id}
                    invite={invite}
                    refetch={refetch}
                    /> 
                )}
                </tbody>
                </table>
                </>
            )}
            </CardContent>
        </Card>
        </div>
    )
}

interface InviteCodeWrapperProps {
    invite: InviteCode
    refetch: () => void
}

function InviteCodeWrapper({
    invite,
    refetch
}: InviteCodeWrapperProps) {
    const auth = useAuth();
    const rbac = useRBAC(auth, {});

    return (
        <tr
        key={invite.id}
        className={`hover:bg-[rgb(var(--color-bg))]/70 ${
            invite.deletedAt ? "opacity-50 line-through" : ""
        }`}
        >
        <td className="border border-[rgb(var(--color-border))] p-2 flex items-center gap-2">
            <span>{invite.code}</span>
            <CopyButton text={invite.code} />
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
            {invite.teamName}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
            {invite.role}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
        {invite.uses}/{invite.maxUses}
        {invite.uses >= invite.maxUses && (
            <span className="ml-2 px-2 py-1 text-xs rounded bg-[rgb(var(--color-danger))]/20 text-[rgb(var(--color-danger))]">
            Exhausted
            </span>
        )}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2 space-x-2">
            <Button
            size="sm"
            variant="secondary"
            onClick={() =>
                (window.location.href = `/dashboard/invite-codes/${invite.id}`)
            }
            >
                View
            </Button>
            <SoftDeleteControls
            isDeleted={!!invite.deletedAt}
            canDelete={rbac.canDelete}
            canRestore={rbac.canRestore}
            onDelete={() => inviteCodesApi.delete(invite.id).then(() => refetch())}
            onRestore={() => inviteCodesApi.restore(invite.id).then(() => refetch())}
            />
        </td>
        </tr>
    )
}