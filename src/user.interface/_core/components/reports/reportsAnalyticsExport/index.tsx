// components/reports/ReportsAnalyticsExport.tsx
import { reportsApi } from "@/user.interface/_core/services/api/reportsApi";
import { useQuery } from "@tanstack/react-query";

export function ReportsAnalyticsExport() {
        const { data } = useQuery({
            queryKey: ["reportAnalytics"], 
            queryFn: () => reportsApi.getReportAnalytics()
        });

    if (!data) return null;

    const download = (filename: string, content: string, type = "text/csv") => {
        const blob = new Blob([content], { type });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
    }

    return (
        <div className="flex gap-2 mb-4">
        <button
            className="px-3 py-1 rounded bg-[rgb(var(--color-accent))] text-white"
            onClick={() => {
                const csv = data.byType.map((d) => `${d.type},${d.count}`).join("\n");
                download("reports-by-type.csv", csv);
            }}
        >
            Export By Type
        </button>
        <button
            className="px-3 py-1 rounded bg-[rgb(var(--color-accent))] text-white"
            onClick={() => {
                const csv = data.trends.map((t) => `${t.week},${t.count}`).join("\n");
                download("reports-trends.csv", csv);
            }}
        >
            Export Trends
        </button>
        </div>
    );
}
