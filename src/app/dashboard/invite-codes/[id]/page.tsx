"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InviteCode, inviteCodesApi } from "@/user.interface/_core/services/api/inviteCodesApi";
import { useRBAC } from "@/user.interface/_core/hooks/useRBAC";
import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";
import { CopyButton } from "@/user.interface/_core/components/core/buttons/copyButtons";

const useAuth = () => ({ role: "admin" as const, userId: "system" });

export default function InviteCodeDetailPage() {
    const { id } = useParams<{ id: string }>();

    const { data, isLoading } = useQuery({
        queryKey: ["inviteCode", id],
        queryFn: () => inviteCodesApi.get(id),
    });


    if (isLoading) return <p>Loading...</p>;
    if (!data) return <p>Invite code not found</p>;

    return (
        <div className="p-6">
        <Card className="bg-[rgb(var(--color-card))] text-[rgb(var(--color-text))] border border-[rgb(var(--color-border))] max-w-md">
            <CardHeader>
            <CardTitle>Invite Code Details</CardTitle>
            </CardHeader>
            <CardContent>
                <InviteCodeWrapper invite={data}/>
            </CardContent>
        </Card>
        </div>
    );
}


interface InviteCodeWrapperProps {
    invite: InviteCode
}

function InviteCodeWrapper({
    invite
}: InviteCodeWrapperProps) {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const queryClient = useQueryClient();
    const auth = useAuth();
    const rbac = useRBAC(auth, {});

    const deleteMutation = useMutation({
        mutationFn: () => inviteCodesApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["inviteCodes"] });
            router.push("/dashboard/invite-codes");
        },
    });

    const restoreMutation = useMutation({
        mutationFn: () => inviteCodesApi.restore(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["inviteCodes"] });
            router.push("/dashboard/invite-codes");
        },
    });

    
        return (
            <>
                <p className="flex items-center gap-2">
                    <strong>Code:</strong> {invite.code}
                    <CopyButton text={invite.code} />
                </p>
                <p><strong>Team:</strong> {invite.teamName}</p>
                <p><strong>Role:</strong> {invite.role}</p>
                <p><strong>Uses:</strong> {invite.uses}/{invite.maxUses}</p>

                <div className="flex gap-2 mt-4">
                    <Button variant="secondary" onClick={() => router.back()}>
                    Back
                    </Button>

                    <SoftDeleteControls
                    isDeleted={!!invite.deletedAt}
                    canDelete={rbac.canDelete}
                    canRestore={rbac.canRestore}
                    onDelete={() => deleteMutation.mutate()}
                    onRestore={() => restoreMutation.mutate()}
                    disabled={deleteMutation.isPending || restoreMutation.isPending}
                    // onDelete={() =>
                    //     inviteCodesApi.delete(id).then(() => {
                    //         queryClient.invalidateQueries({ queryKey: ["inviteCodes"] });
                    //         router.push("/dashboard/invite-codes");
                    //     })
                    // }
                    // onRestore={() =>
                    //     inviteCodesApi.restore(id).then(() => {
                    //         queryClient.invalidateQueries({ queryKey: ["inviteCodes"] });
                    //         router.push("/dashboard/invite-codes");
                    //     })
                    // }
                    />
                </div>
            </>
        )
}
