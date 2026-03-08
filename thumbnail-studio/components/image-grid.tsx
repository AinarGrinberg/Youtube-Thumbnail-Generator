"use client";

import { ImageCard, ListCard, SkeletonCard } from "./image-card";
import type { ImageRecord } from "@/lib/db";

interface ImageGridProps {
  images: ImageRecord[];
  loading: boolean;
  generating: boolean;
  viewMode: "grid" | "list";
  onImageClick: (image: ImageRecord) => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number, current: boolean) => void;
}

export function ImageGrid({ images, loading, generating, viewMode, onImageClick, onDelete, onToggleFavorite }: ImageGridProps) {
  if (loading) {
    return (
      <div className={viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 p-4" : "flex flex-col gap-2 p-4"}>
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (images.length === 0 && !generating) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <p className="text-lg">No images yet</p>
        <p className="text-sm mt-1">Generate a thumbnail or upload reference images to get started</p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-2 p-4">
        {generating && <SkeletonCard />}
        {images.map((image) => (
          <ListCard
            key={image.id}
            image={image}
            onClick={() => onImageClick(image)}
            onDelete={onDelete}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 p-4">
      {generating && <SkeletonCard />}
      {images.map((image) => (
        <ImageCard
          key={image.id}
          image={image}
          onClick={() => onImageClick(image)}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}
