import { NextResponse } from "next/server";
import db, { type ImageRecord } from "@/lib/db";
import fs from "fs";
import path from "path";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const image = db.prepare("SELECT * FROM images WHERE id = ?").get(params.id) as ImageRecord | undefined;
    if (!image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }
    return NextResponse.json(image);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const image = db.prepare("SELECT * FROM images WHERE id = ?").get(params.id) as ImageRecord | undefined;
    if (!image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (body.name !== undefined) {
      updates.push("name = ?");
      values.push(body.name);
    }
    if (body.is_favorite !== undefined) {
      updates.push("is_favorite = ?");
      values.push(body.is_favorite ? 1 : 0);
    }
    if (body.tags !== undefined) {
      updates.push("tags = ?");
      values.push(JSON.stringify(body.tags));
    }
    if (body.category !== undefined) {
      updates.push("category = ?");
      values.push(body.category);
    }

    if (updates.length > 0) {
      values.push(params.id);
      db.prepare(`UPDATE images SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    }

    const updated = db.prepare("SELECT * FROM images WHERE id = ?").get(params.id);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const image = db.prepare("SELECT * FROM images WHERE id = ?").get(params.id) as ImageRecord | undefined;
    if (!image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    // Delete file from disk
    const filePath = path.join(process.cwd(), "public", image.filepath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    db.prepare("DELETE FROM images WHERE id = ?").run(params.id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
