I want you to build me a complete, production-ready web app from scratch. You are a senior full-stack engineer and you will implement every single file — no placeholders, no TODOs, no skipped logic. When I run `npm run dev` at the end, everything must work.

---

# Ainar Studio — AI YouTube Thumbnail Generator

I'm building a personal thumbnail studio (think KREA.ai but specifically for YouTube thumbnails). The whole idea: one page, one prompt bar at the bottom, and a big image grid above it. You type what you want, attach reference images, hit Enter, and Gemini generates your thumbnail. That's the whole app.

## Tech I want to use

- **Next.js 14** with App Router, React 18, TypeScript, Tailwind CSS 3
- **shadcn/ui** components (new-york style, neutral base color, lucide icons) — I need: button, card, input, textarea, select, dialog, dropdown-menu, tabs, badge, separator, skeleton, toast, popover, command
- **SQLite** via `better-sqlite3` for the database (auto-created at `data/studio.db` on first run)
- **Google Gemini API** via the `@google/genai` npm package for all AI stuff
- **Sonner** for toast notifications (dark themed, top-right)
- Store images locally in `/public/generated/` and `/public/uploads/` (with `references/` and `inspiration/` subfolders)
- Geist Sans + Geist Mono fonts (the ones that come with Next.js 14 as local woff files)
- Env: `.env.local` with `GEMINI_API_KEY=your_key_here`

Here are the dependencies I want in package.json:

```json
{
  "dependencies": {
    "@google/genai": "^1.43.0",
    "better-sqlite3": "^12.6.2",
    "@types/better-sqlite3": "^7.6.13",
    "next": "14.2.35",
    "react": "^18",
    "react-dom": "^18",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.1.1",
    "lucide-react": "^0.576.0",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.5.0",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "typescript": "^5",
    "tailwindcss": "^3.4.1",
    "postcss": "^8",
    "eslint": "^8",
    "eslint-config-next": "14.2.35",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18"
  }
}
```

After `npm install` run `npx shadcn@latest init` then `npx shadcn@latest add button card input textarea select dialog dropdown-menu tabs badge separator skeleton toast popover command`.

## The Layout

Everything lives on a single page (`app/page.tsx`). No routing at all. Here's what I'm picturing:

```
┌──────────────────────────────────────────────────────────────────┐
│  🎨 Ainar Studio                        ⊞ Grid  ☰ Elements  ⚙  │
├──────────────────────────────────────────────────────────────────┤
│  [ All ]  [ Generated ]  [ References ]  [ Inspiration ]        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │  IMG 1  │  │  IMG 2  │  │  IMG 3  │  │  IMG 4  │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │  IMG 5  │  │  IMG 6  │  │  IMG 7  │  │  IMG 8  │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                  │
├──────────────────────────────────────────────────────────────────┤
│  [attached thumbnails row]                                       │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Type your prompt here... use @ to reference an image    ⏎  │  │
│  └────────────────────────────────────────────────────────────┘  │
│  📎 Add Images   ▶ YouTube   🧩 Elements   📐 16:9   🤖 Model   📏 1K │
└──────────────────────────────────────────────────────────────────┘
```

**Top bar:** Palette icon (orange) + "Ainar Studio" on the left. On the right: a grid/list view toggle (two small buttons inside a pill-shaped container with a zinc-900 background and border), an "Elements" button with a PanelRightOpen icon, and a settings gear icon. All right-side buttons are ghost-style, zinc-400 text that goes white on hover.

**Filter tabs:** Directly below the top bar. Four filter buttons — "All", "Generated", "References", "Inspiration" — each showing a count badge next to it. The active filter has a zinc-800 background with white text; inactive ones are zinc-400 text. The badges use shadcn Badge (variant="secondary"): active badge is zinc-700 bg with zinc-200 text, inactive is zinc-800 bg with zinc-500 text.

**Image grid:** Fills the remaining space, scrollable, with generous bottom padding (`pb-64`) so images don't get hidden behind the prompt bar. Responsive columns: 2 on mobile, 3 on medium, 4 on large, 5 on extra-large. Gap of 3. Supports grid and list view modes.

**Prompt bar:** Fixed to the bottom of the viewport. Always visible. This is the only way to interact with the AI — there's no separate generation panel or wizard.

## How Everything Works Step by Step

### Generation Flow

1. User types a prompt in the textarea (e.g., "dark futuristic thumbnail about AI vs humans")
2. Optionally attaches reference images via @mentions or drag-and-drop
3. Presses Enter (Shift+Enter for newline)
4. A skeleton loading card immediately appears at the top of the grid — it should have an orange glow ring (`ring-orange-500/50`), pulse animation, a spinning Sparkles icon (orange-500), and "Generating..." text below it
5. The prompt, attached image IDs, selected model, aspect ratio, and resolution are sent to the API
6. Gemini generates the image (10-30 seconds)
7. The skeleton is replaced with the real image card, which plays a glow pulse animation (orange, 3 pulses)
8. Toast: "Thumbnail generated!"
9. If it fails, toast the error message

### The @Mention System

When the user types `@` in the textarea, detect it with regex `/@(\w*)$/` applied to the text before the cursor position. This triggers a floating autocomplete dropdown positioned above the prompt bar. The dropdown:

- Shows all images filtered by the query after @, matched case-insensitive on name
- Sorted by type priority: references first, then generated, then inspiration
- Max 20 results, scrollable, width of 72 (w-72)
- Each item shows: a small 8x8 thumbnail, the image name (truncated), and a type icon on the right (Sparkles in emerald-400 for generated, Camera in blue-400 for reference, Lightbulb in purple-400 for inspiration)
- Keyboard navigation: ArrowUp/Down to move selection, Enter to pick, Escape to close
- Mouse: hover highlights, click selects
- Clicking outside closes it

When an image is selected: replace the `@query` text in the prompt with `[@ImageName] ` (with a space after), add the image to the attached references, and refocus the textarea.

### Drag and Drop

Image cards in the grid are draggable. On drag start, set `dataTransfer.setData("imageId", String(image.id))` with `effectAllowed = "copy"`. Make the `<img>` itself non-draggable so the card handles it.

The prompt bar is a drop zone. When an image is dragged over it, show an orange ring highlight (`ring-2 ring-orange-500`). On drop, read the imageId from dataTransfer, find the image, and add it to the attached references (preventing duplicates). Show a toast: "{image.name} attached as reference".

### YouTube URL Detection

While the user types in the prompt bar, watch for YouTube URLs with this regex: `/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/`. When a match is found, automatically remove the URL from the prompt text and open the YouTube Analyzer modal with that URL.

There's also a dedicated "YouTube" button in the controls row that shows a small input field for pasting a URL manually. That input auto-focuses, submits on Enter, and cancels on Escape.

### Image Cards

Each card is a 16:9 aspect ratio container with rounded corners, a subtle zinc-800 ring, and a zinc-900 background. On hover, the ring becomes orange-500 (ring-2). Cards fade in on mount with a slide-up animation.

**Always visible:** A type badge in the bottom-left corner of the image:
- Generated: emerald-500/80 background, Sparkles icon (w-3 h-3), text "Generated"
- Reference: blue-500/80 background, Camera icon, text "Ref"
- Inspiration: purple-500/80 background, Lightbulb icon, text "Inspo"
- Badge styling: white text, text-xs, rounded, with icon + text inline

**On hover:** A gradient overlay appears (from-black/60 via-transparent to-transparent, bottom to top). A delete button (Trash2 icon) appears in the bottom-right. A favorite heart button appears in the top-right — if already favorited it's always visible with red-500 color and fill-current; if not, it only shows on hover with white/70 color. The heart and delete buttons have a semi-transparent black background (bg-black/40 or bg-black/50) and are small (p-1, rounded-full). All button clicks use stopPropagation so they don't trigger the card's onClick (which opens the lightbox).

**List view variant (ListCard):** Horizontal layout — a 32x20 thumbnail on the left, then the image name, truncated prompt below it (text-xs, zinc-500), type badge + date on the third line. Favorite and delete buttons on the far right, only visible on hover.

### Image Lightbox

When you click an image card, a lightbox opens as a fixed overlay. Critically, it has `style={{ bottom: "140px" }}` so the prompt bar remains visible and usable underneath — you can still type prompts while browsing images.

- **Backdrop:** Black/70 with backdrop-blur-sm, click to close
- **Close button:** Top-right, X icon, black/50 rounded-full background
- **Navigation:** Left/right arrow buttons (ChevronLeft/ChevronRight, w-6 h-6) in black/50 circles, only shown when there's a previous/next image. Also respond to keyboard ArrowLeft/ArrowRight. Escape closes.
- **Image:** Centered, max 70vw width, max 70vh height, object-contain, rounded-lg with shadow-2xl
- **Image info:** Top-left corner overlay (bg-black/60, rounded-lg, text-xs, white/70) showing the image name and truncated prompt (first 60 chars + "...")
- **Counter:** Bottom-center, "X / Y" format, bg-black/50 pill
- **Hover actions (bottom-left):** Delete button — red-600/80 background, Trash2 icon + "Delete" text. When clicked, delete the image and close the lightbox.
- **Hover actions (bottom-right):** Download button (bg-black/60, Download icon + "Download" — creates an `<a>` element programmatically with download attribute). "Use as Reference" button (bg-orange-600/80, ImagePlus icon + text).

### YouTube Analyzer Modal

When a YouTube URL is detected (or manually entered):

1. Modal opens with a dark backdrop (same style as other modals — bg-zinc-900, border-zinc-800, rounded-xl, max-w-2xl, max-h-[80vh] scrollable)
2. Header: "YouTube Thumbnail Analyzer" + X close button
3. Shows the URL in a zinc-800 box with orange-400 text (break-all for long URLs)
4. "Analyze Thumbnail Style" button — full width, bg-orange-600, Sparkles icon
5. While analyzing: spinning Sparkles icon (orange-500) + "Analyzing thumbnail..." text
6. On error: red error box (bg-red-500/10, border-red-500/20, text-red-400)
7. On success: shows the downloaded thumbnail image at full width, then a "Style Analysis" heading, then a 2-column grid of all the analysis fields. Each field is in a zinc-800 rounded box: label on top (text-zinc-500, text-xs, capitalize — split camelCase with `.replace(/([A-Z])/g, " $1")`), value below. Array values (like color palette) render as flex-wrap badges (bg-zinc-700 rounded text-xs). Hex color values get rendered with their actual background color and white text.
8. "Use Style for Generation" button (bg-orange-600, Palette icon). For now it just shows a toast "Style notes saved! Use them in your next prompt." and closes the modal.

### Settings Modal

Opens from the gear icon. Contains:

1. **API Key** — password input, placeholder "Enter your API key (uses .env.local by default)". Helper text below: "The app uses .env.local by default. This is for override only." (text-xs, zinc-600)
2. **Default Model** — select dropdown with the same 3 model options as the prompt bar
3. **Default Resolution** — select with 1K, 2K, 4K
4. **Brand Preset** (separated by a border-t divider) — "Brand Preset" heading, then a 3-column grid of color pickers: Primary (default #FF6B00), Secondary (#0D0D0D), Accent (#FF8C00). Each has a label (text-xs zinc-500), an `<input type="color">` (w-8 h-8), and the hex code shown next to it (text-xs zinc-400).
5. Footer: Cancel (ghost button, zinc-400) + Save (bg-orange-600)

Everything saves to localStorage keys: `gemini_api_key`, `default_model`, `default_resolution`, `brand_primary`, `brand_secondary`, `brand_accent`. On save, it dispatches `window.dispatchEvent(new Event("settings-updated"))` so the prompt bar can pick up the new defaults without a reload. The prompt bar should listen for both the "storage" event and this custom "settings-updated" event.

All inputs: zinc-800 background, zinc-700 border, rounded-lg, text-sm, white text, zinc-600 placeholder.

### Elements Panel

A right-side slide-out panel (w-80, full height, bg-zinc-900, border-l, z-30). Slides in/out with CSS transform (translate-x-0 when open, translate-x-full when closed) with a 300ms transition.

Header: "Elements" title + X close button. Then a scrollable body.

Show a "Coming Soon" banner: orange-500/10 background, orange-500/20 border, "Coming Soon" in orange-400, description in zinc-500.

Below that, five categories each with a lucide icon and a 2-column grid of placeholder items (all disabled at 50% opacity, cursor-not-allowed):

1. **Text Badges** (Type icon): NEW, TOP 10, SHOCKING, MUST WATCH, VS
2. **Arrows** (ArrowRight icon): Right Arrow, Left Arrow, Circle Arrow, Curved Arrow
3. **Icons** (Star icon): Star, Fire, Lightning, Check, Cross
4. **Borders** (Square icon): Glow Border, Neon Frame, Grunge Edge, Clean Frame
5. **Logos** (Image icon): YouTube Play, Subscribe Button, Like Button

Each item: bg-zinc-800, border-zinc-700, rounded-lg, p-3, centered text-xs zinc-400.

## The Prompt Bar — In Detail

Since this is the heart of the app, here's exactly how I want it to work:

**Structure** (fixed bottom-0, left-0 right-0, bg-zinc-950, border-t border-zinc-800, z-40):

1. **Attached images row** (only shows when images are attached): A horizontal flex row of small thumbnails (w-12, h-12, rounded-lg, ring-1 ring-orange-500/50). Each has a tiny red X remove button (absolute positioned, -top-1 -right-1, bg-red-500, rounded-full, w-4 h-4, text-[10px]).

2. **Input row** (flex items-end gap-2, px-4 py-3): The textarea wrapper takes up all available space (flex-1). The textarea itself: zinc-900 background, zinc-800 border, rounded-lg, auto-resizes based on content (set height via scrollHeight in a useEffect, capped at 120px), rows=1, placeholder "Type your prompt here... use @ to reference an image". On focus: ring-1 ring-orange-500, border-orange-500/50. The MentionAutocomplete dropdown renders inside this wrapper when active.

   Next to it: the submit button — bg-orange-600 (hover: orange-500), disabled when generating or empty prompt (bg-zinc-700, text-zinc-500), rounded-lg, p-2.5. Shows Send icon (w-5 h-5) normally, spinning Loader2 (w-5 h-5) when generating.

3. **YouTube URL input** (only when toggled on): A small input row with a text field (same styling as other inputs), placeholder "Paste YouTube URL and press Enter...", auto-focus. Enter submits and hides. Escape cancels. Small "Cancel" text button on the right.

4. **Controls row** (flex items-center gap-3, px-4 pb-3, text-sm text-zinc-400):
   - "Add Images" — Paperclip icon + text, triggers hidden file input (accept="image/*", multiple)
   - "YouTube" — Youtube icon + text, toggles the URL input field
   - "Elements" — Puzzle icon + text
   - Aspect ratio `<select>`: 16:9, 9:16, 1:1, 4:3, 3:2
   - Model `<select>` (pushed to the right with ml-auto): "Nano Banana Pro (Best)" (value: gemini-3-pro-image-preview), "Gemini 2.5 Flash" (value: gemini-2.5-flash-preview-image-generation), "Gemini 2.5 Pro" (value: gemini-2.5-pro-preview-image-generation)
   - Resolution `<select>`: 1K, 2K, 4K
   - All selects: bg-zinc-900, border-zinc-800, rounded, px-2 py-1, text-sm, zinc-300 text

The prompt bar loads `default_model` and `default_resolution` from localStorage on mount.

## Database Setup

Create a `lib/db.ts` that initializes SQLite at `data/studio.db` (auto-create the `data/` directory). Enable WAL mode and foreign keys via pragmas. Auto-create these tables:

```sql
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
```

After creating tables: if `brand_presets` is empty, seed it with: name="Ainar G Default", primary_color="#FF6B00", secondary_color="#0D0D0D", accent_color="#FF8C00", font_style="Bold condensed tech/hacker aesthetic", mood="Dark, volcanic, lava-glow, futuristic", is_default=1.

Also check if `public/uploads/references/ainar.png` exists on disk but has no matching DB row (by filename) — if so, insert a reference record named "Ainar Face" with category "face".

Export `ImageRecord` and `BrandPreset` TypeScript types matching the table columns (`is_favorite` is `number` since SQLite uses 0/1).

## Gemini Client — lib/gemini.ts

Singleton pattern. Cache the `GoogleGenAI` client in a module-level variable. The `getGeminiClient()` function initializes it on first call using `process.env.GEMINI_API_KEY`. Throw a clear error if the key is missing or still set to "your_key_here".

## Utility Helpers — lib/utils.ts

Four functions:
- `cn(...inputs)` — clsx + tailwind-merge for composing Tailwind classes
- `extractVideoId(url)` — regex `/(?:v=|youtu\.be\/)([\w-]{11})/`, returns match[1] or null
- `generateFilename(prefix, ext = "png")` — returns `${prefix}_${Date.now()}.${ext}`
- `getMimeType(filename)` — .png→"image/png", .webp→"image/webp", .gif→"image/gif", default→"image/jpeg"

## API Routes

### POST /api/generate

Takes `{ prompt, model?, aspectRatio?, resolution?, referenceImageIds?: number[] }`.

1. Validate prompt is present (400 if not)
2. Get the Gemini client via `getGeminiClient()`
3. Build a `contents` array: for each referenceImageId, query the DB, read the file from disk at `path.join(process.cwd(), "public", imageRecord.filepath)`, convert to base64, push as `{ inlineData: { mimeType, data } }`. Then push `{ text: prompt }` at the end.
4. Call `ai.models.generateContent({ model: selectedModel || "gemini-3-pro-image-preview", contents, config: { responseModalities: ["TEXT", "IMAGE"] } })` — do NOT pass aspectRatio or resolution to Gemini, just save them in the DB record
5. Check `response.candidates?.[0]?.content?.parts` exists
6. Loop through parts — if a part has `inlineData`, decode the base64, save as `thumb_${Date.now()}.png` to `/public/generated/` (auto-create directory), insert into DB as type "generated" with the prompt, model, aspect_ratio, resolution, and reference_image_ids (JSON.stringify). Query back the inserted row by `lastInsertRowid` and return it.
7. If only text parts (no image), return 422 with the text joined together — this happens when Gemini refuses the prompt
8. If no parts at all, return 500

### POST /api/edit

Takes `{ imageId, editPrompt, model? }`. Validate both required. Fetch source image from DB (404 if not found), verify file exists on disk (404 if not). Read the file, base64 encode, send to Gemini as `[{ inlineData }, { text: editPrompt }]` with `responseModalities: ["TEXT", "IMAGE"]`. Save the result as `edit_${Date.now()}.png` to `/public/generated/`. Insert with name="Edit of {original name}", edit_of=sourceImage.id, copy the source's aspect_ratio and resolution.

### POST /api/face-swap

Takes `{ thumbnailId, referencePhotoId, instructions?, model? }`. Load both images from DB and disk, verify both exist. Default instructions: "Replace the person's face in the first image with the face from the second image. Keep the exact same pose, lighting, composition, and all other elements unchanged. The result should look natural and photorealistic." Send `[thumbnail inlineData, reference inlineData, { text: prompt }]` to Gemini. Save as `faceswap_${Date.now()}.png`, insert with edit_of=thumbnailId, reference_image_ids=JSON.stringify([referencePhotoId]).

### POST /api/analyze-youtube

Takes `{ url }`. Extract videoId with `extractVideoId()` (400 if invalid). Fetch thumbnail in quality order: try `maxresdefault.jpg` → `hqdefault.jpg` → `0.jpg` from `https://img.youtube.com/vi/${videoId}/`. For each, fetch and check that the buffer is > 5000 bytes (maxresdefault sometimes returns a tiny placeholder image). Break on first valid one.

Save to `/public/uploads/inspiration/yt_${videoId}_${Date.now()}.jpg`. Then analyze with Gemini using model `"gemini-2.5-flash"` (NOT the image generation model): send the image + a text prompt asking for JSON with fields: composition, colorPalette (array of 5-6 hex codes), textContent, fontStyle, expression, backgroundTechnique, overlayElements, psychologicalTrigger, styleCategory (one of: "talking-head", "dramatic", "text-heavy", "collage", "minimalist", "reaction", "tutorial", "comparison"). End the analysis prompt with "Return ONLY valid JSON, no markdown code blocks." Don't set responseModalities for this call (text-only response).

Clean the response: `.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()`. Insert into DB as type "inspiration" with source_url=url, style_analysis=the raw analysis string, name=`YouTube - ${videoId}`. Return `{ image: ImageRecord, analysis: JSON.parse(analysis) }`.

### POST /api/upload

Accept FormData with `file`, `type` ("reference" or "inspiration"), optional `name` and `category`. Get file extension from original filename. Save to `/public/uploads/references/` or `/public/uploads/inspiration/` as `${type}_${Date.now()}.${ext}`. Force the type to either "reference" or "inspiration" (sanitize). Insert into DB, return the record.

### GET /api/images

Mark as `export const dynamic = "force-dynamic"`. Accept query params: `type` (filter if not "all"), `search` (LIKE match on both name and prompt), `favorites_only` ("true" adds `is_favorite = 1`). Build a dynamic WHERE clause. Order by `created_at DESC`. Return the array.

### PATCH /api/images/[id]

Update any combination of: name, is_favorite (convert boolean to 1/0), tags (JSON.stringify), category. Build dynamic SET clause with only the provided fields.

### DELETE /api/images/[id]

Fetch the record, delete the file from disk with `fs.unlinkSync` (check if it exists first), delete the DB row, return `{ success: true }`.

## Custom Hooks

### hooks/use-images.ts

Takes a `filter` string parameter (default "all"). Manages `images` (ImageRecord[]), `loading` (boolean, starts true), `error` state.

- `fetchImages()` — GET `/api/images?type={filter}`, useCallback with [filter] dependency. Called in useEffect when filter changes.
- `deleteImage(id)` — DELETE, optimistically removes from local state
- `toggleFavorite(id, currentValue)` — PATCH with `{ is_favorite: !currentValue }`, updates state with response
- `uploadImage(file, type?, name?, category?)` — POST FormData to /api/upload, prepends result to state
- `addImage(image)` — directly prepends an ImageRecord to the local array (for when generation returns a new image)

Return all functions + images, loading, error.

### hooks/use-generate.ts

Manages `generating` (boolean) and `error` state. Four async functions (all useCallback), each sets generating=true at start, false in finally block:

- `generate(options)` — POST /api/generate, returns ImageRecord
- `editImage(options)` — POST /api/edit, returns ImageRecord
- `faceSwap(thumbnailId, referencePhotoId, instructions?, model?)` — POST /api/face-swap
- `analyzeYouTube(url)` — POST /api/analyze-youtube

All throw on error so the caller can catch and toast.

## Main Page — app/page.tsx

"use client". State: activeFilter ("all"), viewMode ("grid"/"list"), showElements, showSettings, lightboxImage (ImageRecord|null), youtubeUrl (string|null), attachedImages (ImageRecord[]), fileInputRef.

Use `useImages(activeFilter)` for the grid display and `useImages("all")` as a separate instance to compute the count badges for each filter tab (count all, count where type==="generated", etc.).

Use `useGenerate()` for generate and analyzeYouTube.

Key handlers:
- `handleGenerate` — calls generate(), adds result with addImage(), clears attachedImages, toasts success
- `handleDelete` — calls deleteImage(), toasts "Image deleted"
- `handleAttach` — adds to attachedImages (prevent duplicates)
- `handleDetach` — removes from attachedImages by id
- `handleUpload` — triggers `fileInputRef.current.click()`
- `handleFileChange` — loops through selected files, uploads each as "reference", toasts each success
- `handleYouTubeDetected` — sets youtubeUrl state
- `handleYouTubeAnalyze` — calls analyzeYouTube(), adds the result image, calls fetchImages(), returns the result
- `handleUseStyle` — toasts "Style notes saved! Use them in your next prompt.", closes the youtube modal

Layout: `h-screen flex flex-col bg-zinc-950`. TopBar, FilterTabs, main area (flex-1 overflow-y-auto pb-64) with ImageGrid, then PromptBar fixed at bottom. Hidden file input (`accept="image/*"`, multiple). Lightbox, YouTube modal, Elements panel, and Settings modal rendered conditionally.

## Root Layout — app/layout.tsx

Load GeistVF.woff and GeistMonoVF.woff as local fonts via `next/font/local` with weight "100 900" and CSS variables `--font-geist-sans` and `--font-geist-mono`. HTML tag gets `lang="en"` and `className="dark"`. Body gets both font variables + antialiased.

Metadata: title "Ainar Studio — YouTube Thumbnail Generator", description "AI-powered YouTube thumbnail generator and editor".

Include the Sonner `<Toaster>` after children: theme="dark", position="top-right", toastOptions with style `{ background: "#18181b", border: "1px solid #27272a", color: "#f4f4f5" }`.

## Visual Design — The Lava Orange Theme

I want a very dark theme with a volcanic/lava orange accent. Here are the exact colors:

**Surfaces:** zinc-950 (#09090b) for the background, zinc-900 (#18181b) for cards and inputs, zinc-800 (#27272a) for borders.

**Text:** zinc-100 (#f4f4f5) for primary text, zinc-400 (#a1a1aa) for secondary, zinc-500 for muted.

**Accent:** orange-500 and orange-600 for all interactive elements — buttons, focus rings, hover highlights, active states.

**Semantic colors:** emerald-500 for "generated" badges, blue-500 for "reference" badges, purple-500 for "inspiration" badges. Red-500 for favorites and destructive actions.

**CSS Variables** (set in globals.css inside `:root`):
```
--primary: 25 100% 50%          /* orange */
--primary-foreground: 0 0% 100%
--ring: 25 100% 50%             /* orange focus rings */
--background: 240 10% 3.9%     /* near-black */
--foreground: 0 0% 95%
--card: 240 10% 3.9%
--card-foreground: 0 0% 95%
--popover: 240 10% 3.9%
--popover-foreground: 0 0% 95%
--secondary: 240 3.7% 15.9%
--secondary-foreground: 0 0% 95%
--muted: 240 3.7% 15.9%
--muted-foreground: 240 5% 64.9%
--accent: 240 3.7% 15.9%
--accent-foreground: 0 0% 95%
--destructive: 0 62.8% 30.6%
--destructive-foreground: 0 0% 95%
--border: 240 3.7% 15.9%
--input: 240 3.7% 15.9%
--radius: 0.5rem
--chart-1: 220 70% 50%
--chart-2: 160 60% 45%
--chart-3: 30 80% 55%
--chart-4: 280 65% 60%
--chart-5: 340 75% 55%
```

Set `* { @apply border-border }` and `body { @apply bg-zinc-950 text-zinc-100 }` in the base layer.

**Custom animations** in globals.css:
- `fadeIn`: from opacity 0 + translateY(8px) to opacity 1 + translateY(0). Applied as `.animate-fadeIn` with 0.3s ease-out. Used on image cards.
- `glowPulse`: box-shadow pulses from 0 to `0 0 20px 4px rgba(255,107,0,0.3)` and back. Applied as `.animate-glow` with 2s ease-in-out, 3 iterations. Used on newly generated images.
- Standard `spin` keyframe for loading spinners.

**Custom scrollbar:** 6px wide, transparent track, zinc-700 (#3f3f46) thumb with zinc-600 (#52525b) on hover. Use `::-webkit-scrollbar` styles.

## next.config.mjs

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["better-sqlite3"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
};
export default nextConfig;
```

## File Structure

```
thumbnail-studio/
├── .env.local
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── components.json
├── postcss.config.mjs
├── lib/
│   ├── db.ts
│   ├── gemini.ts
│   └── utils.ts
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── fonts/  (GeistVF.woff, GeistMonoVF.woff)
│   └── api/
│       ├── generate/route.ts
│       ├── edit/route.ts
│       ├── analyze-youtube/route.ts
│       ├── upload/route.ts
│       ├── face-swap/route.ts
│       └── images/
│           ├── route.ts
│           └── [id]/route.ts
├── components/
│   ├── ui/  (shadcn auto-generated)
│   ├── top-bar.tsx
│   ├── filter-tabs.tsx
│   ├── image-grid.tsx
│   ├── image-card.tsx
│   ├── prompt-bar.tsx
│   ├── mention-autocomplete.tsx
│   ├── image-lightbox.tsx
│   ├── youtube-analyzer-modal.tsx
│   ├── elements-panel.tsx
│   └── settings-modal.tsx
├── hooks/
│   ├── use-images.ts
│   └── use-generate.ts
├── public/
│   ├── generated/
│   └── uploads/
│       ├── references/
│       └── inspiration/
└── data/
    └── studio.db
```

---

Build the complete application. Every file, every component, every hook, every route — fully implemented. No placeholder comments, no TODOs, no "coming soon" in the actual code logic (only in the Elements panel UI which is intentionally a placeholder). The app must be fully functional when I run `npm run dev`.
