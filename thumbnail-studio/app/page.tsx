"use client";

import { useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { TopBar } from "@/components/top-bar";
import { FilterTabs } from "@/components/filter-tabs";
import { ImageGrid } from "@/components/image-grid";
import { PromptBar } from "@/components/prompt-bar";
import { ImageLightbox } from "@/components/image-lightbox";
import { YouTubeAnalyzerModal } from "@/components/youtube-analyzer-modal";
import { ElementsPanel } from "@/components/elements-panel";
import { SettingsModal } from "@/components/settings-modal";
import { useImages } from "@/hooks/use-images";
import { useGenerate } from "@/hooks/use-generate";
import type { ImageRecord } from "@/lib/db";

export default function Home() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showElements, setShowElements] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<ImageRecord | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState<string | null>(null);
  const [attachedImages, setAttachedImages] = useState<ImageRecord[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { images, loading, deleteImage, toggleFavorite, uploadImage, addImage, fetchImages } = useImages(activeFilter);
  const { generate, analyzeYouTube, generating } = useGenerate();

  // Compute counts from filtered images
  const allImagesHook = useImages("all");
  const counts = {
    all: allImagesHook.images.length,
    generated: allImagesHook.images.filter((i) => i.type === "generated").length,
    reference: allImagesHook.images.filter((i) => i.type === "reference").length,
    inspiration: allImagesHook.images.filter((i) => i.type === "inspiration").length,
  };

  const handleGenerate = useCallback(
    async (prompt: string, referenceIds: number[], model: string, aspectRatio: string, resolution: string) => {
      try {
        const result = await generate({ prompt, model, aspectRatio, resolution, referenceImageIds: referenceIds });
        addImage(result);
        setAttachedImages([]);
        toast.success("Thumbnail generated!");
      } catch (err: any) {
        toast.error(err.message || "Generation failed");
      }
    },
    [generate, addImage]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      await deleteImage(id);
      toast.success("Image deleted");
    },
    [deleteImage]
  );

  const handleAttach = useCallback((image: ImageRecord) => {
    setAttachedImages((prev) => {
      if (prev.find((i) => i.id === image.id)) return prev;
      return [...prev, image];
    });
  }, []);

  const handleDetach = useCallback((id: number) => {
    setAttachedImages((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const handleUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;
      for (let i = 0; i < files.length; i++) {
        try {
          await uploadImage(files[i], "reference", files[i].name);
          toast.success(`Uploaded ${files[i].name}`);
        } catch {
          toast.error(`Failed to upload ${files[i].name}`);
        }
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [uploadImage]
  );

  const handleYouTubeDetected = useCallback((url: string) => {
    setYoutubeUrl(url);
  }, []);

  const handleYouTubeAnalyze = useCallback(
    async (url: string) => {
      const result = await analyzeYouTube(url);
      addImage(result.image);
      await fetchImages();
      return result;
    },
    [analyzeYouTube, addImage, fetchImages]
  );

  const handleUseStyle = useCallback((analysis: any) => {
    if (!analysis) return;
    toast.success("Style notes saved! Use them in your next prompt.");
    setYoutubeUrl(null);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-zinc-950">
      <TopBar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onToggleElements={() => setShowElements(!showElements)}
        onOpenSettings={() => setShowSettings(true)}
      />

      <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} counts={counts} />

      <main className="flex-1 overflow-y-auto pb-64">
        <ImageGrid
          images={images}
          loading={loading}
          generating={generating}
          viewMode={viewMode}
          onImageClick={setLightboxImage}
          onDelete={handleDelete}
          onToggleFavorite={toggleFavorite}
        />
      </main>

      <PromptBar
        images={allImagesHook.images}
        onGenerate={handleGenerate}
        onUpload={handleUpload}
        onToggleElements={() => setShowElements(!showElements)}
        onYouTubeDetected={handleYouTubeDetected}
        generating={generating}
        attachedImages={attachedImages}
        onAttach={handleAttach}
        onDetach={handleDetach}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {lightboxImage && (
        <ImageLightbox
          image={lightboxImage}
          images={images}
          onClose={() => setLightboxImage(null)}
          onNavigate={setLightboxImage}
          onInsertToPrompt={(img) => {
            handleAttach(img);
            setLightboxImage(null);
            toast.success(`${img.name} attached as reference`);
          }}
          onDelete={handleDelete}
        />
      )}

      {youtubeUrl && (
        <YouTubeAnalyzerModal
          url={youtubeUrl}
          onClose={() => setYoutubeUrl(null)}
          onAnalyze={handleYouTubeAnalyze}
          onUseStyle={handleUseStyle}
        />
      )}

      <ElementsPanel open={showElements} onClose={() => setShowElements(false)} />
      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
