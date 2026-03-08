"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Send, Paperclip, Puzzle, Loader2, Youtube } from "lucide-react";
import { MentionAutocomplete } from "./mention-autocomplete";
import type { ImageRecord } from "@/lib/db";

interface PromptBarProps {
  images: ImageRecord[];
  onGenerate: (prompt: string, referenceIds: number[], model: string, aspectRatio: string, resolution: string) => void;
  onUpload: () => void;
  onToggleElements: () => void;
  onYouTubeDetected: (url: string) => void;
  generating: boolean;
  attachedImages: ImageRecord[];
  onAttach: (image: ImageRecord) => void;
  onDetach: (id: number) => void;
}

export function PromptBar({
  images,
  onGenerate,
  onUpload,
  onToggleElements,
  onYouTubeDetected,
  generating,
  attachedImages,
  onAttach,
  onDetach,
}: PromptBarProps) {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("gemini-3-pro-image-preview");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [resolution, setResolution] = useState("1K");
  const [showMention, setShowMention] = useState(false);

  // Load saved defaults from localStorage
  useEffect(() => {
    const loadDefaults = () => {
      const savedModel = localStorage.getItem("default_model");
      const savedResolution = localStorage.getItem("default_resolution");
      if (savedModel) setModel(savedModel);
      if (savedResolution) setResolution(savedResolution);
    };
    loadDefaults();

    // Listen for changes (e.g. when settings modal saves)
    window.addEventListener("storage", loadDefaults);
    window.addEventListener("settings-updated", loadDefaults);
    return () => {
      window.removeEventListener("storage", loadDefaults);
      window.removeEventListener("settings-updated", loadDefaults);
    };
  }, []);
  const [mentionQuery, setMentionQuery] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [showYtInput, setShowYtInput] = useState(false);
  const [ytInputValue, setYtInputValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(() => {
    if (!prompt.trim() || generating) return;
    onGenerate(
      prompt.trim(),
      attachedImages.map((i) => i.id),
      model,
      aspectRatio,
      resolution
    );
    setPrompt("");
  }, [prompt, generating, attachedImages, model, aspectRatio, resolution, onGenerate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setPrompt(value);

    // Check for @ mentions
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPos);
    const atMatch = textBeforeCursor.match(/@(\w*)$/);

    if (atMatch) {
      setShowMention(true);
      setMentionQuery(atMatch[1]);
    } else {
      setShowMention(false);
    }

    // Check for YouTube URLs — extract and remove from prompt
    const ytMatch = value.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
    if (ytMatch) {
      const cleanedPrompt = value.replace(ytMatch[0], "").trim();
      setPrompt(cleanedPrompt);
      onYouTubeDetected(ytMatch[0]);
    }
  };

  const handleMentionSelect = (image: ImageRecord) => {
    // Replace @query with [@ImageName]
    const cursorPos = textareaRef.current?.selectionStart || 0;
    const textBeforeCursor = prompt.slice(0, cursorPos);
    const textAfterCursor = prompt.slice(cursorPos);
    const newBefore = textBeforeCursor.replace(/@\w*$/, `[@${image.name}] `);
    setPrompt(newBefore + textAfterCursor);
    setShowMention(false);
    onAttach(image);
    textareaRef.current?.focus();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const imageId = e.dataTransfer.getData("imageId");
    if (imageId) {
      const img = images.find((i) => i.id === Number(imageId));
      if (img && !attachedImages.find((a) => a.id === img.id)) {
        onAttach(img);
      }
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [prompt]);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 z-40">
      {/* Attached images */}
      {attachedImages.length > 0 && (
        <div className="flex gap-2 px-4 pt-2">
          {attachedImages.map((img) => (
            <div key={img.id} className="relative w-12 h-12 rounded-lg overflow-hidden ring-1 ring-orange-500/50 flex-shrink-0">
              <img src={img.filepath} alt={img.name} className="w-full h-full object-cover" />
              <button
                onClick={() => onDetach(img.id)}
                className="absolute -top-1 -right-1 bg-red-500 rounded-full w-4 h-4 text-[10px] text-white flex items-center justify-center leading-none"
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main input */}
      <div className="flex items-end gap-2 px-4 py-3 relative">
        <div
          className={`flex-1 relative transition-all ${isDragOver ? "ring-2 ring-orange-500 rounded-lg" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          <textarea
            ref={textareaRef}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-white resize-none placeholder:text-zinc-500 focus:ring-1 focus:ring-orange-500 focus:outline-none focus:border-orange-500/50"
            placeholder="Type your prompt here... use @ to reference an image"
            rows={1}
            value={prompt}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          {showMention && (
            <MentionAutocomplete
              query={mentionQuery}
              images={images}
              onSelect={handleMentionSelect}
              onClose={() => setShowMention(false)}
              position={{ bottom: 50, left: 0 }}
            />
          )}
        </div>
        <button
          onClick={handleSubmit}
          disabled={generating || !prompt.trim()}
          className="bg-orange-600 hover:bg-orange-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white rounded-lg p-2.5 transition-colors flex-shrink-0"
        >
          {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </div>

      {/* YouTube URL input */}
      {showYtInput && (
        <div className="flex items-center gap-2 px-4 py-2">
          <input
            type="text"
            value={ytInputValue}
            onChange={(e) => setYtInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && ytInputValue.trim()) {
                onYouTubeDetected(ytInputValue.trim());
                setYtInputValue("");
                setShowYtInput(false);
              }
              if (e.key === "Escape") {
                setYtInputValue("");
                setShowYtInput(false);
              }
            }}
            placeholder="Paste YouTube URL and press Enter..."
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-zinc-500 focus:ring-1 focus:ring-orange-500 focus:outline-none focus:border-orange-500/50"
            autoFocus
          />
          <button
            onClick={() => { setYtInputValue(""); setShowYtInput(false); }}
            className="text-zinc-500 hover:text-white text-xs"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Bottom controls */}
      <div className="flex items-center gap-3 px-4 pb-3 text-sm text-zinc-400 flex-wrap">
        <button onClick={onUpload} className="flex items-center gap-1 hover:text-white transition-colors">
          <Paperclip className="w-4 h-4" /> Add Images
        </button>
        <button onClick={() => setShowYtInput(!showYtInput)} className="flex items-center gap-1 hover:text-white transition-colors">
          <Youtube className="w-4 h-4" /> YouTube
        </button>
        <button onClick={onToggleElements} className="flex items-center gap-1 hover:text-white transition-colors">
          <Puzzle className="w-4 h-4" /> Elements
        </button>
        <select
          value={aspectRatio}
          onChange={(e) => setAspectRatio(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-sm text-zinc-300 cursor-pointer"
        >
          <option value="16:9">16:9</option>
          <option value="9:16">9:16</option>
          <option value="1:1">1:1</option>
          <option value="4:3">4:3</option>
          <option value="3:2">3:2</option>
        </select>
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-sm text-zinc-300 ml-auto cursor-pointer"
        >
          <option value="gemini-3-pro-image-preview">Nano Banana Pro (Best)</option>
          <option value="gemini-2.5-flash-preview-image-generation">Gemini 2.5 Flash</option>
          <option value="gemini-2.5-pro-preview-image-generation">Gemini 2.5 Pro</option>
        </select>
        <select
          value={resolution}
          onChange={(e) => setResolution(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-sm text-zinc-300 cursor-pointer"
        >
          <option value="1K">1K</option>
          <option value="2K">2K</option>
          <option value="4K">4K</option>
        </select>
      </div>
    </div>
  );
}
