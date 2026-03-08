"use client";

import { Badge } from "@/components/ui/badge";

interface FilterTabsProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  counts: { all: number; generated: number; reference: number; inspiration: number };
}

const filters = [
  { key: "all", label: "All" },
  { key: "generated", label: "Generated" },
  { key: "reference", label: "References" },
  { key: "inspiration", label: "Inspiration" },
];

export function FilterTabs({ activeFilter, onFilterChange, counts }: FilterTabsProps) {
  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-zinc-800 bg-zinc-950/50">
      {filters.map((f) => {
        const count = counts[f.key as keyof typeof counts] || 0;
        const isActive = activeFilter === f.key;
        return (
          <button
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            }`}
          >
            {f.label}
            <Badge
              variant="secondary"
              className={`text-xs px-1.5 py-0 h-5 ${
                isActive ? "bg-zinc-700 text-zinc-200" : "bg-zinc-800 text-zinc-500"
              }`}
            >
              {count}
            </Badge>
          </button>
        );
      })}
    </div>
  );
}
