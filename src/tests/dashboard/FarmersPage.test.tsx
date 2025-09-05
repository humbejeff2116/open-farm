import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FarmersPage from "@/app/dashboard/farmers/page";
import { describe, expect, it, vi } from "vitest";


// vi.mock("@/lib/farmersApi");
vi.mock("../_mocks_/farmersApi");

const renderWithClient = (ui: React.ReactNode) => {
    const client = new QueryClient();
    return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
};

describe("FarmersPage", () => {
    it("renders farmers list", async () => {
        renderWithClient(<FarmersPage />);
        expect(await screen.findByText("Alice")).toBeInTheDocument();
        expect(screen.getByText("Bob")).toBeInTheDocument();
    });

    it("marks deleted farmer with strikethrough", async () => {
        renderWithClient(<FarmersPage />);
        const deletedRow = await screen.findByText("Bob");
        expect(deletedRow.closest("tr")).toHaveClass("line-through");
    });

    it("shows Restore button for deleted farmers", async () => {
        renderWithClient(<FarmersPage />);
        expect(await screen.findByText("Restore")).toBeInTheDocument();
    });

    it("shows Delete button for active farmers", async () => {
        renderWithClient(<FarmersPage />);
        expect(await screen.findByText("Delete")).toBeInTheDocument();
    });
});
