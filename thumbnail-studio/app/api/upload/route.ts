import { NextResponse } from "next/server";
import db from "@/lib/db";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "reference";
    const name = (formData.get("name") as string) || file?.name || "Untitled";
    const category = (formData.get("category") as string) || "general";

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop() || "png";
    const filename = `${type}_${Date.now()}.${ext}`;
    const subdir = type === "inspiration" ? "inspiration" : "references";
    const filepath = `/uploads/${subdir}/${filename}`;

    const dir = path.join(process.cwd(), "public", "uploads", subdir);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(path.join(process.cwd(), "public", filepath), buffer);

    const validType = type === "inspiration" ? "inspiration" : "reference";

    const result = db
      .prepare(
        `INSERT INTO images (name, filename, filepath, type, category)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(name, filename, filepath, validType, category);

    const newImage = db.prepare("SELECT * FROM images WHERE id = ?").get(result.lastInsertRowid);

    return NextResponse.json(newImage);
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 });
  }
}
