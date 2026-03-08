"use client";

import { useState } from "react";
import { Heart, Trash2, Sparkles, Camera, Lightbulb } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { ImageRecord } from "@/lib/db";

interface ImageCardProps {
  image: ImageRecord;
  onClick: () => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number, current: boolean) => void;
}

export function ImageCard({ image, onClick, onDelete, onToggleFavorite }: ImageCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const typeBadge = {
    generated: { icon: Sparkles, label: "Generated", color: "bg-emerald-500/80" },
    reference: { icon: Camera, label: "Ref", color: "bg-blue-500/80" },
    inspiration: { icon: Lightbulb, label: "Inspo", color: "bg-purple-500/80" },
  }[image.type];

  return (
    <div
      className="relative group rounded-lg overflow-hidden ring-1 ring-zinc-800 hover:ring-2 hover:ring-orange-500 transition-all cursor-pointer animate-fadeIn bg-zinc-900"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("imageId", String(image.id));
        e.dataTransfer.effectAllowed = "copy";
      }}
    >
      {/* Aspect ratio container */}
      <div className="aspect-video relative">
        {!loaded && <Skeleton className="absolute inset-0" />}
        <img
          src={image.filepath}
          alt={image.name}
          className={`w-full h-full object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setLoaded(true)}
          draggable={false}
        />

        {/* Type badge - always visible */}
        <div className={`absolute bottom-2 left-2 ${typeBadge.color} text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1`}>
          <typeBadge.icon className="w-3 h-3" />
          {typeBadge.label}
        </div>

        {/* Favorite icon - visible if favorited or on hover */}
        {(image.is_favorite || hovered) && (
          <button
            className={`absolute top-2 right-2 p-1 rounded-full transition-all ${
              image.is_favorite
                ? "text-red-500 bg-black/40"
                : "text-white/70 bg-black/40 opacity-0 group-hover:opacity-100"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(image.id, !!image.is_favorite);
            }}
          >
            <Heart className={`w-4 h-4 ${image.is_favorite ? "fill-current" : ""}`} />
          </button>
        )}

        {/* Hover overlay */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity ${hovered ? "opacity-100" : "opacity-0"}`}>
          <div className="absolute bottom-2 right-2 flex gap-1">
            <button
              className="p-1 rounded bg-black/50 text-white/70 hover:text-red-400 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(image.id);
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ListCard({ image, onClick, onDelete, onToggleFavorite }: ImageCardProps) {
  const typeBadge = {
    generated: { icon: Sparkles, label: "Generated", color: "bg-emerald-500/80" },
    reference: { icon: Camera, label: "Ref", color: "bg-blue-500/80" },
    inspiration: { icon: Lightbulb, label: "Inspo", color: "bg-purple-500/80" },
  }[image.type];

  return (
    <div
      className="flex items-center gap-3 rounded-lg ring-1 ring-zinc-800 hover:ring-2 hover:ring-orange-500 transition-all cursor-pointer animate-fadeIn bg-zinc-900 p-2 group"
      onClick={onClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("imageId", String(image.id));
        e.dataTransfer.effectAllowed = "copy";
      }}
    >
      <div className="w-32 h-20 rounded-md overflow-hidden flex-shrink-0">
        <img src={image.filepath} alt={image.name} className="w-full h-full object-cover" draggable={false} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-zinc-100 truncate">{image.name}</p>
        {image.prompt && <p className="text-xs text-zinc-500 truncate mt-0.5">{image.prompt}</p>}
        <div className="flex items-center gap-2 mt-1">
          <div className={`${typeBadge.color} text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1 w-fit`}>
            <typeBadge.icon className="w-3 h-3" />
            {typeBadge.label}
          </div>
          <span className="text-xs text-zinc-600">{new Date(image.created_at).toLocaleDateString()}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className={`p-1.5 rounded-full transition-all ${image.is_favorite ? "text-red-500" : "text-zinc-400 hover:text-red-500"}`}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(image.id, !!image.is_favorite); }}
        >
          <Heart className={`w-4 h-4 ${image.is_favorite ? "fill-current" : ""}`} />
        </button>
        <button
          className="p-1.5 rounded-full text-zinc-400 hover:text-red-400 transition-colors"
          onClick={(e) => { e.stopPropagation(); onDelete(image.id); }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-lg overflow-hidden ring-1 ring-orange-500/50 bg-zinc-900 animate-pulse">
      <div className="aspect-video relative">
        <Skeleton className="absolute inset-0" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Sparkles className="w-6 h-6 text-orange-500 animate-spin" />
            <span className="text-xs text-orange-400">Generating...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
