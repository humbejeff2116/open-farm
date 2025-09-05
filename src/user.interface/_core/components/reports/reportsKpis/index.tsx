/* eslint-disable @typescript-eslint/no-explicit-any */
// components/reports/ReportsKpis.tsx
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { reportsApi } from "@/user.interface/_core/services/api/reportsApi";
import { useQuery } from "@tanstack/react-query";

export function ReportsKpis({
    setFilters,
}: {
    setFilters: (filters: any) => void
}) {
    const { data } = useQuery({
        queryKey: ["reportAnalytics"], 
        queryFn: reportsApi.getReportAnalytics
    })

    
    if (!data) return null;

    const total = data.byStatus.reduce((sum, s) => sum + s.count, 0);

    return (
        <div className="grid grid-cols-3 gap-4 my-4">
            <Card className="p-4 rounded-lg bg-[rgb(var(--color-bg-alt))] shadow kpi-total" data-testid="kpi-total">
                <CardTitle>Total Reports</CardTitle>
                <CardContent>{total}</CardContent>
            </Card>
            {/* <div className="p-4 rounded-lg bg-[rgb(var(--color-bg-alt))] shadow">
                <h4 className="text-sm text-[rgb(var(--color-muted))]">Total Reports</h4>
                <p className="text-2xl font-semibold">{total}</p>
            </div> */}

            <Card 
                className="p-4 rounded-lg bg-[rgb(var(--color-bg-alt))] shadow kpi-open" 
                data-testid="kpi-open" 
                onClick={() => setFilters({ status: "open" })}
            >
                <CardTitle>Open Reports</CardTitle>
                <CardContent>
                    {data.byStatus.find((s) => s.status === "open")?.count ?? 0}
                </CardContent>
            </Card>
            {/* <div className="p-4 rounded-lg bg-[rgb(var(--color-bg-alt))] shadow">
                <h4 className="text-sm text-[rgb(var(--color-muted))]">Open</h4>
                <p className="text-2xl font-semibold">
                {data.byStatus.find((s) => s.status === "open")?.count ?? 0}
                </p>
            </div> */}

            <Card className="kpi-resolved" data-testid="kpi-resolved">
                <CardTitle>Resolved Reports</CardTitle>
                <CardContent>
                    {data.byStatus.find((s) => s.status === "resolved")?.count ?? 0}
                </CardContent>
            </Card>
            {/* <div className="p-4 rounded-lg bg-[rgb(var(--color-bg-alt))] shadow">
                <h4 className="text-sm text-[rgb(var(--color-muted))]">Resolved</h4>
                <p className="text-2xl font-semibold">
                {data.byStatus.find((s) => s.status === "resolved")?.count ?? 0}
                </p>
            </div> */}
        </div>
    );
}
