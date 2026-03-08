import { NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { getMimeType } from "@/lib/utils";
import db, { type ImageRecord } from "@/lib/db";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageId, editPrompt, model } = body;

    if (!imageId || !editPrompt) {
      return NextResponse.json({ error: "imageId and editPrompt are required" }, { status: 400 });
    }

    const sourceImage = db.prepare("SELECT * FROM images WHERE id = ?").get(imageId) as ImageRecord | undefined;
    if (!sourceImage) {
      return NextResponse.json({ error: "Source image not found" }, { status: 404 });
    }

    const imagePath = path.join(process.cwd(), "public", sourceImage.filepath);
    if (!fs.existsSync(imagePath)) {
      return NextResponse.json({ error: "Source image file not found" }, { status: 404 });
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64 = imageBuffer.toString("base64");
    const mimeType = getMimeType(sourceImage.filename);

    const ai = getGeminiClient();
    const selectedModel = model || "gemini-3-pro-image-preview";

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: [
        { inlineData: { mimeType, data: base64 } },
        { text: editPrompt },
      ],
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
        const filename = `edit_${Date.now()}.png`;
        const filepath = `/generated/${filename}`;

        fs.writeFileSync(path.join(process.cwd(), "public", filepath), buffer);

        const result = db
          .prepare(
            `INSERT INTO images (name, filename, filepath, type, prompt, edit_of, model, aspect_ratio, resolution)
             VALUES (?, ?, ?, 'generated', ?, ?, ?, ?, ?)`
          )
          .run(
            `Edit of ${sourceImage.name}`,
            filename,
            filepath,
            editPrompt,
            sourceImage.id,
            selectedModel,
            sourceImage.aspect_ratio,
            sourceImage.resolution
          );

        const newImage = db.prepare("SELECT * FROM images WHERE id = ?").get(result.lastInsertRowid) as ImageRecord;
        return NextResponse.json(newImage);
      }
    }

    return NextResponse.json({ error: "No image generated" }, { status: 500 });
  } catch (error: any) {
    console.error("Edit error:", error);
    return NextResponse.json({ error: error.message || "Edit failed" }, { status: 500 });
  }
}
