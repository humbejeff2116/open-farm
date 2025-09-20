"use client";
import { Button } from "@/components/ui/button";

interface Props {
    isDeleted?: boolean;
    canDelete: boolean;
    canRestore: boolean;
    disabled?: boolean
    onDelete: () => Promise<void> | void;
    onRestore: () => Promise<void> | void;
}

export function SoftDeleteControls({
  isDeleted,
  canDelete,
  canRestore,
  disabled,
  onDelete,
  onRestore,

}: Props) {

    if (isDeleted) {
        return (
            canRestore && (
                <Button
                size="sm"
                variant="secondary"
                onClick={() => onRestore()}
                disabled={disabled}
                >
                Restore
                </Button>
            )
        )
    }

    return (
        canDelete && (
            <Button
                size="sm"
                variant="destructive"
                className="bg-[rgb(var(--color-danger))]"
                onClick={() => {
                    if (confirm("Soft delete this item?")) {
                        onDelete();
                    }
                }}
                disabled={disabled}
            >
                Delete
            </Button>
        )
    )
}