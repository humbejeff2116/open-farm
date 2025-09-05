import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import InviteCodesPage from "@/app/dashboard/invite-codes/page";
import { describe, expect, it, vi } from "vitest";



// Mock API
// vi.mock("@/lib/inviteCodesApi");
vi.mock("../_mocks_/inviteCodesApi");

const renderWithClient = (ui: React.ReactNode) => {
    const client = new QueryClient();
    return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
};

describe("InviteCodesPage", () => {
    it("renders invite codes", async () => {
        renderWithClient(<InviteCodesPage />);
        expect(await screen.findByText("ABC123")).toBeInTheDocument();
        expect(screen.getByText("XYZ789")).toBeInTheDocument();
    });

    it("copies invite code to clipboard", async () => {
        const writeText = vi.fn();
        Object.assign(navigator, { clipboard: { writeText } });

        renderWithClient(<InviteCodesPage />);
        const copyButton = await screen.findByRole("button", { name: /copy/i });
        fireEvent.click(copyButton);

        await waitFor(() => expect(writeText).toHaveBeenCalledWith("ABC123"));
    });

    it("shows exhausted badge", async () => {
        renderWithClient(<InviteCodesPage />);
        expect(await screen.findByText("Exhausted")).toBeInTheDocument();
    });

    it("toggles deleted filter", async () => {
        renderWithClient(<InviteCodesPage />);
        const checkbox = screen.getByLabelText(/show deleted/i);
        fireEvent.click(checkbox);
        expect(checkbox).toBeChecked();
    });
});
