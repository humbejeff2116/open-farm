/* eslint-disable @typescript-eslint/no-explicit-any */
// components/reports/ReportsAnalytics.tsx
import { reportsApi } from "@/user.interface/_core/services/api/reportsApi";
import { useQuery } from "@tanstack/react-query";
import { PieChart, Pie, LineChart, Line, XAxis, YAxis, Tooltip, Cell } from "recharts";

export function ReportsAnalytics({ setFilters }: { setFilters: (filters: any) => void }) {
    const { data } = useQuery({
        queryKey: ["reportAnalytics"], 
        queryFn: () => reportsApi.getReportAnalytics()
    });

    if (!data) return null;

    return (
        <div className="grid grid-cols-2 gap-6 my-6">
        {/* Reports by Type */}
        <div className="p-4 bg-[rgb(var(--color-bg-alt))] rounded-lg shadow">
            <h3 className="font-semibold mb-2">Reports by Type</h3>
            <PieChart width={300} height={200}>
            <Pie
                data={data.byType}
                dataKey="count"
                nameKey="type"
                outerRadius={80}
                onClick={(entry) => setFilters((f: any) => ({ ...f, type: entry.type }))}
            >
                {data.byType.map((_, i) => (
                    <Cell
                        key={i}
                        fill={["#34d399", "#60a5fa", "#fbbf24", "#f87171"][i % 4]}
                    />
                ))}
            </Pie>
            <Tooltip />
            </PieChart>
        </div>

        {/* Weekly Trends */}
        <div className="p-4 bg-[rgb(var(--color-bg-alt))] rounded-lg shadow">
            <h3 className="font-semibold mb-2">Weekly Trends</h3>
            <LineChart
            width={400}
            height={200}
            data={data.trends}
            onClick={(e) => {
                if (e && e.activeLabel) {
                    setFilters((f: any) => ({ ...f, from: e.activeLabel, to: e.activeLabel }));
                }
            }}
            >
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#6366f1" />
            </LineChart>
        </div>
        </div>
    )
}
