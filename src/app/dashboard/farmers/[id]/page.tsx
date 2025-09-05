"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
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

export default function FarmerDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data, isLoading, refetch } = useQuery({
        queryKey: ["farmer", id],
        queryFn: () => farmersApi.get(id),
    });



    if (isLoading) return <p>Loading...</p>;
    if (!data) return <p>Farmer not found</p>;

    return (
        <div className="p-6">
        <Card className="bg-[rgb(var(--color-card))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))] max-w-md">
            <CardHeader>
            <CardTitle>Farmer Details</CardTitle>
            </CardHeader>
            <CardContent>
                <FarmerWrapper 
                idParams={id} 
                farmer={data}
                refetch={refetch}
                />
            </CardContent>
        </Card>
        </div>
    )
}

interface FarmerProps {
    idParams: string
    farmer: Farmer
    refetch: () => void
}

function FarmerWrapper({
    idParams:id,
    farmer,
    refetch
}: FarmerProps) {
    const authUser = useAuth();
    const rbac = useRBAC(authUser, { userId: id, agentId: farmer.agentId });
    const [form, setForm] = useState({ name: "", phone: "", location: "" });
    const router = useRouter();
    const queryClient = useQueryClient();

    useEffect(() => {
        if (farmer) setForm({ name: farmer.name, phone: farmer.phone, location: farmer.location });
    }, [farmer]);

    const mutation = useMutation({
        mutationFn: (updates: typeof form) => farmersApi.update(id, updates),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["farmers"] });
            router.push("/dashboard/farmers");
        },
    });

    return (
        <div className="space-y-4">
        <Input
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        placeholder="Name"
        disabled={!rbac.canEdit}
        className="bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]"
        />
        <Input
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        placeholder="Phone"
        disabled={!rbac.canEdit}
        className="bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]"
        />
        <Input
        value={form.location}
        onChange={(e) => setForm({ ...form, location: e.target.value })}
        placeholder="Location"
        disabled={!rbac.canEdit}
        className="bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]"
        />

            <div className="flex gap-2">
            {rbac.canEdit && (
                <Button 
                onClick={() => mutation.mutate(form)}
                disabled={mutation.isPending}
                >
                    Save
                </Button>
            )}
            <Button variant="secondary" onClick={() => router.back()}>
                Back
            </Button>

            <SoftDeleteControls
                isDeleted={!!farmer.deletedAt}
                canDelete={rbac.canDelete}
                canRestore={rbac.canRestore}
                onDelete={() => farmersApi.delete(id).then(() => {
                    queryClient.invalidateQueries({ queryKey: ["farmers"] });
                    refetch();
                    // router.push("/dashboard/farmers");
                })}
                onRestore={() => farmersApi.restore(id).then(() => {
                    queryClient.invalidateQueries({ queryKey: ["farmers"] });
                    refetch()
                })}
            />
            </div>
        </div>
    )
}