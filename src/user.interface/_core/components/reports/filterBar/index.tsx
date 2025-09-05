/* eslint-disable @typescript-eslint/no-explicit-any */
// components/reports/FilterBar.tsx
import { reportsApi } from "@/user.interface/_core/services/api/reportsApi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface FilterBarProps {
    filters: any 
    setFilters: (filter: any ) => void
}

export function FilterBar({ 
    filters, 
    setFilters 
}: FilterBarProps) {
    const queryClient = useQueryClient();
    
    const { data:presets } = useQuery({
        queryKey: ["reportPresets"], 
        queryFn: reportsApi.listFilterPresets
    })

    const savePresetMutation = useMutation({
        mutationFn: (payload: { name: string, filters: any }) =>
            reportsApi.createFilterPreset(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reportPresets"] });
        },
    });

        if (!presets) return <p>No presets found</p>;

    return (
            <div className="flex gap-2 items-center">
            <button
                className="px-3 py-1 bg-[rgb(var(--color-accent))] text-white rounded"
                onClick={() => {
                    const name = prompt("Preset name?");
                    if (name) savePresetMutation.mutate({ name, filters });
                }}
            >
                Save Filter
            </button>

            <select
            title="Select Preset"
                onChange={(e) => {
                    const preset = presets?.find((p) => p.id === e.target.value);
                    if (preset) setFilters(preset?.filters);
                }}
            >
                <option value="">
                    Presets
                </option>
                {presets?.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.name}
                    </option>
                ))}
            </select>
            </div>
    )
}
