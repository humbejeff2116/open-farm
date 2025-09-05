import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AgentsPage from "@/app/dashboard/agents/page";
import { describe, expect, it, vi } from "vitest";

// vi.mock("@/lib/agentsApi");
vi.mock("../_mocks_/agentsApi");

const renderWithClient = (ui: React.ReactNode) => {
    const client = new QueryClient();
    return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
};

describe("AgentsPage", () => {
    it("renders agents list", async () => {
        renderWithClient(<AgentsPage />);
        expect(await screen.findByText("Agent One")).toBeInTheDocument();
        expect(screen.getByText("Agent Two")).toBeInTheDocument();
    });

    it("shows active status", async () => {
        renderWithClient(<AgentsPage />);
        expect(await screen.findByText("✅")).toBeInTheDocument();
        expect(screen.getByText("❌")).toBeInTheDocument();
    });

    it("marks deleted agent with strikethrough", async () => {
        renderWithClient(<AgentsPage />);
        const deletedRow = await screen.findByText("Agent Two");
        expect(deletedRow.closest("tr")).toHaveClass("line-through");
    });

    it("shows Restore button for deleted agents", async () => {
        renderWithClient(<AgentsPage />);
        expect(await screen.findByText("Restore")).toBeInTheDocument();
    });

    it("shows Delete button for active agents", async () => {
        renderWithClient(<AgentsPage />);
        expect(await screen.findByText("Delete")).toBeInTheDocument();
    });
});