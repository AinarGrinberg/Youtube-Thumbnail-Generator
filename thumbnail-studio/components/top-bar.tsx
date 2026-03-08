"use client";

import { Palette, LayoutGrid, List, PanelRightOpen, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopBarProps {
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  onToggleElements: () => void;
  onOpenSettings: () => void;
}

export function TopBar({ viewMode, onViewModeChange, onToggleElements, onOpenSettings }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-950">
      <div className="flex items-center gap-2">
        <Palette className="w-6 h-6 text-orange-500" />
        <h1 className="text-lg font-bold tracking-tight text-zinc-100">Ainar Studio</h1>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-zinc-900 rounded-lg p-0.5 border border-zinc-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewModeChange("grid")}
            className={`h-7 px-2 ${viewMode === "grid" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
          >
            <LayoutGrid className="w-4 h-4 mr-1" /> Grid
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewModeChange("list")}
            className={`h-7 px-2 ${viewMode === "list" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
          >
            <List className="w-4 h-4 mr-1" /> List
          </Button>
        </div>
        <Button variant="ghost" size="sm" onClick={onToggleElements} className="text-zinc-400 hover:text-white">
          <PanelRightOpen className="w-4 h-4 mr-1" /> Elements
        </Button>
        <Button variant="ghost" size="icon" onClick={onOpenSettings} className="text-zinc-400 hover:text-white">
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}
