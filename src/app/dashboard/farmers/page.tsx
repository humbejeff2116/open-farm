"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Farmer, farmersApi } from "@/user.interface/_core/services/api/farmersApi";
import { useRBAC } from "@/user.interface/_core/hooks/useRBAC";
import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";


// Simulate role + userId from auth context (replace with Supabase session)
const useAuth = () => ({
    role: "agent" as "admin" | "agent" | "farmer",
    userId: "agent1",
});

export default function FarmersPage() {
    const { role, userId } = useAuth();
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [sortField, setSortField] = useState<keyof Farmer>("name");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [includeDeleted, setIncludeDeleted] = useState(false);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["farmers", { search, page, sortField, sortOrder, includeDeleted }],
        queryFn: () =>
        farmersApi.list({
            q: search,
            page,
            pageSize,
            sort: `${sortField}:${sortOrder}`,
            includeDeleted,
        }),
    });

    const toggleSort = (field: keyof Farmer) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    return (
        <div className="p-6 space-y-6 bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] min-h-screen">
        <Card className="bg-[rgb(var(--color-card))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]">
            <CardHeader>
            <CardTitle>Farmers</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="flex items-center gap-2 mb-4">
                <Input
                placeholder="Search farmers..."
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
                        Show deleted farmers
                    </label>

                <table className="w-full text-sm border-collapse border border-[rgb(var(--color-border))]">
                    <thead className="bg-[rgb(var(--color-card))]">
                    <tr>
                        <th
                        onClick={() => toggleSort("name")}
                        className="cursor-pointer border border-[rgb(var(--color-border))] p-2"
                        >
                        Name {sortField === "name" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
                        </th>
                        <th
                        onClick={() => toggleSort("phone")}
                        className="cursor-pointer border border-[rgb(var(--color-border))] p-2"
                        >
                        Phone {sortField === "phone" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
                        </th>
                        <th
                        onClick={() => toggleSort("location")}
                        className="cursor-pointer border border-[rgb(var(--color-border))] p-2"
                        >
                        Location {sortField === "location" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
                        </th>
                        <th className="border border-[rgb(var(--color-border))] p-2">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.map((farmer) => 
                        <FarmerWrapper 
                        key={farmer.id}
                        farmer={farmer}
                        refetch={refetch}
                        />
                    )}
                    </tbody>
                </table>

                {/* Pagination */}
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


interface FarmerProps {
    farmer: Farmer
    refetch: () => void
}

function FarmerWrapper({
    farmer,
    refetch
}: FarmerProps) {
    const auth = useAuth();
    const rbac = useRBAC(auth, { userId: farmer.userId, agentId: farmer.agentId });

    return (
        <tr
        className="hover:bg-[rgb(var(--color-bg))]/70"
        >
        <td className="border border-[rgb(var(--color-border))] p-2">
            {farmer.name}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
            {farmer.phone}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2">
            {farmer.location}
        </td>
        <td className="border border-[rgb(var(--color-border))] p-2 space-x-2">
            <Button
            size="sm"
            variant="secondary"
            onClick={() =>
                (window.location.href = `/dashboard/farmers/${farmer.id}`)
            }
            >
            View
            </Button>
            <SoftDeleteControls
                isDeleted={!!farmer.deletedAt}
                canDelete={rbac.canDelete}
                canRestore={rbac.canRestore}
                onDelete={() => farmersApi.delete(farmer.id).then(() => refetch())}
                onRestore={() => farmersApi.restore(farmer.id).then(() => refetch())}
            />
        </td>
        </tr>
    )
}