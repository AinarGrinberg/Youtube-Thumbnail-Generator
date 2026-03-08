"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [apiKey, setApiKey] = useState("");
  const [defaultModel, setDefaultModel] = useState("gemini-3-pro-image-preview");
  const [defaultResolution, setDefaultResolution] = useState("1K");
  const [primaryColor, setPrimaryColor] = useState("#FF6B00");
  const [secondaryColor, setSecondaryColor] = useState("#0D0D0D");
  const [accentColor, setAccentColor] = useState("#FF8C00");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setApiKey(localStorage.getItem("gemini_api_key") || "");
      setDefaultModel(localStorage.getItem("default_model") || "gemini-3-pro-image-preview");
      setDefaultResolution(localStorage.getItem("default_resolution") || "1K");
      setPrimaryColor(localStorage.getItem("brand_primary") || "#FF6B00");
      setSecondaryColor(localStorage.getItem("brand_secondary") || "#0D0D0D");
      setAccentColor(localStorage.getItem("brand_accent") || "#FF8C00");
    }
  }, [open]);

  const handleSave = () => {
    localStorage.setItem("gemini_api_key", apiKey);
    localStorage.setItem("default_model", defaultModel);
    localStorage.setItem("default_resolution", defaultResolution);
    localStorage.setItem("brand_primary", primaryColor);
    localStorage.setItem("brand_secondary", secondaryColor);
    localStorage.setItem("brand_accent", accentColor);
    window.dispatchEvent(new Event("settings-updated"));
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h2 className="text-lg font-semibold text-white">Settings</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="text-sm text-zinc-400 block mb-1">Gemini API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key (uses .env.local by default)"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600"
            />
            <p className="text-xs text-zinc-600 mt-1">The app uses .env.local by default. This is for override only.</p>
          </div>

          <div>
            <label className="text-sm text-zinc-400 block mb-1">Default Model</label>
            <select
              value={defaultModel}
              onChange={(e) => setDefaultModel(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="gemini-3-pro-image-preview">Nano Banana Pro (Best)</option>
              <option value="gemini-2.5-flash-preview-image-generation">Gemini 2.5 Flash</option>
              <option value="gemini-2.5-pro-preview-image-generation">Gemini 2.5 Pro</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-zinc-400 block mb-1">Default Resolution</label>
            <select
              value={defaultResolution}
              onChange={(e) => setDefaultResolution(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="1K">1K</option>
              <option value="2K">2K</option>
              <option value="4K">4K</option>
            </select>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <h3 className="text-sm font-semibold text-white mb-3">Brand Preset</h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Primary</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs text-zinc-400">{primaryColor}</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Secondary</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs text-zinc-400">{secondaryColor}</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Accent</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs text-zinc-400">{accentColor}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
          <Button variant="ghost" onClick={onClose} className="text-zinc-400">Cancel</Button>
          <Button onClick={handleSave} className="bg-orange-600 hover:bg-orange-500 text-white">Save</Button>
        </div>
      </div>
    </div>
  );
}
