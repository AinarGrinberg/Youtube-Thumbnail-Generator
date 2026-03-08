# Ainar Studio — AI YouTube Thumbnail Generator

A personal AI-powered thumbnail studio built with Next.js and Google Gemini. One page, one prompt bar — type what you want, attach references, and generate professional YouTube thumbnails instantly.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss)
![Gemini](https://img.shields.io/badge/Google_Gemini-API-4285F4?logo=google)

## Features

- **AI Thumbnail Generation** — Describe your thumbnail in natural language and Gemini generates it
- **Reference Image System** — Attach existing images as style references using `@mentions` or drag-and-drop
- **YouTube Analyzer** — Paste a YouTube URL to download and analyze its thumbnail style (composition, colors, fonts, psychology)
- **Face Swap** — Replace faces in generated thumbnails using reference photos
- **Image Editing** — Edit existing thumbnails with text prompts
- **Local Storage** — All images and data stored locally via SQLite (no cloud dependency)
- **Dark Lava Theme** — Volcanic orange accent on a near-black zinc palette

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 3 + shadcn/ui |
| AI | Google Gemini API (`@google/genai`) |
| Database | SQLite via `better-sqlite3` |
| Fonts | Geist Sans & Geist Mono |

## Getting Started

### Prerequisites

- **Node.js** 18+
- **Google Gemini API key** — get one free at [Google AI Studio](https://aistudio.google.com/apikey)

### Installation

```bash
# Clone the repository
git clone https://github.com/AinarGrinberg/Youtube-Thumbnail-Generator.git
cd Youtube-Thumbnail-Generator/thumbnail-studio

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
```

Edit `.env.local` and add your Gemini API key:

```
GEMINI_API_KEY=your_actual_api_key_here
```

### Run

```bash
# Create required directories
npm run setup

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. **Type a prompt** in the bottom bar — e.g. *"dark futuristic thumbnail about AI vs humans"*
2. **Attach references** by typing `@` to mention existing images, or drag images from the grid
3. **Press Enter** — a skeleton card appears while Gemini generates your thumbnail (10-30s)
4. **Browse & manage** — click to lightbox, favorite, delete, download, or use as reference for the next generation

### YouTube Analysis

Paste any YouTube URL into the prompt bar (auto-detected) or use the YouTube button. The app:
- Downloads the video's thumbnail
- Analyzes it with Gemini for composition, color palette, font style, psychology, and more
- Saves it as inspiration for future generations

## Project Structure

```
thumbnail-studio/
├── app/
│   ├── api/          # REST API routes (generate, edit, face-swap, analyze, upload, images)
│   ├── fonts/        # Geist font files
│   ├── globals.css   # Theme & custom animations
│   ├── layout.tsx    # Root layout with Sonner toasts
│   └── page.tsx      # Single-page app entry
├── components/
│   ├── ui/           # shadcn/ui primitives
│   ├── prompt-bar    # Main input with @mentions, drag-drop, YouTube detection
│   ├── image-grid    # Responsive thumbnail grid/list
│   ├── image-card    # Card with hover actions & type badges
│   └── ...           # Lightbox, settings, YouTube analyzer, elements panel
├── hooks/            # useImages, useGenerate, useToast
├── lib/              # Database, Gemini client, utilities
├── public/           # Generated & uploaded images (gitignored)
└── data/             # SQLite database (auto-created, gitignored)
```

## Configuration

### Settings Modal (in-app)

- Override API key at runtime
- Set default model and resolution
- Configure brand colors (primary, secondary, accent)

### Available Models

| Model | Best For |
|-------|----------|
| Nano Banana Pro | General thumbnail generation (default) |
| Gemini 2.5 Flash | Fast generation |
| Gemini 2.5 Pro | Highest quality |

### Aspect Ratios

16:9 (default), 9:16, 1:1, 4:3, 3:2

## The Prompt

The full prompt used to build this application from scratch is included in [`PROMPT.md`](./PROMPT.md). It serves as both documentation and a reproducible blueprint for the entire project.

## License

This project is for personal use. Feel free to fork and adapt for your own thumbnail workflow.
