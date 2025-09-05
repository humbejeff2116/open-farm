"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRBAC } from "@/user.interface/_core/hooks/useRBAC";
import { reportsApi, Report } from "@/user.interface/_core/services/api/reportsApi";
import { SoftDeleteControls } from "@/user.interface/_core/components/core/softDeleteControls";
import { useRouter } from "next/navigation";
import { FilterBar } from "@/user.interface/_core/components/reports/filterBar";
import { ReportsAnalyticsExport } from "@/user.interface/_core/components/reports/reportsAnalyticsExport";
import { ReportsAnalytics } from "@/user.interface/_core/components/reports/reportsAnalytics";
import { ReportsKpis } from "@/user.interface/_core/components/reports/reportsKpis";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Loader2, PlusCircle, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from "@/components/ui/select";


const useAuth = () => ({ role: "admin" as const, userId: "system" });

export default function ReportsPage() {


    const [includeDeleted, setIncludeDeleted] = useState(false);
    // const [statusFilter, setStatusFilter] = useState("");
    // const [page, setPage] = useState(1);
    // const [limit] = useState(10);
    // const [sortBy, setSortBy] = useState<"createdAt" | "status">("createdAt");
    // const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    // const [presetFilters, setPresetFilters] = useState({});
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [sort, setSort] = useState("createdAt:desc");
    const [filters, setFilters] = useState<{ status?: string; type?: string }>({});



    const [activePreset, setActivePreset] = useState<string | null>(null);
    const queryClient = useQueryClient();

    // const { data, isLoading, refetch } = useQuery({
    //     queryKey: ["reports", { includeDeleted, statusFilter, page, limit, sortBy, sortOrder }],
    //     queryFn: () => reportsApi.listReports({ includeDeleted, status: statusFilter, page, limit, sortBy, sortOrder }),
    // });



      const { data: analytics, isLoading: loadingAnalytics } = useQuery({
        queryKey: ["reportAnalytics"],
        queryFn: reportsApi.getReportAnalytics,
    });

    const { data: presets = [], isLoading: loadingPresets } = useQuery({
        queryKey: ["reportFilterPresets"],
        queryFn: reportsApi.listFilterPresets,
    });

    // --- Reports Query ---
    const { data: reportData, isLoading: loadingReports, refetch } = useQuery({
        queryKey: ["reports", { ...filters, page, pageSize, sort }],
        queryFn: () => 
            reportsApi.listReports({ ...filters, page, pageSize, sort }),
        // keepPreviousData: true,
    });

    const savePreset = useMutation({
        mutationFn: (payload: { name: string; filters: Record<string, unknown> }) =>
            reportsApi.createFilterPreset({name: payload.name, filters: payload.filters}),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reportFilterPresets"] });
        },
    });

    const deletePreset = useMutation({
        mutationFn: (id: string) => 
            reportsApi.deleteFilterPreset(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reportFilterPresets"] });
            setActivePreset(null);
        },
    })


    if (loadingAnalytics || loadingPresets || loadingReports || !reportData) {
        return (
            <div className="flex justify-center items-center min-h-[200px]">
                <Loader2 className="animate-spin h-6 w-6" />
            </div>
        )
    }

    const { data: reports, pagination } = reportData;

    return (
        // <div className="p-6">
        // <h1 className="text-xl font-bold mb-4">Reports</h1>

        // {/* Filters */}
        // <div className="flex flex-wrap gap-4 mb-4 items-center">
        //     <label className="flex items-center gap-2">
        //     <input
        //         type="checkbox"
        //         checked={includeDeleted}
        //         onChange={(e) => setIncludeDeleted(e.target.checked)}
        //     />
        //     Show deleted
        //     </label>

        //     <select
        //     value={statusFilter}
        //     onChange={(e) => setStatusFilter(e.target.value)}
        //     className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]"
        //     >
        //     <option value="">All statuses</option>
        //     <option value="open">Open</option>
        //     <option value="resolved">Resolved</option>
        //     <option value="dismissed">Dismissed</option>
        //     </select>

        //     <select
        //     value={sortBy}
        //     onChange={(e) => setSortBy(e.target.value as any)}
        //     className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]"
        //     >
        //     <option value="createdAt">Created Date</option>
        //     <option value="status">Status</option>
        //     </select>

        //     <select
        //     value={sortOrder}
        //     onChange={(e) => setSortOrder(e.target.value as any)}
        //     className="p-2 rounded border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]"
        //     >
        //     <option value="asc">Ascending</option>
        //     <option value="desc">Descending</option>
        //     </select>
        // </div>


        // {/* Preset filters  */}
        // <FilterBar 
        // filters={presetFilters} 
        // setFilters={setPresetFilters} 
        // />

        // <ReportsKpis />
        // <ReportsAnalyticsExport />
        // <ReportsAnalytics setFilters={setFilters} />
        // {/* Reports Table */}
        // <table className="w-full border border-[rgb(var(--color-border))]">
        //     <thead>
        //     <tr className="bg-[rgb(var(--color-card))] text-[rgb(var(--color-text))]">
        //         <th className="p-2 border">Title</th>
        //         <th className="p-2 border">Status</th>
        //         <th className="p-2 border">Created</th>
        //         <th className="p-2 border">Actions</th>
        //     </tr>
        //     </thead>
        //     <tbody>
        //     {data?.map((report) => 
        //         <ReportWrapper 
        //         key={report.id}
        //         report={report}
        //         refetch={refetch}
        //         />
        //     )}
        //     </tbody>
        // </table>


        <div className="space-y-8">
            <h1 className="text-2xl font-semibold">
                Reports Dashboard
            </h1>

            {/* KPI Cards */}
            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card 
                className="cursor-pointer hover:shadow-lg transition"
                onClick={() => {
                    setFilters({});
                    setActivePreset(null);
                    setFilters({});
                }}
                >
                    <CardTitle className="text-sm text-[var(--muted-text)]">
                        Total Reports
                    </CardTitle>
                    <CardContent className="text-2xl font-semibold">
                    {analytics.byType.reduce((a, b) => a + b.count, 0)}
                    </CardContent>
                </Card>

                <Card 
                className="cursor-pointer hover:shadow-lg transition"
                onClick={() => {
                    setFilters({ status: "open" });
                    setActivePreset(null);
                    setPage(1);
                }}
                >
                    <CardTitle className="text-sm text-[var(--muted-text)]">
                        Open Reports
                    </CardTitle>
                    <CardContent className="text-2xl font-semibold">
                    {analytics.byStatus.find((s) => s.status === "open")?.count || 0}
                    </CardContent>
                </Card>

                <Card 
                className="cursor-pointer hover:shadow-lg transition"
                onClick={() => {
                    setFilters({ status: "resolved" });
                    setActivePreset(null);
                    setPage(1);
                }}
                >
                    <CardTitle className="text-sm text-[var(--muted-text)]">
                        Resolved Reports
                    </CardTitle>
                    <CardContent className="text-2xl font-semibold">
                    {analytics.byStatus.find((s) => s.status === "resolved")?.count || 0}
                    </CardContent>
                </Card>
                </div>
            )}

            {/* Analytics Charts */}
            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Trends */}
                <Card>
                    <CardTitle>Weekly Trends</CardTitle>
                    <CardContent className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.trends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="count" stroke="rgb(var(--color-accent))" />
                        </LineChart>
                    </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Breakdown by Type */}
                <Card>
                    <CardTitle>Reports by Type</CardTitle>
                    <CardContent className="h-[250px] flex justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                        <Pie
                            data={analytics.byType}
                            dataKey="count"
                            nameKey="type"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                        >
                            {analytics.byType.map((_, index) => (
                            <Cell
                                key={index}
                                fill={`hsl(${(index * 60) % 360}, 70%, 50%)`}
                            />
                            ))}
                        </Pie>
                        <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    </CardContent>
                </Card>
                </div>
            )}

            {/* Filter Presets */}
            <Card>
                <div className="flex items-center justify-between p-4">
                <h2 className="text-xl font-semibold">Filter Presets</h2>
                <Button 
                //     createPreset.mutate({
                //   name: `Preset ${Date.now()}`,
                //   filters: { status: "open" },
                // })
                // TODO... refactor if need be
                onClick={() => {
                    const preset = presets.find((p) => p.id === activePreset);
                    if (preset) {
                        savePreset.mutate({
                            name: preset.name,
                            filters: filters 
                        })
                    }
                }} 
                disabled={savePreset.isPending}
                >
                    {savePreset.isPending ? (
                        <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    ) : (
                        <PlusCircle className="h-4 w-4 mr-2" />
                    )}
                    Save Preset
                </Button>
                </div>

                <CardContent>
                {presets.length === 0 ? (
                    <p className="text-gray-400">No presets yet</p>
                ) : (
                    <div className="flex items-center gap-4">
                    <Select
                        // className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm cursor-pointer border"
                        onValueChange={(presetId: string) => {
                            setActivePreset(presetId);
                            const preset = presets.find((p) => p.id === presetId);
                            if (preset) {
                                setFilters(preset.filters);
                                setPage(1);
                            }
                        }}
                        value={activePreset ?? undefined}
                    >
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Choose preset" />
                        </SelectTrigger>
                        <SelectContent>
                        {presets.map((preset) => (
                            <SelectItem 
                            className={`${activePreset === preset.id
                                ? "bg-[var(--accent)] text-white"
                                : "bg-[var(--card)] text-[var(--text)]"}`
                            }
                                key={preset.id} 
                                value={preset.id}
                            >
                            {preset.name}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>

                    {activePreset && (
                        <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deletePreset.mutate(activePreset)}
                        disabled={deletePreset.isPending}
                        >
                        {deletePreset.isPending ? (
                            <Loader2 className="animate-spin h-4 w-4 mr-2" />
                        ) : (
                            <Trash2 className="h-4 w-4 mr-2" />
                        )}
                        Delete
                        </Button>
                    )}
                    </div>
                )}
                </CardContent>
            </Card>


            {/* Reports Table */}
            <Card>
                <CardTitle className="p-4">Reports</CardTitle>
                <CardContent>
                <table className="w-full border-collapse">
                    <thead>
                    <tr className="border-b text-left">
                        <th 
                        className="p-2 cursor-pointer" 
                        onClick={() => setSort("type:asc")}
                        >
                        Type
                        </th>
                        <th 
                        className="p-2 cursor-pointer" 
                        onClick={() => setSort("status:asc")}
                        >
                        Status
                        </th>
                        <th 
                        className="p-2 cursor-pointer" 
                        onClick={() => setSort("createdAt:desc")}
                        >
                        Created
                        </th>
                    </tr>
                    </thead>
                    <tbody>
                    {reports.length === 0 ? (
                        <tr>
                        <td colSpan={3} className="p-4 text-center text-gray-500">
                            No reports found
                        </td>
                        </tr>
                    ) : (
                        reports.map((report: Report) => (
                            <ReportWrapper 
                            key={report.id} 
                            report={report}
                            refetch={refetch}
                            />
                        ))
                    )}
                    </tbody>
                </table>

                {/* Pagination Controls */}
                <div className="flex justify-between items-center mt-4">
                    <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                    </Button>

                    <span>
                    Page {pagination.page} of{" "}
                    {Math.ceil(pagination.total / pagination.pageSize)}
                    </span>

                    <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page * pageSize >= pagination.total}
                    >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                </div>
                </CardContent>
            </Card>
        </div>
        // </div>
    )
}

interface ReportWrapperProps {
    report: Report
    refetch: () => void
}

function ReportWrapper({
    report,
    refetch
}: ReportWrapperProps) {
    const auth = useAuth();
    const rbac = useRBAC(auth, {});
    const router = useRouter();
    const queryClient = useQueryClient();

    
    const deleteMutation = useMutation({
        mutationFn: () => reportsApi.deleteReport(report.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reports"] });
            refetch();
        },
    })

    const restoreMutation = useMutation({
        mutationFn: () => reportsApi.restoreReport(report.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reports"] });
            refetch();
        },
    })

    return (
            <tr
            key={report.id}
            className={`border border-[rgb(var(--color-border))] ${
                report.deletedAt ? "opacity-50 line-through" : ""
            }`}
            >
            {/* <td className="p-2">{report.title}</td> */}
            <td className="p-2">{report.type}</td>
            <td className="p-2">{report.status}</td>
            <td className="p-2">{new Date(report.createdAt).toLocaleDateString()}</td>
            <td className="p-2 flex gap-2">
                <Link href={`/dashboard/reports/${report.id}`}>
                <Button size="sm">View</Button>
                </Link>
                <SoftDeleteControls
                    isDeleted={!!report.deletedAt}
                    canDelete={rbac.canDelete}
                    canRestore={rbac.canRestore}
                    onDelete={() => deleteMutation.mutate()}
                    onRestore={() => restoreMutation.mutate()}
                    disabled={deleteMutation.isPending || restoreMutation.isPending}
                    // onDelete={() => reportsApi.delete(report.id).then(() => {
                    //     queryClient.invalidateQueries({ queryKey: ["reports"] });
                    //     refetch();

                    // })}
                    // onRestore={() => reportsApi.restore(report.id).then(() => {
                    //     queryClient.invalidateQueries({ queryKey: ["reports"] });
                    //     refetch();
                    // })}
                />
            </td>
            </tr>
        )
}
