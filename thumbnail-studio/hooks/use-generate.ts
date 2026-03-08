"use client";

import { useState, useCallback } from "react";

interface GenerateOptions {
  prompt: string;
  model?: string;
  aspectRatio?: string;
  resolution?: string;
  referenceImageIds?: number[];
}

interface EditOptions {
  imageId: number;
  editPrompt: string;
  model?: string;
}

export function useGenerate() {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (options: GenerateOptions) => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setGenerating(false);
    }
  }, []);

  const editImage = useCallback(async (options: EditOptions) => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Edit failed");
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setGenerating(false);
    }
  }, []);

  const faceSwap = useCallback(
    async (thumbnailId: number, referencePhotoId: number, instructions?: string, model?: string) => {
      setGenerating(true);
      setError(null);
      try {
        const res = await fetch("/api/face-swap", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ thumbnailId, referencePhotoId, instructions, model }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Face swap failed");
        return data;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const analyzeYouTube = useCallback(async (url: string) => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setGenerating(false);
    }
  }, []);

  return { generate, editImage, faceSwap, analyzeYouTube, generating, error };
}
