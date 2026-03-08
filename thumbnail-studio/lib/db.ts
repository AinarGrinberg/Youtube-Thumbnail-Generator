import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, "studio.db"));

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('generated', 'reference', 'inspiration')),
    prompt TEXT,
    edit_of INTEGER REFERENCES images(id),
    model TEXT DEFAULT 'gemini-3-pro-image-preview',
    aspect_ratio TEXT DEFAULT '16:9',
    resolution TEXT DEFAULT '1K',
    reference_image_ids TEXT,
    style_analysis TEXT,
    source_url TEXT,
    category TEXT DEFAULT 'general',
    is_favorite BOOLEAN DEFAULT 0,
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS brand_presets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    primary_color TEXT DEFAULT '#FF4500',
    secondary_color TEXT DEFAULT '#0D0D0D',
    accent_color TEXT DEFAULT '#00D4FF',
    font_style TEXT DEFAULT 'Bold condensed tech aesthetic',
    mood TEXT DEFAULT 'Dark, futuristic, high-tech',
    is_default BOOLEAN DEFAULT 0
  );
`);

const presetCount = db.prepare("SELECT COUNT(*) as count FROM brand_presets").get() as { count: number };
if (presetCount.count === 0) {
  db.prepare(`
    INSERT INTO brand_presets (name, primary_color, secondary_color, accent_color, font_style, mood, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run("Ainar G Default", "#FF6B00", "#0D0D0D", "#FF8C00", "Bold condensed tech/hacker aesthetic", "Dark, volcanic, lava-glow, futuristic", 1);
}

// Seed the reference photo if it exists and isn't already in DB
const refCount = db.prepare("SELECT COUNT(*) as count FROM images WHERE filename = 'ainar.png'").get() as { count: number };
if (refCount.count === 0) {
  const refPath = path.join(process.cwd(), "public", "uploads", "references", "ainar.png");
  if (fs.existsSync(refPath)) {
    db.prepare(`
      INSERT INTO images (name, filename, filepath, type, category)
      VALUES (?, ?, ?, ?, ?)
    `).run("Ainar Face", "ainar.png", "/uploads/references/ainar.png", "reference", "face");
  }
}

export default db;

export type ImageRecord = {
  id: number;
  name: string;
  filename: string;
  filepath: string;
  type: "generated" | "reference" | "inspiration";
  prompt: string | null;
  edit_of: number | null;
  model: string;
  aspect_ratio: string;
  resolution: string;
  reference_image_ids: string | null;
  style_analysis: string | null;
  source_url: string | null;
  category: string;
  is_favorite: number;
  tags: string | null;
  created_at: string;
};

export type BrandPreset = {
  id: number;
  name: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_style: string;
  mood: string;
  is_default: number;
};
