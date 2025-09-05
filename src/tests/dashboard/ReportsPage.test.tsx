import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReportsPage from "@/app/dashboard/reports/page";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FilterBar } from "@/user.interface/_core/components/reports/filterBar";
import { ReportsAnalytics } from "@/user.interface/_core/components/reports/reportsAnalytics";
import { ReportsKpis } from "@/user.interface/_core/components/reports/reportsKpis";
import { ReportsAnalyticsExport } from "@/user.interface/_core/components/reports/reportsAnalyticsExport";

// vi.mock("@/lib/reportsApi");
vi.mock("../_mocks_/reportsApi");

// vi.mock("../_mocks_/reportsApi", () => {
//     return {
//         reportsApi: {
//             list: vi.fn(async () => [
//                 {
//                     id: "r1",
//                     title: "Pest infestation",
//                     description: "Detected in maize field",
//                     status: "open",
//                     createdAt: "2025-08-01T10:00:00Z",
//                     deletedAt: null,
//                 },
//                 {
//                     id: "r2",
//                     title: "Soil erosion",
//                     description: "Field boundary collapsing",
//                     status: "resolved",
//                     createdAt: "2025-08-02T12:00:00Z",
//                     deletedAt: null,
//                 },
//             ]),
//             delete: vi.fn(),
//             restore: vi.fn(),
//         },
//     }
// })

const renderWithClient = (ui: React.ReactNode) => {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
    {ui}
    </QueryClientProvider>
  );
};

describe("ReportsPage", () => {
  it("renders reports list", async () => {
      renderWithClient(<ReportsPage/>);
      expect(await screen.findByText("Pest infestation")).toBeInTheDocument();
      expect(screen.getByText("Soil erosion")).toBeInTheDocument();
  });

  it("shows deleted reports when toggled", async () => {
      renderWithClient(<ReportsPage />);
      const checkbox = screen.getByLabelText(/show deleted/i);
      fireEvent.click(checkbox);
      expect(checkbox).toBeChecked();
  });

  it("can filter by status", async () => {
      renderWithClient(<ReportsPage />);
      const select = screen.getByRole("combobox");
      fireEvent.change(select, { target: { value: "resolved" } });
      expect(select).toHaveValue("resolved");
  });

  it("shows Restore button for deleted reports", async () => {
      renderWithClient(<ReportsPage />);
      expect(await screen.findByText("Restore")).toBeInTheDocument();
  });

  it("allows sorting by created date and status", async () => {
      renderWithClient(<ReportsPage />);
      const sortSelects = screen.getAllByRole("combobox");

      // second select = sortBy
      const sortBySelect = sortSelects[1];
      fireEvent.change(sortBySelect, { target: { value: "status" } });
      expect(sortBySelect).toHaveValue("status");

      // third select = sortOrder
      const sortOrderSelect = sortSelects[2];
      fireEvent.change(sortOrderSelect, { target: { value: "asc" } });
      expect(sortOrderSelect).toHaveValue("asc");
  });

  it("handles pagination controls", async () => {
      renderWithClient(<ReportsPage />);
      expect(await screen.findByText("Page 1")).toBeInTheDocument();

      const nextBtn = screen.getByRole("button", { name: /next/i });
      fireEvent.click(nextBtn);

      expect(await screen.findByText("Page 2")).toBeInTheDocument();

      const prevBtn = screen.getByRole("button", { name: /previous/i });
      fireEvent.click(prevBtn);

      expect(await screen.findByText("Page 1")).toBeInTheDocument();
  });
});



describe("ReportsDashboard - Filters & Export", () => {
  it("applies status filter", async () => {
    renderWithClient(<ReportsPage />);
    expect(await screen.findByText(/maize disease outbreak/i)).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: /status/i }), {
      target: { value: "resolved" },
    });

    await waitFor(() => {
      expect(screen.queryByText(/maize disease outbreak/i)).not.toBeInTheDocument();
      expect(screen.getByText(/soil ph imbalance/i)).toBeInTheDocument();
    });
  });

  it("applies type filter", async () => {
    renderWithClient(<ReportsPage />);
    expect(await screen.findByText(/maize disease outbreak/i)).toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: /type/i }), {
      target: { value: "soil" },
    });

    await waitFor(() => {
      expect(screen.queryByText(/maize disease outbreak/i)).not.toBeInTheDocument();
      expect(screen.getByText(/soil ph imbalance/i)).toBeInTheDocument();
    });
  });

  it("applies date range filter", async () => {
    renderWithClient(<ReportsPage/>);
    expect(await screen.findByText(/maize disease outbreak/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/from/i), {
      target: { value: "2025-08-02" },
    });

    fireEvent.change(screen.getByLabelText(/to/i), {
      target: { value: "2025-08-03" },
    });

    fireEvent.click(screen.getByRole("button", { name: /apply/i }));

    await waitFor(() => {
      expect(screen.queryByText(/maize disease outbreak/i)).not.toBeInTheDocument();
      expect(screen.getByText(/soil ph imbalance/i)).toBeInTheDocument();
    });
  });

  it("calls CSV export API", async () => {
    const { reportsApi } = await import("../_mocks_/reportsApi");
    renderWithClient(<ReportsPage />);
    const btn = await screen.findByRole("button", { name: /export csv/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(reportsApi.exportCsv).toHaveBeenCalled();
    });
  });

  it("calls PDF export API", async () => {
    const { reportsApi } = await import("../_mocks_/reportsApi");
    renderWithClient(<ReportsPage />);
    const btn = await screen.findByRole("button", { name: /export pdf/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(reportsApi.exportPdf).toHaveBeenCalled();
    });
  });

  it("calls XLSX export API", async () => {
    const { reportsApi } = await import("../_mocks_/reportsApi");
    renderWithClient(<ReportsPage />);
    const btn = await screen.findByRole("button", { name: /export xlsx/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(reportsApi.exportXlsx).toHaveBeenCalled();
    });
  })
})


describe("ReportsDashboard - Filter Presets", () => {
  it("lists existing presets", async () => {
    renderWithClient(<FilterBar filters={{}} setFilters={() => {}} />);
    expect(await screen.findByText(/Open Disease Reports/i)).toBeInTheDocument();
  });

  it("saves a new preset", async () => {
    const { reportsApi } = await import("../_mocks_/reportsApi");
    renderWithClient(<FilterBar filters={{ status: "open" }} setFilters={() => {}} />);
    
    // Mock prompt for name
    vi.spyOn(window, "prompt").mockReturnValue("My Preset");
    fireEvent.click(screen.getByRole("button", { name: /save filter/i }));

    await waitFor(() => {
      expect(reportsApi.savePreset).toHaveBeenCalledWith({
        name: "My Preset",
        filters: { status: "open" },
      });
    });
  });

  it("applies a preset when selected", async () => {
    const setFilters = vi.fn();
    renderWithClient(<FilterBar filters={{}} setFilters={setFilters} />);
    
    const select = await screen.findByRole("combobox");
    fireEvent.change(select, { target: { value: "p1" } });

    await waitFor(() => {
      expect(setFilters).toHaveBeenCalledWith({ status: "open", type: "disease" });
    });
  });
});



describe("ReportsDashboard - Analytics Charts", () => {
  it("renders type pie chart and trend line chart", async () => {
    const setFilters = vi.fn();
    renderWithClient(<ReportsAnalytics setFilters={setFilters} />);
    
    // Wait for charts to render
    expect(await screen.findByText(/Reports by Type/i)).toBeInTheDocument();
    expect(screen.getByText(/Weekly Trends/i)).toBeInTheDocument();

    // Chart data labels
    expect(screen.getByText(/disease/i)).toBeInTheDocument();
    expect(screen.getByText(/soil/i)).toBeInTheDocument();
  });

  it("shows status counts from API", async () => {
    const setFilters = vi.fn();
    renderWithClient(<ReportsAnalytics setFilters={setFilters} />);
    
    await waitFor(() => {
      expect(screen.getByText(/Reports by Type/i)).toBeInTheDocument();
    });

    // By status numbers should be in tooltip/legend (mocked data check)
    expect(await screen.findByText(/disease/i)).toBeInTheDocument();
    expect(await screen.findByText(/soil/i)).toBeInTheDocument();
  });
});


describe("ReportsKpis", () => {
  it("shows total, open, and resolved counts", async () => {
    const setFilters = vi.fn();
    renderWithClient(<ReportsKpis setFilters={setFilters} />);
    expect(await screen.findByText(/Total Reports/i)).toBeInTheDocument();

    expect(screen.getByText("7")).toBeInTheDocument(); // total = 3 + 4
    expect(screen.getByText("3")).toBeInTheDocument(); // open
    expect(screen.getByText("4")).toBeInTheDocument(); // resolved
  });
});

describe("ReportsAnalytics - drill-down", () => {
  it("applies type filter when pie slice clicked", async () => {
    const setFilters = vi.fn();
    renderWithClient(<ReportsAnalytics setFilters={setFilters} />);

    const chart = await screen.findByText(/Reports by Type/i);
    // Simulate clicking a chart slice
    fireEvent.click(chart);

    await waitFor(() => {
      expect(setFilters).toHaveBeenCalled();
    });
  });

  it("applies date filter when trend line clicked", async () => {
    const setFilters = vi.fn();
    renderWithClient(<ReportsAnalytics setFilters={setFilters} />);

    const chart = await screen.findByText(/Weekly Trends/i);
    fireEvent.click(chart);

    await waitFor(() => {
      expect(setFilters).toHaveBeenCalled();
    });
  });
});


describe("ReportsAnalyticsExport", () => {
  beforeEach(() => {
    // Mock anchor click
    vi.spyOn(document, "createElement").mockImplementation(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return { click: vi.fn(), set href(v: any) {}, set download(v: any) {} } as any;
    });
  });

  it("exports by type as CSV", async () => {
    renderWithClient(<ReportsAnalyticsExport />);
    const btn = await screen.findByRole("button", { name: /export by type/i });
    fireEvent.click(btn);

    // Expect anchor was created
    expect(document.createElement).toHaveBeenCalledWith("a");
  });

  it("exports trends as CSV", async () => {
    renderWithClient(<ReportsAnalyticsExport />);
    const btn = await screen.findByRole("button", { name: /export trends/i });
    fireEvent.click(btn);

    expect(document.createElement).toHaveBeenCalledWith("a");
  });
});






