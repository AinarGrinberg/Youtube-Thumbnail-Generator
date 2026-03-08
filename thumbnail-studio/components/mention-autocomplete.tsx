"use client";

import { useState, useEffect, useRef } from "react";
import { Sparkles, Camera, Lightbulb } from "lucide-react";
import type { ImageRecord } from "@/lib/db";

interface MentionAutocompleteProps {
  query: string;
  images: ImageRecord[];
  onSelect: (image: ImageRecord) => void;
  onClose: () => void;
  position: { bottom: number; left: number };
}

export function MentionAutocomplete({ query, images, onSelect, onClose, position }: MentionAutocompleteProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filtered = images.filter((img) =>
    img.name.toLowerCase().includes(query.toLowerCase())
  );

  // Sort: references first, then generated, then inspiration
  const sorted = [...filtered].sort((a, b) => {
    const order = { reference: 0, generated: 1, inspiration: 2 };
    return (order[a.type] || 0) - (order[b.type] || 0);
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, sorted.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && sorted[selectedIndex]) {
        e.preventDefault();
        onSelect(sorted[selectedIndex]);
      } else if (e.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [sorted, selectedIndex, onSelect, onClose]);

  if (sorted.length === 0) return null;

  const typeIcon = {
    generated: <Sparkles className="w-3 h-3 text-emerald-400" />,
    reference: <Camera className="w-3 h-3 text-blue-400" />,
    inspiration: <Lightbulb className="w-3 h-3 text-purple-400" />,
  };

  return (
    <div
      ref={ref}
      className="absolute z-50 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl overflow-hidden max-h-64 overflow-y-auto w-72"
      style={{ bottom: position.bottom, left: position.left }}
    >
      {sorted.slice(0, 20).map((img, i) => (
        <button
          key={img.id}
          className={`flex items-center gap-2 w-full px-3 py-2 text-left text-sm transition-colors ${
            i === selectedIndex ? "bg-zinc-800 text-white" : "text-zinc-300 hover:bg-zinc-800/50"
          }`}
          onClick={() => onSelect(img)}
          onMouseEnter={() => setSelectedIndex(i)}
        >
          <div className="w-8 h-8 rounded overflow-hidden flex-shrink-0 bg-zinc-800">
            <img src={img.filepath} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate">{img.name}</p>
          </div>
          {typeIcon[img.type]}
        </button>
      ))}
    </div>
  );
}
