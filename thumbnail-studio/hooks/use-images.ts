"use client";

import { useState, useEffect, useCallback } from "react";
import type { ImageRecord } from "@/lib/db";

export function useImages(filter: string = "all") {
  const [images, setImages] = useState<ImageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImages = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("type", filter);
      const res = await fetch(`/api/images?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch images");
      const data = await res.json();
      setImages(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const deleteImage = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/images/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  }, []);

  const toggleFavorite = useCallback(async (id: number, current: boolean) => {
    try {
      const res = await fetch(`/api/images/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_favorite: !current }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setImages((prev) => prev.map((img) => (img.id === id ? updated : img)));
    } catch (err: any) {
      setError(err.message);
    }
  }, []);

  const uploadImage = useCallback(
    async (file: File, type: string = "reference", name?: string, category?: string) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      if (name) formData.append("name", name);
      if (category) formData.append("category", category);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const newImage = await res.json();
      setImages((prev) => [newImage, ...prev]);
      return newImage;
    },
    []
  );

  const addImage = useCallback((image: ImageRecord) => {
    setImages((prev) => [image, ...prev]);
  }, []);

  return { images, loading, error, fetchImages, deleteImage, toggleFavorite, uploadImage, addImage };
}
