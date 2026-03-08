"use client";

import { useState } from "react";
import { X, Sparkles, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";

interface YouTubeAnalyzerModalProps {
  url: string;
  onClose: () => void;
  onAnalyze: (url: string) => Promise<any>;
  onUseStyle: (analysis: any) => void;
}

export function YouTubeAnalyzerModal({ url, onClose, onAnalyze, onUseStyle }: YouTubeAnalyzerModalProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await onAnalyze(url);
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h2 className="text-lg font-semibold text-white">YouTube Thumbnail Analyzer</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-zinc-800 rounded-lg p-3">
            <p className="text-sm text-zinc-400 mb-1">URL detected:</p>
            <p className="text-sm text-orange-400 break-all">{url}</p>
          </div>

          {!result && !loading && (
            <Button onClick={handleAnalyze} className="w-full bg-orange-600 hover:bg-orange-500">
              <Sparkles className="w-4 h-4 mr-2" /> Analyze Thumbnail Style
            </Button>
          )}

          {loading && (
            <div className="flex items-center justify-center py-8">
              <Sparkles className="w-6 h-6 text-orange-500 animate-spin mr-2" />
              <span className="text-zinc-400">Analyzing thumbnail...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-sm">{error}</div>
          )}

          {result && (
            <>
              {result.image && (
                <div className="rounded-lg overflow-hidden">
                  <img src={result.image.filepath} alt="YouTube thumbnail" className="w-full" />
                </div>
              )}

              {result.analysis && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-white">Style Analysis</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(result.analysis).map(([key, value]) => (
                      <div key={key} className="bg-zinc-800 rounded-lg p-2">
                        <p className="text-zinc-500 text-xs capitalize">{key.replace(/([A-Z])/g, " $1")}</p>
                        <p className="text-zinc-200 mt-0.5">
                          {Array.isArray(value) ? (
                            <span className="flex flex-wrap gap-1 mt-1">
                              {(value as string[]).map((v, i) => (
                                <span
                                  key={i}
                                  className="inline-block px-2 py-0.5 bg-zinc-700 rounded text-xs"
                                  style={v.startsWith("#") ? { backgroundColor: v, color: "white" } : {}}
                                >
                                  {v}
                                </span>
                              ))}
                            </span>
                          ) : (
                            String(value)
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={() => onUseStyle(result.analysis)}
                  className="flex-1 bg-orange-600 hover:bg-orange-500"
                >
                  <Palette className="w-4 h-4 mr-2" /> Use Style for Generation
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
