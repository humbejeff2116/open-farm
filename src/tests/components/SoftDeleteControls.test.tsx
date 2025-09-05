import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";
import { render, screen, fireEvent, } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
// import { SoftDeleteControls } from "@/components/SoftDeleteControls";

describe("SoftDeleteControls", () => {
    it("renders delete button when not deleted", () => {
        const onDelete = vi.fn();
        render(
            <SoftDeleteControls
                isDeleted={false}
                canDelete={true}
                canRestore={false}
                onDelete={onDelete}
                onRestore={vi.fn()}
            />
        );
        fireEvent.click(screen.getByText("Delete"));
        expect(onDelete).toHaveBeenCalled();
    });

    it("renders restore button when deleted", () => {
        const onRestore = vi.fn();
        render(
            <SoftDeleteControls
                isDeleted={true}
                canDelete={false}
                canRestore={true}
                onDelete={vi.fn()}
                onRestore={onRestore}
            />
        );
        fireEvent.click(screen.getByText("Restore"));
        expect(onRestore).toHaveBeenCalled();
    });
});
