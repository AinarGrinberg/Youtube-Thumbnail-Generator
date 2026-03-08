"use client";

import { useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Download, ImagePlus, Trash2, X } from "lucide-react";
import type { ImageRecord } from "@/lib/db";

interface ImageLightboxProps {
  image: ImageRecord;
  images: ImageRecord[];
  onClose: () => void;
  onNavigate: (image: ImageRecord) => void;
  onInsertToPrompt: (image: ImageRecord) => void;
  onDelete: (id: number) => void;
}

export function ImageLightbox({ image, images, onClose, onNavigate, onInsertToPrompt, onDelete }: ImageLightboxProps) {
  const currentIndex = images.findIndex((i) => i.id === image.id);

  const goNext = useCallback(() => {
    if (currentIndex < images.length - 1) {
      onNavigate(images[currentIndex + 1]);
    }
  }, [currentIndex, images, onNavigate]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      onNavigate(images[currentIndex - 1]);
    }
  }, [currentIndex, images, onNavigate]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, goNext, goPrev]);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = image.filepath;
    a.download = image.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ bottom: "140px" }}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 bg-black/50 rounded-full p-2 text-white/70 hover:text-white transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Left arrow */}
      {currentIndex > 0 && (
        <button
          onClick={goPrev}
          className="absolute left-4 z-10 bg-black/50 hover:bg-black/70 rounded-full p-3 text-white/70 hover:text-white transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Image */}
      <div className="relative z-10 max-w-[70vw] max-h-[70vh] group">
        <img
          src={image.filepath}
          alt={image.name}
          className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl"
        />

        {/* Hover action buttons */}
        <div className="absolute bottom-3 left-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => { onDelete(image.id); onClose(); }}
            className="bg-red-600/80 hover:bg-red-500 text-white rounded-lg px-3 py-1.5 text-sm flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
        <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleDownload}
            className="bg-black/60 hover:bg-black/80 text-white rounded-lg px-3 py-1.5 text-sm flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" /> Download
          </button>
          <button
            onClick={() => onInsertToPrompt(image)}
            className="bg-orange-600/80 hover:bg-orange-500 text-white rounded-lg px-3 py-1.5 text-sm flex items-center gap-1.5 transition-colors"
          >
            <ImagePlus className="w-4 h-4" /> Use as Reference
          </button>
        </div>

        {/* Image info */}
        <div className="absolute top-3 left-3 bg-black/60 rounded-lg px-2 py-1 text-xs text-white/70">
          {image.name}
          {image.prompt && <span className="text-white/50 ml-1">- {image.prompt.slice(0, 60)}...</span>}
        </div>
      </div>

      {/* Right arrow */}
      {currentIndex < images.length - 1 && (
        <button
          onClick={goNext}
          className="absolute right-4 z-10 bg-black/50 hover:bg-black/70 rounded-full p-3 text-white/70 hover:text-white transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Counter */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 rounded-full px-3 py-1 text-xs text-white/60">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}
