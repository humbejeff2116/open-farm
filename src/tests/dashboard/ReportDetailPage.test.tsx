import { fireEvent, render, screen, waitFor,  } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReportDetailPage from "@/app/dashboard/reports/[id]/page";
import { useParams } from "next/navigation";
import { beforeAll, beforeEach, describe, it, expect, vi, Mock } from "vitest";
import { mockComments } from "../_mocks_/reportsApi";



// vi.mock("../_mocks_/reportsApi");
vi.mock("../_mocks_/reportsApi");
// vi.mock("../_mocks_/reportsApi", () => {
//     return {
//         reportsApi: {
//             get: vi.fn(async () => mockReport),
//             listAttachments: vi.fn(async () => mockAttachments),
//             uploadAttachment: vi.fn(async () => ({ success: true })),
//             listComments: vi.fn(async () => mockComments),
//             addComment: vi.fn(async () => ({ success: true })),
//             updateComment: vi.fn(async () => ({ success: true })),
//             deleteComment: vi.fn(async () => ({ success: true })),
//             updateStatus: vi.fn(),
//             delete: vi.fn(),
//             restore: vi.fn(),
//         },
//     };
// });


// Mock Next.js hooks
vi.mock("next/navigation", async () => {
    const actual = await vi.importActual("next/navigation");
    return { 
        ...actual, 
        useParams: vi.fn(), 
        useRouter: () => ({ push: vi.fn() }) 
    };
});

const renderWithClient = (ui: React.ReactNode) => {
    const client = new QueryClient();
    return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
};

describe("ReportDetailPage", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("renders report details", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText(/Report Details/i)).toBeInTheDocument();
        expect(screen.getByText(/Pest infestation/)).toBeInTheDocument();
        expect(screen.getByText(/Detected in maize field/)).toBeInTheDocument();
    });

      it("shows status dropdown for admins", async () => {
        renderWithClient(<ReportDetailPage />);
        const select = await screen.findByDisplayValue("open");
        expect(select).toBeInTheDocument();
    });

    it("updates status when admin changes select", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const select = await screen.findByDisplayValue("open");

        fireEvent.change(select, { target: { value: "resolved" } });

        await waitFor(() => {
            expect(reportsApi.updateStatus).toHaveBeenCalledWith("r1", "resolved");
        });
    });

    it("renders farmer and agent links if IDs exist", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("f123")).toHaveAttribute(
            "href",
            "/dashboard/farmers/f123"
        );
        expect(screen.getByText("a456")).toHaveAttribute(
            "href",
            "/dashboard/agents/a456"
        );
    });

    it("shows Delete button for active reports", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("Delete")).toBeInTheDocument();
    });
})


// attachment test
describe("ReportDetailPage - Polished Attachments", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("renders image preview for image files", async () => {
        renderWithClient(<ReportDetailPage />);
        const img = await screen.findByAltText("Attachment 1");
        expect(img).toHaveAttribute("src", "https://example.com/file1.png");
    });

    it("renders PDF icon for pdf files", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("PDF File")).toBeInTheDocument();
    });

    it("renders Doc icon for docx files", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("Doc File")).toBeInTheDocument();
    });

    it("renders generic icon for other files", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("File")).toBeInTheDocument();
    });

    it("allows file selection upload via input", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const fileInput = await screen.findByLabelText(/select file/i);

        const file = new File(["dummy"], "upload.png", { type: "image/png" });
        fireEvent.change(fileInput, { target: { files: [file] } });

        await waitFor(() => {
            expect(reportsApi.uploadAttachment).toHaveBeenCalledWith("r1", file);
        });
    });

    it("handles drag & drop upload", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const dropZone = await screen.findByText(/drag & drop/i);

        const file = new File(["dummy"], "drag.png", { type: "image/png" });
        fireEvent.drop(dropZone, { dataTransfer: { files: [file] } });

        await waitFor(() => {
            expect(reportsApi.uploadAttachment).toHaveBeenCalledWith("r1", file);
        });
    })
})



// comments test
describe("ReportDetailPage - Comments", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("renders all comments with author and text", async () => {
        renderWithClient(<ReportDetailPage />);

        // Wait for first comment
        expect(await screen.findByText("First comment")).toBeInTheDocument();

        // Second comment also visible
        expect(screen.getByText("Follow-up note")).toBeInTheDocument();

        // Authors visible
        expect(screen.getByText("Admin User")).toBeInTheDocument();
        expect(screen.getByText("Agent Smith")).toBeInTheDocument();
    });

    it("displays comment timestamp", async () => {
        renderWithClient(<ReportDetailPage />);
        const timestamp = await screen.findByText(/2025/i);
        expect(timestamp).toBeInTheDocument();
    });

    it("allows posting a new comment", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);

        const input = await screen.findByPlaceholderText(/add a comment/i);
        fireEvent.change(input, { target: { value: "New test comment" } });

        const button = screen.getByRole("button", { name: /post/i });
        fireEvent.click(button);

        await waitFor(() => {
            expect(reportsApi.addComment).toHaveBeenCalledWith("r1", "New test comment");
        });
    });

    it("clears input after posting", async () => {
        renderWithClient(<ReportDetailPage />);
        const input = await screen.findByPlaceholderText(/add a comment/i);
        fireEvent.change(input, { target: { value: "Clear me" } });

        const button = screen.getByRole("button", { name: /post/i });
        fireEvent.click(button);

        await waitFor(() => {
            expect(input).toHaveValue(""); // input resets after posting
        });
    })
})

describe("ReportDetailPage - Comment Edit/Delete", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("shows Edit and Delete buttons for author/admin", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("Edit")).toBeInTheDocument();
        expect(screen.getByText("Delete")).toBeInTheDocument();
    });

    it("toggles into edit mode and cancels", async () => {
        renderWithClient(<ReportDetailPage />);
        const editBtn = await screen.findByText("Edit");

        fireEvent.click(editBtn);
        expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();

        const cancelBtn = screen.getByText("Cancel");
        fireEvent.click(cancelBtn);

        expect(screen.queryByRole("button", { name: /save/i })).not.toBeInTheDocument();
    });

    it("updates comment when saved", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);

        const editBtn = await screen.findByText("Edit");
        fireEvent.click(editBtn);

        const input = screen.getByDisplayValue("First comment");
        fireEvent.change(input, { target: { value: "Edited comment" } });

        const saveBtn = screen.getByRole("button", { name: /save/i });
        fireEvent.click(saveBtn);

        await waitFor(() => {
            expect(reportsApi.updateComment).toHaveBeenCalledWith("r1", "c1", "Edited comment");
        });
    });

    it("deletes comment", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);

        const deleteBtn = await screen.findByText("Delete");
        fireEvent.click(deleteBtn);

        await waitFor(() => {
        expect(reportsApi.deleteComment).toHaveBeenCalledWith("r1", "c1");
        });
    })


    it("renders markdown inside comments", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        // Mock markdown content
        (reportsApi.listComments as Mock).mockResolvedValueOnce([
            {
                id: "c1",
                reportId: "r1",
                author: "Admin User",
                text: "**Bold text** and [a link](https://example.com)",
                createdAt: "2025-08-01T12:00:00Z",
            },
        ]);

        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("Bold text")).toBeInTheDocument();
        const link = screen.getByRole("link", { name: /a link/i });
        expect(link).toHaveAttribute("href", "https://example.com");
    });

    it("renders avatar fallback from author name", async () => {
        renderWithClient(<ReportDetailPage />);
        expect(await screen.findByText("A")).toBeInTheDocument(); // "Admin User" → "A"
    });

    it("opens and cancels delete confirmation modal", async () => {
        renderWithClient(<ReportDetailPage />);
        const deleteBtn = await screen.findByText("Delete");
        fireEvent.click(deleteBtn);

        expect(await screen.findByText("Delete Comment?")).toBeInTheDocument();

        const cancelBtn = screen.getByText("Cancel");
        fireEvent.click(cancelBtn);

        await waitFor(() => {
            expect(screen.queryByText("Delete Comment?")).not.toBeInTheDocument();
        });
    });

    it("confirms delete via modal", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const deleteBtn = await screen.findByText("Delete");

        // open modal
        fireEvent.click(deleteBtn);
        expect(await screen.findByText("Delete Comment?")).toBeInTheDocument();

        // confirm delete
        const confirmBtn = screen.getByRole("button", { name: /^delete$/i });
        fireEvent.click(confirmBtn);

        await waitFor(() => {
            expect(reportsApi.deleteComment).toHaveBeenCalledWith("r1", "c1");
        });
    })
})

describe("ReportDetailPage - Replies & Mentions", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("renders a reply indented under its parent comment", async () => {
        renderWithClient(<ReportDetailPage />);
        const reply = await screen.findByText("Follow-up note");
        expect(reply.closest("li")).toHaveClass("ml-8"); // indentation class applied
    });

    it("shows reply input when Reply is clicked", async () => {
        renderWithClient(<ReportDetailPage />);
        const replyBtn = await screen.findByText("Reply");
        fireEvent.click(replyBtn);

        expect(screen.getByPlaceholderText(/write a reply/i)).toBeInTheDocument();
    });

    it("cancels reply input when clicked again", async () => {
        renderWithClient(<ReportDetailPage />);
        const replyBtn = await screen.findByText("Reply");

        // open
        fireEvent.click(replyBtn);
        expect(screen.getByPlaceholderText(/write a reply/i)).toBeInTheDocument();

        // cancel
        fireEvent.click(replyBtn);
        expect(screen.queryByPlaceholderText(/write a reply/i)).not.toBeInTheDocument();
    });

    it("posts a reply using the reply input", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const replyBtn = await screen.findByText("Reply");
        fireEvent.click(replyBtn);

        const input = screen.getByPlaceholderText(/write a reply/i);
        fireEvent.change(input, { target: { value: "New threaded reply" } });

        const postBtn = screen.getByRole("button", { name: /reply/i });
        fireEvent.click(postBtn);

        await waitFor(() => {
        expect(reportsApi.addComment).toHaveBeenCalledWith({
            text: "New threaded reply",
            parentId: "c1",
        });
        });
    });

    it("renders mentions with highlight styling", async () => {
        renderWithClient(<ReportDetailPage />);
        const mention = await screen.findByText("@Agent");
        expect(mention).toHaveClass("text-blue-500");
    })
})


describe("ReportDetailPage - Thread Collapsing & Mentions", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("collapses replies by default and shows 'View replies' button", async () => {
        renderWithClient(<ReportDetailPage />);
        const toggleBtn = await screen.findByText(/view 3 replies/i);
        expect(toggleBtn).toBeInTheDocument();

        // Only parent visible at first
        expect(screen.queryByText("First reply")).not.toBeInTheDocument();
    });

    it("expands replies when 'View replies' is clicked", async () => {
        renderWithClient(<ReportDetailPage />);
        const toggleBtn = await screen.findByText(/view 3 replies/i);
        fireEvent.click(toggleBtn);

        expect(await screen.findByText("First reply")).toBeInTheDocument();
        expect(screen.getByText("Second reply")).toBeInTheDocument();
        expect(screen.getByText("Third reply")).toBeInTheDocument();
    });

    it("renders relative timestamps with hover full date", async () => {
        renderWithClient(<ReportDetailPage />);
        const time = await screen.findByText(/ago/i);
        expect(time).toBeInTheDocument();

        // check title attribute contains full date
        expect(time).toHaveAttribute("title", expect.stringMatching(/2025/));
    });

    it("shows mentions autocomplete when typing '@'", async () => {
        renderWithClient(<ReportDetailPage />);
        const input = await screen.findByPlaceholderText(/add a comment/i);

        fireEvent.change(input, { target: { value: "Hello @" } });

        const suggestion = await screen.findByText(/@Agent Smith/i);
        expect(suggestion).toBeInTheDocument();
    });

    it("inserts mention when suggestion clicked", async () => {
        renderWithClient(<ReportDetailPage />);
        const input = await screen.findByPlaceholderText(/add a comment/i);

        fireEvent.change(input, { target: { value: "Hello @" } });
        const suggestion = await screen.findByText(/@Agent Smith/i);

        fireEvent.click(suggestion);
        expect(input).toHaveValue("Hello @Agent Smith ");
    })
})

describe("ReportDetailPage - Reactions & Resolved Threads", () => {
    beforeEach(() => {
        (useParams as Mock).mockReturnValue({ id: "r1" });
    });

    it("renders reaction counts correctly", async () => {
        renderWithClient(<ReportDetailPage />);
        const reactionBtn = await screen.findByText(/👍 1/);
        expect(reactionBtn).toBeInTheDocument();
    });

    it("adds a reaction when clicked", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const btn = await screen.findByText(/👍 1/);

        fireEvent.click(btn);

        await waitFor(() => {
        expect(reportsApi.addReaction).toHaveBeenCalledWith({
            commentId: "c1",
            emoji: "👍",
        });
        });
    });

    it("removes reaction if already reacted", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        // simulate current user has reacted
        (reportsApi.listComments as Mock).mockResolvedValueOnce([
        {
            ...mockComments[0],
            reactions: [{ emoji: "👍", user: "Admin User" }],
        },
        ]);

        renderWithClient(<ReportDetailPage />);
        const btn = await screen.findByText(/👍 1/);

        fireEvent.click(btn);

        await waitFor(() => {
        expect(reportsApi.removeReaction).toHaveBeenCalledWith({
            commentId: "c1",
            emoji: "👍",
        });
        });
    });

    it("marks thread as resolved", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        renderWithClient(<ReportDetailPage />);
        const resolveBtn = await screen.findByText(/resolve/i);

        fireEvent.click(resolveBtn);

        await waitFor(() => {
        expect(reportsApi.resolveThread).toHaveBeenCalledWith({
            commentId: "c1",
        });
        });
    });

    it("reopens a resolved thread", async () => {
        const { reportsApi } = await import("../_mocks_/reportsApi");
        // simulate resolved thread
        (reportsApi.listComments as Mock).mockResolvedValueOnce([
        { ...mockComments[0], isResolved: true },
        ]);

        renderWithClient(<ReportDetailPage />);
        const reopenBtn = await screen.findByText(/reopen/i);

        fireEvent.click(reopenBtn);

        await waitFor(() => {
        expect(reportsApi.unresolveThread).toHaveBeenCalledWith({
            commentId: "c1",
        });
        });
    });
});