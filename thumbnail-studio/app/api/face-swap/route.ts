import { NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { getMimeType } from "@/lib/utils";
import db, { type ImageRecord } from "@/lib/db";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { thumbnailId, referencePhotoId, instructions, model } = body;

    if (!thumbnailId || !referencePhotoId) {
      return NextResponse.json(
        { error: "thumbnailId and referencePhotoId are required" },
        { status: 400 }
      );
    }

    const thumbnail = db.prepare("SELECT * FROM images WHERE id = ?").get(thumbnailId) as ImageRecord | undefined;
    const reference = db.prepare("SELECT * FROM images WHERE id = ?").get(referencePhotoId) as ImageRecord | undefined;

    if (!thumbnail || !reference) {
      return NextResponse.json({ error: "Images not found" }, { status: 404 });
    }

    const thumbPath = path.join(process.cwd(), "public", thumbnail.filepath);
    const refPath = path.join(process.cwd(), "public", reference.filepath);

    if (!fs.existsSync(thumbPath) || !fs.existsSync(refPath)) {
      return NextResponse.json({ error: "Image files not found on disk" }, { status: 404 });
    }

    const thumbBuffer = fs.readFileSync(thumbPath);
    const refBuffer = fs.readFileSync(refPath);

    const ai = getGeminiClient();
    const selectedModel = model || "gemini-3-pro-image-preview";

    const prompt =
      instructions ||
      "Replace the person's face in the first image with the face from the second image. Keep the exact same pose, lighting, composition, and all other elements unchanged. The result should look natural and photorealistic.";

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: [
        {
          inlineData: {
            mimeType: getMimeType(thumbnail.filename),
            data: thumbBuffer.toString("base64"),
          },
        },
        {
          inlineData: {
            mimeType: getMimeType(reference.filename),
            data: refBuffer.toString("base64"),
          },
        },
        { text: prompt },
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
        const filename = `faceswap_${Date.now()}.png`;
        const filepath = `/generated/${filename}`;

        fs.writeFileSync(path.join(process.cwd(), "public", filepath), buffer);

        const result = db
          .prepare(
            `INSERT INTO images (name, filename, filepath, type, prompt, edit_of, model, reference_image_ids)
             VALUES (?, ?, ?, 'generated', ?, ?, ?, ?)`
          )
          .run(
            `Face Swap of ${thumbnail.name}`,
            filename,
            filepath,
            prompt,
            thumbnail.id,
            selectedModel,
            JSON.stringify([referencePhotoId])
          );

        const newImage = db.prepare("SELECT * FROM images WHERE id = ?").get(result.lastInsertRowid) as ImageRecord;
        return NextResponse.json(newImage);
      }
    }

    return NextResponse.json({ error: "No image generated" }, { status: 500 });
  } catch (error: any) {
    console.error("Face swap error:", error);
    return NextResponse.json({ error: error.message || "Face swap failed" }, { status: 500 });
  }
}
