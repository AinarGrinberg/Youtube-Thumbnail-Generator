import { NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "all";
    const search = searchParams.get("search") || "";
    const favoritesOnly = searchParams.get("favorites_only") === "true";

    let query = "SELECT * FROM images WHERE 1=1";
    const params: any[] = [];

    if (type !== "all") {
      query += " AND type = ?";
      params.push(type);
    }

    if (search) {
      query += " AND (name LIKE ? OR prompt LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (favoritesOnly) {
      query += " AND is_favorite = 1";
    }

    query += " ORDER BY created_at DESC";

    const images = db.prepare(query).all(...params);

    return NextResponse.json(images);
  } catch (error: any) {
    console.error("List images error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
