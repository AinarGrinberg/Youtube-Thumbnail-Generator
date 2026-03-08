import { GoogleGenAI } from "@google/genai";

let _client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!_client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_key_here") {
      throw new Error("GEMINI_API_KEY is not configured. Set it in .env.local");
    }
    _client = new GoogleGenAI({ apiKey });
  }
  return _client;
}
