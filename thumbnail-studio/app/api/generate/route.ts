import { NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { getMimeType } from "@/lib/utils";
import db, { type ImageRecord } from "@/lib/db";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, model, aspectRatio, resolution, referenceImageIds } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const ai = getGeminiClient();

    const contents: any[] = [];

    // Add reference images first if provided
    if (referenceImageIds?.length > 0) {
      for (const imageId of referenceImageIds) {
        const imageRecord = db
          .prepare("SELECT * FROM images WHERE id = ?")
          .get(imageId) as ImageRecord | undefined;
        if (imageRecord) {
          const imagePath = path.join(process.cwd(), "public", imageRecord.filepath);
          if (fs.existsSync(imagePath)) {
            const imageBuffer = fs.readFileSync(imagePath);
            const base64 = imageBuffer.toString("base64");
            const mimeType = getMimeType(imageRecord.filename);
            contents.push({
              inlineData: { mimeType, data: base64 },
            });
          }
        }
      }
    }

    contents.push({ text: prompt });

    const selectedModel = model || "gemini-3-pro-image-preview";

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      return NextResponse.json({ error: "No response from Gemini" }, { status: 500 });
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const buffer = Buffer.from(part.inlineData.data!, "base64");
        const filename = `thumb_${Date.now()}.png`;
        const filepath = `/generated/${filename}`;

        const genDir = path.join(process.cwd(), "public", "generated");
        if (!fs.existsSync(genDir)) {
          fs.mkdirSync(genDir, { recursive: true });
        }

        fs.writeFileSync(path.join(process.cwd(), "public", filepath), buffer);

        const result = db
          .prepare(
            `INSERT INTO images (name, filename, filepath, type, prompt, model, aspect_ratio, resolution, reference_image_ids)
             VALUES (?, ?, ?, 'generated', ?, ?, ?, ?, ?)`
          )
          .run(
            `Thumbnail ${Date.now()}`,
            filename,
            filepath,
            prompt,
            selectedModel,
            aspectRatio || "16:9",
            resolution || "1K",
            JSON.stringify(referenceImageIds || [])
          );

        const newImage = db.prepare("SELECT * FROM images WHERE id = ?").get(result.lastInsertRowid) as ImageRecord;

        return NextResponse.json(newImage);
      }
    }

    // Check if there's a text-only response (might contain refusal)
    const textParts = response.candidates[0].content.parts.filter((p: any) => p.text);
    if (textParts.length > 0) {
      const text = textParts.map((p: any) => p.text).join(" ");
      return NextResponse.json({ error: `Gemini responded with text only: ${text}` }, { status: 422 });
    }

    return NextResponse.json({ error: "No image generated" }, { status: 500 });
  } catch (error: any) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: error.message || "Generation failed" },
      { status: 500 }
    );
  }
}
