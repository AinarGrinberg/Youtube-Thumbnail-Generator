import { NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { extractVideoId } from "@/lib/utils";
import db from "@/lib/db";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
    }

    // Try to fetch the thumbnail in order of quality
    const thumbnailUrls = [
      `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/0.jpg`,
    ];

    let imageBuffer: Buffer | null = null;
    let fetchedUrl = "";

    for (const thumbUrl of thumbnailUrls) {
      try {
        const res = await fetch(thumbUrl);
        if (res.ok) {
          const arrayBuffer = await res.arrayBuffer();
          imageBuffer = Buffer.from(arrayBuffer);
          fetchedUrl = thumbUrl;
          // Check if we got a valid image (maxresdefault sometimes returns a tiny placeholder)
          if (imageBuffer.length > 5000) break;
        }
      } catch {
        continue;
      }
    }

    if (!imageBuffer) {
      return NextResponse.json({ error: "Could not fetch YouTube thumbnail" }, { status: 404 });
    }

    // Save the thumbnail
    const filename = `yt_${videoId}_${Date.now()}.jpg`;
    const filepath = `/uploads/inspiration/${filename}`;
    const inspoDir = path.join(process.cwd(), "public", "uploads", "inspiration");
    if (!fs.existsSync(inspoDir)) {
      fs.mkdirSync(inspoDir, { recursive: true });
    }
    fs.writeFileSync(path.join(process.cwd(), "public", filepath), imageBuffer);

    // Analyze with Gemini
    const ai = getGeminiClient();
    const base64 = imageBuffer.toString("base64");

    const analysisResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { inlineData: { mimeType: "image/jpeg", data: base64 } },
        {
          text: `Analyze this YouTube thumbnail in detail. Return a JSON object with these fields:
- composition: description of the layout and composition
- colorPalette: array of 5-6 dominant hex color codes
- textContent: any text visible in the thumbnail
- fontStyle: description of the font style used
- expression: facial expression or emotion of people shown
- backgroundTechnique: how the background is created
- overlayElements: any graphic overlays, badges, arrows, etc.
- psychologicalTrigger: what makes this thumbnail clickable
- styleCategory: one of "talking-head", "dramatic", "text-heavy", "collage", "minimalist", "reaction", "tutorial", "comparison"

Return ONLY valid JSON, no markdown code blocks.`,
        },
      ],
    });

    let analysis = "{}";
    if (analysisResponse.candidates?.[0]?.content?.parts) {
      for (const part of analysisResponse.candidates[0].content.parts) {
        if (part.text) {
          // Clean up potential markdown code blocks
          analysis = part.text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
          break;
        }
      }
    }

    // Save to DB
    const result = db
      .prepare(
        `INSERT INTO images (name, filename, filepath, type, source_url, style_analysis)
         VALUES (?, ?, ?, 'inspiration', ?, ?)`
      )
      .run(`YouTube - ${videoId}`, filename, filepath, url, analysis);

    const newImage = db.prepare("SELECT * FROM images WHERE id = ?").get(result.lastInsertRowid);

    return NextResponse.json({
      image: newImage,
      analysis: JSON.parse(analysis),
    });
  } catch (error: any) {
    console.error("YouTube analysis error:", error);
    return NextResponse.json({ error: error.message || "Analysis failed" }, { status: 500 });
  }
}
