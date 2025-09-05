/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ReportComment, reportsApi } from "@/user.interface/_core/services/api/reportsApi";
import { useRBAC } from "@/user.interface/_core/hooks/useRBAC";
import { useState } from "react";
import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";
import Image from "next/image";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import ReactMarkdown from "react-markdown";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";



const useAuth = () => ({ 
    name: "admin",
    role: "admin" as const, 
    userId: "system" 
});

export default function ReportDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const auth = useAuth();
    const rbac = useRBAC(auth, {});
    const queryClient = useQueryClient();
    const [newComment, setNewComment] = useState("");

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["report", id],
        queryFn: () => reportsApi.getReport(id),
    });

    const deleteMutation = useMutation({
        mutationFn: () => reportsApi.deleteReport(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report"] });
            refetch();
        },
    })

    const restoreMutation = useMutation({
        mutationFn: () => reportsApi.restoreReport(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report"] });
            refetch();
        },
    })

    const updateStatus = useMutation({
        mutationFn: (status: "open" | "resolved" | "dismissed") =>
            reportsApi.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report", id] });
        },
    });

    const { data: attachments } = useQuery({
        queryKey: ["report-attachments", id],
        queryFn: () => reportsApi.listAttachments(id),
    });

    const { data: comments } = useQuery({
        queryKey: ["report-comments", id],
        queryFn: () => reportsApi.listComments(id),
    });

    const addComment = useMutation({
        mutationFn: (text: string) => reportsApi.addComment(id, text),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report-comments", id] });
            setNewComment("");
        },
    });

    const uploadAttachment = useMutation({
        mutationFn: (file: File) => reportsApi.uploadAttachment(id, file),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report-attachments", id] });
        },
    });


    if (isLoading) return <p>Loading...</p>;
    if (!data) return <p>Report not found</p>;

    return (
        <div className="p-6">
        <h1 className="text-xl font-bold mb-4">Report Details</h1>

        {/* Core info */}
        <p><strong>Title:</strong> {data.title}</p>
        <p><strong>Description:</strong> {data.description}</p>
        <p>
            <strong>Status:</strong>{" "}
            {auth.role === "admin" ? (
                <select
                title='Status'
                value={data.status}
                onChange={(e) => updateStatus.mutate(e.target.value as any)}
                className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                >
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
                </select>
            ) : (
                <span>{data.status}</span>
            )}
        </p>
        {data.farmerId && (
          <p>
            <strong>Farmer:</strong>{" "}
            <Link href={`/dashboard/farmers/${data.farmerId}`} className="underline text-[rgb(var(--color-text))]">
              {data.farmerId}
            </Link>
          </p>
        )}

        {data.agentId && (
          <p>
            <strong>Agent:</strong>{" "}
            <Link href={`/dashboard/agents/${data.agentId}`} className="underline text-[rgb(var(--color-text))]">
              {data.agentId}
            </Link>
          </p>
        )}
        <p><strong>Created:</strong> {new Date(data.createdAt).toLocaleString()}</p>
        
        {/* Attachments */}
        <div className="space-y-2">
        <h2 className="text-lg font-semibold">Attachments</h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {attachments?.map(({ url }, idx) => {
                const isImage = url.match(/\.(jpg|jpeg|png|gif|webp)$/i);
                const isPDF = url.endsWith(".pdf");
                const isDoc = url.match(/\.(docx?|xlsx?|pptx?)$/i);

                return (
                    <div
                    key={idx}
                    className="p-2 border border-[rgb(var(--color-border))] rounded bg-[rgb(var(--color-card))] flex flex-col items-center"
                    >
                    {isImage ? (
                        <Image
                        src={url}
                        alt={`Attachment ${idx + 1}`}
                        className="w-full h-32 object-cover rounded"
                        />
                    ) : isPDF ? (
                        <div className="flex flex-col items-center">
                        <span className="text-red-500 text-3xl">📄</span>
                        <p className="text-sm">PDF File</p>
                        </div>
                    ) : isDoc ? (
                        <div className="flex flex-col items-center">
                        <span className="text-blue-500 text-3xl">📑</span>
                        <p className="text-sm">Doc File</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                        <span className="text-gray-500 text-3xl">📎</span>
                        <p className="text-sm">File</p>
                        </div>
                    )}
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-sm mt-2"
                    >
                        View / Download
                    </a>
                    </div>
                )
            })}
        </div>

        {auth.role === "admin" && (
            <div
            className="p-4 border-2 border-dashed border-[rgb(var(--color-border))] rounded cursor-pointer text-center bg-[rgb(var(--color-bg))]"
            onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file) uploadAttachment.mutate(file);
            }}
            onDragOver={(e) => e.preventDefault()}
            >
            <p className="text-sm text-[rgb(var(--color-text))]">
                Drag & drop a file here, or click to upload
            </p>
            <input
                type="file"
                className="hidden"
                id="fileUpload"
                onChange={(e) => {
                if (e.target.files?.[0]) uploadAttachment.mutate(e.target.files[0]);
                }}
            />
            <label
                htmlFor="fileUpload"
                className="mt-2 inline-block px-3 py-1 border border-[rgb(var(--color-border))] rounded cursor-pointer"
            >
                Select File
            </label>
            </div>
        )}
        </div>





        {/* Comments */}
        <div className="space-y-2">
        <h2 className="text-lg font-semibold">Comments</h2>
        <ul className="space-y-3">
            {comments?.map((c) =>
                <CommentItem key={c.id} comment={c} />
            )}
        </ul>

        {/* New comment input */}
        <div className="flex gap-2 mt-2">
            <input
                type="text"
                placeholder="Add a comment..."
                className="flex-1 p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
            />
            <Button
                onClick={() => addComment.mutate(newComment)}
                disabled={!newComment.trim()}
            >
            Post
            </Button>
        </div>
        </div>


      {/* Footer controls */}
        <div className="flex gap-2 mt-4">
            <Button onClick={() => router.push("/dashboard/reports")}>
                Back
            </Button>
            <SoftDeleteControls
                isDeleted={!!data.deletedAt}
                canDelete={rbac.canDelete}
                canRestore={rbac.canRestore}
                onDelete={() => deleteMutation.mutate()}
                onRestore={() => restoreMutation.mutate()}
                disabled={deleteMutation.isPending || restoreMutation.isPending}
                // onDelete={() => reportsApi.delete(data.id)}
                // onRestore={() => reportsApi.restore(data.id)}
            />
        </div>
        </div>
    )
}

interface CommentItemProps {
    comment: ReportComment;
}

function CommentItem({ 
    comment 
}: CommentItemProps) {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const auth = useAuth();
    const rbac = useRBAC(auth, {});
    const queryClient = useQueryClient();

    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment.text);
    const [showReply, setShowReply] = useState(false);
    const [replyText, setReplyText] = useState("");
    const addComment = useMutation({
        mutationFn: (data: { text: string; parentId: string }) => 
            reportsApi.addComment(data.parentId, data.text),    
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report-comments", id] });
            setReplyText("");
            setShowReply(false);
        },
    });

    const updateComment = useMutation({
        mutationFn: (text: string) => reportsApi.updateComment(id, comment.id, text),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report-comments", id] });
            setIsEditing(false);
        },
    });

    const deleteComment = useMutation({
        mutationFn: () => reportsApi.deleteComment(id, comment.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["report-comments", id] });
        },
    });

    const canEdit = rbac.canEdit || auth.name === comment.author;
    const canDelete = rbac.canDelete || auth.name === comment.author;

    return (
        <li
        className="p-3 border border-[rgb(var(--color-border))] rounded bg-[rgb(var(--color-card))]"
        >
        <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
                <AvatarFallback>{comment.author[0]}</AvatarFallback>
            </Avatar>
            <div>
                <p className="font-semibold">{comment.author}</p>
                <span className="text-xs text-gray-400">
                {new Date(comment.createdAt).toLocaleString()}
                </span>
            </div>
        </div>
            <div className="flex gap-2">
            {canEdit && (
                <button
                className="text-xs underline"
                onClick={() => setIsEditing((prev) => !prev)}
                >
                {isEditing ? "Cancel" : "Edit"}
                </button>
            )}
            {canDelete && (
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                    <button type="button" className="text-xs text-red-500 underline">Delete</button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Comment?</AlertDialogTitle>
                        <AlertDialogDescription>
                        This action cannot be undone. Are you sure you want to permanently delete this comment?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                        onClick={() => deleteComment.mutate()}
                        className="bg-red-500 text-white hover:bg-red-600"
                        >
                        Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
            </div>
        </div>

        <div className="mt-2 prose prose-sm dark:prose-invert max-w-none">
        {isEditing ? (
            <div className="flex gap-2">
            <textarea
            title="Edit Comment"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="flex-1 p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
            />
            <button
                className="px-3 py-1 text-sm border rounded"
                onClick={() => updateComment.mutate(editText)}
                disabled={!editText.trim()}
            >
                Save
            </button>
            </div>
        ) : (
            <ReactMarkdown
            components={{
                text({ node, ...props }) {
                const value = String(props.children);
                const parts = value.split(/(@\w+)/g);
                return (
                    <>
                    {parts.map((part, idx) =>
                        part.startsWith("@") ? (
                        <span key={idx} className="text-blue-500 font-medium">{part}</span>
                        ) : (
                        <span key={idx}>{part}</span>
                        )
                    )}
                    </>
                );
                },
            }}
            >
            {comment.text}
            </ReactMarkdown>
        )}
        {!isEditing && (
            <button
                className="text-xs text-blue-500 underline mt-1"
                onClick={() => setShowReply((prev) => !prev)}
            >
                {showReply ? "Cancel" : "Reply"}
            </button>
        )}

        {showReply && (
            // <div className="flex gap-2 mt-2 ml-8">
            <div className="ml-8 pl-3 border-l border-[rgb(var(--color-border))]">
                <input
                type="text"
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
                />
                <Button
                size="sm"
                onClick={() => addComment.mutate({ text: replyText, parentId: comment.id })}
                disabled={!replyText.trim()}
                >
                Reply
                </Button>
            </div>
        )}
        </div>
        </li>
    );
}
