"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Agent, agentsApi } from "@/user.interface/_core/services/api/agentsApi";
import { useRBAC } from "@/user.interface/_core/hooks/useRBAC";
import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";

// Simulated role from auth (replace with Supabase session later)
const useAuth = () => ({
    role: "agent" as "admin" | "agent" | "farmer",
    userId: "agent1",
});

export default function AgentsPage() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [includeDeleted, setIncludeDeleted] = useState(false);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["agents", { search, page, includeDeleted }],
        queryFn: () => agentsApi.list({ includeDeleted }),
    });

    return (
        <div className="p-6 space-y-6 bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] min-h-screen">
        <Card className="bg-[rgb(var(--color-card))] border border-[rgb(var(--color-border))]">
            <CardHeader>
            <CardTitle>Agents</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="flex items-center gap-2 mb-4">
                <Input
                placeholder="Search agents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]"
                />
                <Button onClick={() => refetch()}>Search</Button>
            </div>

            {isLoading && <p>Loading...</p>}
            {!isLoading && data && (
                <div>
                <label className="flex items-center gap-2 mb-2">
                <input
                    type="checkbox"
                    checked={includeDeleted}
                    onChange={(e) => setIncludeDeleted(e.target.checked)}
                />
                Show deleted agents
                </label>
                <table className="w-full text-sm border-collapse border border-[rgb(var(--color-border))]">
                    <thead className="bg-[rgb(var(--color-card))]">
                    <tr>
                        <th className="border border-[rgb(var(--color-border))] p-2">Name</th>
                        <th className="border border-[rgb(var(--color-border))] p-2">Team</th>
                        <th className="border border-[rgb(var(--color-border))] p-2">Active</th>
                        <th className="border border-[rgb(var(--color-border))] p-2">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.map((agent) => 
                        <AgentWrapper 
                        key={agent.id} 
                        agent={agent}
                        refetch={refetch}
                        /> 
                    )}
                    </tbody>
                </table>

                <div className="flex justify-between items-center mt-4">
                    <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                    Previous
                    </Button>
                    <span>Page {page}</span>
                    <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setPage((p) => p + 1)}
                    >
                    Next
                    </Button>
                </div>
                </div>
            )}
            </CardContent>
        </Card>
        </div>
    )
}

interface AgentProps {
    agent: Agent
    refetch: ()=> void
}

function AgentWrapper({
    agent,
    refetch
}: AgentProps) {
    // TODO... get role from subabase auth
    const authUser = useAuth();
    const rbac = useRBAC(authUser, { userId: agent.id }); // adjust mapping
    
    return (
        <tr
        key={agent.id}
        className={`hover:bg-[rgb(var(--color-bg))]/70 ${
            agent.deletedAt ? "opacity-50 line-through" : ""
        }`}
        >
        <td className="border border-[rgb(var(--color-border))] p-2">
            {agent.name}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
            {agent.teamName}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
            {agent.active ? "✅" : "❌"}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2 space-x-2">
            <Button
            size="sm"
            variant="secondary"
            onClick={() =>
                (window.location.href = `/dashboard/agents/${agent.id}`)
            }
            >
            View
            </Button>

            <SoftDeleteControls
            isDeleted={!!agent.deletedAt}
            canDelete={rbac.canDelete}
            canRestore={rbac.canRestore}
            onDelete={() => agentsApi.delete(agent.id).then(() => refetch())}
            onRestore={() => agentsApi.restore(agent.id).then(() => refetch())}
            />
        </td>
        </tr>
    )
}
