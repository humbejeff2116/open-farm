"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { inviteCodesApi } from "@/user.interface/_core/services/api/inviteCodesApi";

const useAuth = () => ({ 
    role: "admin" as const, 
    userId: "system" 
});

export default function InviteCodeCreatePage() {
    const auth = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();

    const [form, setForm] = useState({
        teamName: "",
        role: "agent" as "admin" | "agent" | "farmer",
        maxUses: 1,
    });

    const mutation = useMutation({
        mutationFn: () => inviteCodesApi.create(form),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["inviteCodes"] });
            router.push("/dashboard/invite-codes");
        },
    });

    if (auth.role !== "admin") {
        return <p>Only admins can create invite codes.</p>;
    }

    return (
        <div className="p-6">
        <Card className="bg-[rgb(var(--color-card))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))] max-w-md">
            <CardHeader>
            <CardTitle>Create Invite Code</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="space-y-4">
                <Input
                    placeholder="Team Name"
                    value={form.teamName}
                    onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                    className="bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]"
                />

                <div>
                <label className="block mb-1">Role</label>
                <select
                    title="Role"
                    value={form.role}
                    onChange={(e) =>
                        setForm({ ...form, role: e.target.value as "admin" | "agent" | "farmer" })
                    }
                    className="w-full p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                >
                    <option value="admin">Admin</option>
                    <option value="agent">Agent</option>
                    <option value="farmer">Farmer</option>
                </select>
                </div>

                <Input
                    type="number"
                    placeholder="Max Uses"
                    value={form.maxUses}
                    onChange={(e) => setForm({ ...form, maxUses: Number(e.target.value) })}
                    min={1}
                    className="bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))]"
                />

                <div className="flex gap-2">
                <Button
                    onClick={() => mutation.mutate()}
                    disabled={mutation.isPending}
                >
                    {mutation.isPending ? "Creating..." : "Create"}
                </Button>
                <Button
                    variant="secondary"
                    onClick={() => router.push("/dashboard/invite-codes")}
                >
                    Cancel
                </Button>
                </div>
            </div>
            </CardContent>
        </Card>
        </div>
    )
}
