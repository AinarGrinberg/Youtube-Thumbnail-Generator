"use client";

import { X, Type, ArrowRight, Star, Square, Image } from "lucide-react";

interface ElementsPanelProps {
  open: boolean;
  onClose: () => void;
}

const categories = [
  { name: "Text Badges", icon: Type, items: ["NEW", "TOP 10", "SHOCKING", "MUST WATCH", "VS"] },
  { name: "Arrows", icon: ArrowRight, items: ["Right Arrow", "Left Arrow", "Circle Arrow", "Curved Arrow"] },
  { name: "Icons", icon: Star, items: ["Star", "Fire", "Lightning", "Check", "Cross"] },
  { name: "Borders", icon: Square, items: ["Glow Border", "Neon Frame", "Grunge Edge", "Clean Frame"] },
  { name: "Logos", icon: Image, items: ["YouTube Play", "Subscribe Button", "Like Button"] },
];

export function ElementsPanel({ open, onClose }: ElementsPanelProps) {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-80 bg-zinc-900 border-l border-zinc-800 z-30 transform transition-transform duration-300 ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-white">Elements</h2>
        <button onClick={onClose} className="text-zinc-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-6 overflow-y-auto h-[calc(100%-60px)]">
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 text-center">
          <p className="text-orange-400 text-sm font-medium">Coming Soon</p>
          <p className="text-zinc-500 text-xs mt-1">
            Drag-and-drop graphic elements will be available in a future update
          </p>
        </div>

        {categories.map((cat) => (
          <div key={cat.name}>
            <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2 mb-2">
              <cat.icon className="w-4 h-4 text-zinc-500" /> {cat.name}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {cat.items.map((item) => (
                <div
                  key={item}
                  className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-center text-xs text-zinc-400 cursor-not-allowed opacity-50"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
