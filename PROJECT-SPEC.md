# Kinora — AI Video Production Studio
## Complete Project Specification for Claude Code

---

## 1. PROJECT OVERVIEW

### What We're Building
A full-stack web application that automates the creation of AI-illustrated narrative videos (Reels, YouTube Shorts, long-form YouTube videos). The platform handles the entire pipeline from idea → script → illustrations → voice → music → assembly → export.

### Core Value Proposition
- Input: A text description of a video idea
- Output: A production-ready package with script, AI image prompts, voiceover, music, and assembly instructions — or a fully rendered video
- Supports 10+ content niches, 20+ AI image tools, 15+ video tools, 10+ voice tools
- Three engine modes: Code-based (free), AI Platform (easy), Hybrid (best quality)

### Target Users
- Faceless YouTube/Instagram/TikTok creators
- Content agencies producing illustrated reels at scale
- Solo creators who want professional animated content without animation skills

---

## 2. TECH STACK

### Frontend
- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui components
- **State Management:** Zustand (lightweight, simple)
- **Charts/Data Viz:** Recharts
- **3D Preview:** Three.js / React Three Fiber (optional module)
- **Animation:** Framer Motion
- **Rich Text:** TipTap editor for script editing
- **Drag & Drop:** dnd-kit (for Kanban, scene reordering)

### Backend
- **Runtime:** Node.js with Next.js API routes
- **Database:** PostgreSQL (via Prisma ORM)
- **Auth:** NextAuth.js (Google, GitHub, email)
- **File Storage:** AWS S3 or Cloudflare R2
- **Queue/Jobs:** Bull MQ + Redis (for async generation tasks)
- **Real-time:** Socket.io or Server-Sent Events (for generation progress)

### AI Integrations (all via API)
- **Script Generation:** Anthropic Claude API (primary), OpenAI GPT-4o (fallback)
- **Image Generation:** See Section 5 for full list
- **Voice Generation:** ElevenLabs API, Play.ht API
- **Music Generation:** Suno API, Udio API
- **Video Assembly:** Remotion (code-to-video), FFmpeg
- **Video Analysis:** Twelve Labs API, Google Video Intelligence

### DevOps
- **Hosting:** Vercel (frontend) + Railway/Fly.io (backend/workers)
- **CI/CD:** GitHub Actions
- **Monitoring:** Sentry (errors), Posthog (analytics)
- **Secrets:** Environment variables via Vercel/Railway

---

## 3. DATABASE SCHEMA

```prisma
// prisma/schema.prisma

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  plan          Plan      @default(FREE)
  credits       Int       @default(100)
  createdAt     DateTime  @default(now())
  projects      Project[]
  apiKeys       ApiKey[]
  teamMembers   TeamMember[]
}

model ApiKey {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  service   String   // "elevenlabs", "midjourney", "openai", etc.
  key       String   @encrypted
  createdAt DateTime @default(now())
}

model Project {
  id            String      @id @default(cuid())
  userId        String
  user          User        @relation(fields: [userId], references: [id])
  name          String
  description   String?
  format        Format      @default(REEL_9_16)
  artStyle      String      @default("comic")
  customStyle   String?     // Custom style prompt override
  imgTool       String      @default("midjourney")
  voiceTool     String      @default("elevenlabs")
  voiceType     String      @default("deep_male")
  musicTool     String      @default("suno")
  engineMode    EngineMode  @default(HYBRID)
  niche         String?
  status        ProjectStatus @default(DRAFT)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  styleGuide    StyleGuide?
  characters    Character[]
  scenes        Scene[]
  assets        Asset[]
  exports       Export[]
  teamMembers   TeamMember[]
  moodBoard     MoodItem[]
}

model StyleGuide {
  id              String  @id @default(cuid())
  projectId       String  @unique
  project         Project @relation(fields: [projectId], references: [id])
  primaryColor    String  @default("#7c6bf0")
  secondaryColor  String  @default("#00dba8")
  artStyle        String  @default("Semi-realistic comic illustration")
  font            String  @default("Nunito")
  notes           String? // Additional style notes
  colorPalette    Json?   // Array of hex colors
  referenceImages Json?   // URLs to reference images
}

model Character {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  name        String
  appearance  String   // Detailed description for AI prompts
  role        String   @default("protagonist")
  refImageUrl String?  // Generated character reference sheet
  promptBase  String?  // Base prompt snippet for this character
  order       Int      @default(0)
}

model Scene {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  order       Int
  narration   String   // Voiceover text
  overlay     String   // On-screen text (* for highlights)
  emoji       String   @default("🎬")
  imageDesc   String   // Detailed image description
  bgColor     String   @default("#1a1520")
  imageUrl    String?  // Generated image URL
  imagePrompt String?  // Full prompt used to generate
  audioUrl    String?  // Generated voiceover clip URL
  videoUrl    String?  // Generated video clip URL (if using video gen)
  duration    Float?   // Duration in seconds
  status      SceneStatus @default(DRAFT)
  versions    SceneVersion[]
  comments    Comment[]
}

model SceneVersion {
  id        String   @id @default(cuid())
  sceneId   String
  scene     Scene    @relation(fields: [sceneId], references: [id])
  imageUrl  String?
  videoUrl  String?
  note      String?
  createdAt DateTime @default(now())
}

model Comment {
  id        String   @id @default(cuid())
  sceneId   String
  scene     Scene    @relation(fields: [sceneId], references: [id])
  userId    String
  text      String
  createdAt DateTime @default(now())
}

model Asset {
  id        String   @id @default(cuid())
  projectId String
  project   Project  @relation(fields: [projectId], references: [id])
  name      String
  type      AssetType
  url       String
  metadata  Json?
  createdAt DateTime @default(now())
}

model MoodItem {
  id        String  @id @default(cuid())
  projectId String
  project   Project @relation(fields: [projectId], references: [id])
  title     String
  note      String?
  color     String?
  imageUrl  String?
  order     Int     @default(0)
}

model Export {
  id        String      @id @default(cuid())
  projectId String
  project   Project     @relation(fields: [projectId], references: [id])
  type      ExportType
  url       String?
  status    ExportStatus @default(PENDING)
  metadata  Json?
  createdAt DateTime    @default(now())
}

model TeamMember {
  id        String  @id @default(cuid())
  projectId String
  project   Project @relation(fields: [projectId], references: [id])
  userId    String
  user      User    @relation(fields: [userId], references: [id])
  role      String  @default("editor")
}

enum Plan { FREE, STARTER, PRO, ENTERPRISE }
enum Format { REEL_9_16, YOUTUBE_16_9, SQUARE_1_1, STORY_9_16 }
enum EngineMode { CODE, PLATFORM, HYBRID }
enum ProjectStatus { DRAFT, IN_PROGRESS, REVIEW, COMPLETED, ARCHIVED }
enum SceneStatus { DRAFT, IMAGE_GENERATED, VOICE_GENERATED, VIDEO_GENERATED, APPROVED }
enum AssetType { IMAGE, AUDIO, VIDEO, STYLE, DOCUMENT }
enum ExportType { PDF, CSV, PROMPTS, JSON, VIDEO_MP4, SCRIPT_TXT }
enum ExportStatus { PENDING, PROCESSING, COMPLETED, FAILED }
```

---

## 4. APPLICATION PAGES & FEATURES

### 4.1 Dashboard (`/dashboard`)
- Project grid/list view
- Quick stats: total projects, credits remaining, recent exports
- "New Project" wizard
- Template gallery (12+ presets: Stoic, Psychology, Finance, etc.)
- What's Next engine (suggests next action based on project state)

### 4.2 Project Editor (`/project/[id]`)
Main workspace with tabbed interface:

#### Tab: Story (`/project/[id]/story`)
- Rich text input for topic/idea
- AI script generator (calls Claude API)
- Format selector (Reel, YouTube, Square, Story)
- Niche presets with auto-configuration
- Topic suggestion engine

#### Tab: Style (`/project/[id]/style`)
- 8+ art style presets with preview images
- Custom style prompt editor
- Color palette builder (primary, secondary, generated palette)
- Voice type selector (6 options)
- Music mood selector
- Style guide preview card
- Mood board (drag-and-drop image/color cards)

#### Tab: Characters (`/project/[id]/characters`)
- Character cards with name, appearance, role
- Character reference sheet generator (AI prompt)
- Character consistency checker
- Import character from image

#### Tab: Scenes (`/project/[id]/scenes`)
- Scene list with drag-to-reorder
- Per-scene editor: narration, overlay text, image description, emoji, bg color
- Split view: editor left, phone preview right
- Add/remove/duplicate scenes
- Bulk operations

#### Tab: Kanban (`/project/[id]/kanban`)
- 6-column board: Draft → Storyboarded → Animating → Review → Revision → Approved
- Drag scenes between columns
- Inline comments per scene
- Assignee tags
- Filter by status/assignee

#### Tab: Generate (`/project/[id]/generate`)
- One-click "Generate All" button
- Step-by-step generation: Script → Images → Voice → Music → Assembly
- Progress indicators per step
- Preview generated assets inline
- Regenerate individual scenes
- A/B comparison of scene versions

#### Tab: Prompts (`/project/[id]/prompts`)
- Character reference prompt (Step 1)
- Per-scene image prompts (Step 2)
- Tool-specific formatting (Midjourney, Flux, Leonardo, etc.)
- One-click copy individual or all
- Auto-fill from style guide
- Custom field inputs for remaining [BRACKETED] values

#### Tab: Timeline (`/project/[id]/timeline`)
- Gantt chart with stage progress
- Deadlines and milestones per stage
- Dependency arrows between stages
- Auto-calculated estimated completion

#### Tab: Preview (`/project/[id]/preview`)
- Full phone/screen preview with generated images
- Play/pause with auto-advance
- Text overlay rendering with yellow highlights
- Audio sync preview (when voice is generated)
- Export preview as GIF/video

#### Tab: Export (`/project/[id]/export`)
- PDF Production Plan
- CSV Scene List
- TXT Prompt Package
- JSON Project Backup
- MP4 Rendered Video (via Remotion)
- Copy buttons for scripts, prompts, overlays

### 4.3 Tool Settings (`/settings/tools`)
- API key management for each AI service
- Tool preference configuration
- Credit usage tracking per tool
- Cost calculator

### 4.4 Templates (`/templates`)
- 12+ project templates (Stoic, Psychology, Finance, History, etc.)
- Community templates (user-shared)
- Template preview with sample scenes
- One-click clone to new project

### 4.5 AI Assistant (`/assistant`)
- Scene Analyzer: describe a scene → get tool recommendations
- Cost Optimizer: analyze pipeline → suggest cheaper alternatives
- Quality Checker: review configuration → flag issues
- Prompt Chainer: one description → prompts for ALL stages

---

## 5. COMPLETE TOOL REGISTRY

### Image Generation Tools
```typescript
const IMAGE_TOOLS = [
  { id: "midjourney", name: "Midjourney", cost: 10, apiAvailable: true, suffix: "--v 6.1 --style raw --s 250", formats: ["--ar 9:16", "--ar 16:9", "--ar 1:1"], features: ["cref", "sref", "style_tuner"], quality: 5 },
  { id: "nano_banana", name: "Nano Banana 2 (Gemini)", cost: 0, apiAvailable: true, suffix: "", formats: ["9:16", "16:9", "1:1"], features: ["character_consistency", "iterative_editing", "4k"], quality: 5 },
  { id: "flux", name: "Flux", cost: 0, apiAvailable: true, suffix: "", formats: ["9:16", "16:9"], features: ["kontext", "open_source"], quality: 4 },
  { id: "leonardo", name: "Leonardo AI", cost: 10, apiAvailable: true, suffix: "", formats: ["9:16", "16:9", "1:1"], features: ["phoenix", "canvas_editor", "multiple_models"], quality: 4 },
  { id: "dalle3", name: "DALL·E 3", cost: 20, apiAvailable: true, suffix: "", formats: ["1024x1792", "1792x1024", "1024x1024"], features: ["prompt_adherence", "text_rendering"], quality: 4 },
  { id: "gpt_image", name: "GPT Image (4o)", cost: 20, apiAvailable: true, suffix: "", formats: ["auto"], features: ["conversational_editing", "iterative"], quality: 4 },
  { id: "stable_diffusion", name: "Stable Diffusion", cost: 0, apiAvailable: true, suffix: "", formats: ["any"], features: ["lora", "controlnet", "full_control", "local"], quality: 4 },
  { id: "firefly", name: "Adobe Firefly", cost: 10, apiAvailable: true, suffix: "", formats: ["9:16", "16:9"], features: ["commercially_safe", "adobe_integration"], quality: 4 },
  { id: "ideogram", name: "Ideogram", cost: 8, apiAvailable: true, suffix: "", formats: ["9:16", "16:9"], features: ["best_text_rendering"], quality: 4 },
  { id: "reve", name: "Reve Image", cost: 0, apiAvailable: false, suffix: "", formats: ["auto"], features: ["best_prompt_adherence"], quality: 5 },
  { id: "openart", name: "OpenArt", cost: 16, apiAvailable: true, suffix: "", formats: ["any"], features: ["100_models", "character_consistency", "lip_sync", "video"], quality: 5 },
  { id: "dzine", name: "Dzine (Stylar)", cost: 9, apiAvailable: true, suffix: "", formats: ["up_to_6144"], features: ["layer_based", "multi_model", "precise_control"], quality: 4 },
  { id: "google_imagefx", name: "Google ImageFX", cost: 0, apiAvailable: false, suffix: "", formats: ["auto"], features: ["imagen4", "photorealistic"], quality: 4 },
  { id: "playground", name: "Playground AI", cost: 0, apiAvailable: true, suffix: "", formats: ["auto"], features: ["fast", "50_free"], quality: 3 },
  { id: "nightcafe", name: "NightCafe", cost: 10, apiAvailable: false, suffix: "", formats: ["auto"], features: ["community", "multiple_models"], quality: 3 },
  { id: "krea", name: "Krea AI", cost: 24, apiAvailable: true, suffix: "", formats: ["auto"], features: ["realtime_generation"], quality: 4 },
  { id: "freepik", name: "Freepik AI", cost: 9, apiAvailable: true, suffix: "", formats: ["auto"], features: ["stock_plus_ai"], quality: 3 },
  { id: "canva_ai", name: "Canva AI", cost: 13, apiAvailable: false, suffix: "", formats: ["auto"], features: ["templates", "design_tools"], quality: 3 },
  { id: "bing_create", name: "Bing Image Creator", cost: 0, apiAvailable: false, suffix: "", formats: ["auto"], features: ["dalle3_free", "unlimited"], quality: 3 },
  { id: "craiyon", name: "Craiyon", cost: 0, apiAvailable: false, suffix: "", formats: ["auto"], features: ["no_signup", "free"], quality: 2 },
];
```

### Video Generation Tools
```typescript
const VIDEO_TOOLS = [
  { id: "runway", name: "Runway Gen-4.5", cost: 28, features: ["region_motion", "camera_control", "extend"] },
  { id: "kling", name: "Kling 2.6", cost: 10, features: ["audio_video_cogen", "best_value"] },
  { id: "sora", name: "Sora 2", cost: 20, features: ["20s_clips", "cinematic"] },
  { id: "veo", name: "Veo 3.1 (Google)", cost: 20, features: ["coherence", "google_integration"] },
  { id: "pika", name: "Pika 2.5", cost: 8, features: ["fast", "affordable", "social_focused"] },
  { id: "luma", name: "Luma Dream Machine", cost: 24, features: ["quality", "extend_workflows"] },
  { id: "hailuo", name: "Hailuo", cost: 10, features: ["affordable", "good_quality"] },
  { id: "seedance", name: "Seedance (ByteDance)", cost: 15, features: ["character_motion"] },
  { id: "wan", name: "Wan 2.6", cost: 10, features: ["popular", "fast"] },
  { id: "vidu", name: "Vidu", cost: 10, features: ["text_image_to_video"] },
  { id: "minimax", name: "Minimax", cost: 10, features: ["camera_control"] },
  { id: "ltx", name: "LTX Studio", cost: 25, features: ["full_pipeline", "storyboard_to_video"] },
  { id: "heygen", name: "HeyGen", cost: 29, features: ["ai_avatar", "lip_sync"] },
  { id: "synthesia", name: "Synthesia", cost: 30, features: ["ai_presenter", "120_languages"] },
  { id: "did", name: "D-ID", cost: 6, features: ["photo_to_talking_head"] },
];
```

### Voice Tools
```typescript
const VOICE_TOOLS = [
  { id: "elevenlabs", name: "ElevenLabs", cost: 5, features: ["best_quality", "voice_cloning", "sfx"] },
  { id: "playht", name: "Play.ht", cost: 39, features: ["ultra_realistic", "api"] },
  { id: "murf", name: "Murf AI", cost: 26, features: ["professional_narration"] },
  { id: "lovo", name: "LOVO AI", cost: 25, features: ["emotional_range"] },
  { id: "speechify", name: "Speechify", cost: 99, features: ["audiobook_quality"], costPeriod: "year" },
  { id: "dupdub", name: "DupDub", cost: 20, features: ["voice_cloning"] },
  { id: "neets", name: "Neets.ai", cost: 0, features: ["free_tier"] },
  { id: "edge_tts", name: "Edge TTS", cost: 0, features: ["microsoft_voices", "free"] },
  { id: "bark", name: "Bark", cost: 0, features: ["open_source", "local"] },
  { id: "fish_audio", name: "Fish Audio", cost: 15, features: ["voice_cloning", "multilingual"] },
];
```

### Music Tools
```typescript
const MUSIC_TOOLS = [
  { id: "suno", name: "Suno", cost: 10, features: ["full_songs", "text_to_music", "most_popular"] },
  { id: "udio", name: "Udio", cost: 10, features: ["high_quality", "compositions"] },
  { id: "mubert", name: "Mubert", cost: 14, features: ["ambient", "lofi", "backgrounds"] },
  { id: "soundraw", name: "Soundraw", cost: 17, features: ["customizable"] },
  { id: "aiva", name: "AIVA", cost: 11, features: ["classical", "orchestral"] },
  { id: "epidemic", name: "Epidemic Sound", cost: 15, features: ["licensed_library", "safe"] },
  { id: "artlist", name: "Artlist", cost: 10, features: ["curated", "high_quality"] },
  { id: "pixabay_audio", name: "Pixabay Audio", cost: 0, features: ["free", "royalty_free"] },
  { id: "uppbeat", name: "Uppbeat", cost: 7, features: ["youtube_safe"] },
];
```

### Editing/Assembly Tools
```typescript
const EDIT_TOOLS = [
  { id: "remotion", name: "Remotion", cost: 0, features: ["code_to_video", "react", "batch_render"] },
  { id: "motion_canvas", name: "Motion Canvas", cost: 0, features: ["typescript", "explainer_videos"] },
  { id: "ffmpeg", name: "FFmpeg", cost: 0, features: ["cli", "assembly", "encoding"] },
  { id: "capcut", name: "CapCut", cost: 0, features: ["beginner", "auto_captions", "most_popular"] },
  { id: "davinci", name: "DaVinci Resolve", cost: 0, features: ["professional", "color_grading"] },
  { id: "premiere", name: "Premiere Pro", cost: 23, features: ["industry_standard"] },
  { id: "after_effects", name: "After Effects", cost: 23, features: ["motion_graphics"] },
];
```

---

## 6. API ROUTES

```
POST   /api/projects                    Create new project
GET    /api/projects                    List user's projects
GET    /api/projects/:id               Get project details
PUT    /api/projects/:id               Update project
DELETE /api/projects/:id               Delete project

POST   /api/projects/:id/generate/script     Generate script via AI
POST   /api/projects/:id/generate/prompts    Generate image prompts
POST   /api/projects/:id/generate/images     Generate images (async job)
POST   /api/projects/:id/generate/voice      Generate voiceover (async job)
POST   /api/projects/:id/generate/music      Generate background music
POST   /api/projects/:id/generate/video      Render final video (async job)
POST   /api/projects/:id/generate/all        Full pipeline generation

GET    /api/projects/:id/scenes              List scenes
POST   /api/projects/:id/scenes              Add scene
PUT    /api/projects/:id/scenes/:sceneId     Update scene
DELETE /api/projects/:id/scenes/:sceneId     Delete scene
POST   /api/projects/:id/scenes/reorder      Reorder scenes

POST   /api/projects/:id/characters          Add character
PUT    /api/projects/:id/characters/:charId  Update character
DELETE /api/projects/:id/characters/:charId  Delete character

POST   /api/projects/:id/export/:type        Generate export (pdf/csv/json/mp4)
GET    /api/projects/:id/exports             List exports

POST   /api/ai/script                  Generate script
POST   /api/ai/analyze                 Analyze scene/video
POST   /api/ai/optimize                Cost optimization
POST   /api/ai/quality-check           Quality check pipeline
POST   /api/ai/prompt-chain            Generate all prompts from description

GET    /api/tools                      List all available tools
GET    /api/tools/:category            List tools by category
POST   /api/tools/test                 Test API key for a tool

GET    /api/templates                  List project templates
POST   /api/templates/:id/clone        Clone template to new project

POST   /api/render/preview             Generate preview frame
POST   /api/render/video               Start video render job
GET    /api/render/:jobId/status       Check render job status

WebSocket /ws/project/:id              Real-time updates (generation progress)
```

---

## 7. KEY FEATURES TO IMPLEMENT

### Phase 1: Core (MVP)
- [ ] User auth (NextAuth)
- [ ] Project CRUD
- [ ] Scene editor with drag-to-reorder
- [ ] Character management
- [ ] Style guide builder
- [ ] AI script generation (Claude API)
- [ ] Prompt generation engine (fills templates from style guide + characters)
- [ ] Phone preview with text overlay rendering
- [ ] Copy prompts (individual + bulk)
- [ ] Export: PDF, CSV, TXT, JSON
- [ ] 12 project templates

### Phase 2: Generation
- [ ] Image generation via API (Midjourney/Flux/Leonardo/Nano Banana)
- [ ] Voice generation via ElevenLabs API
- [ ] Music generation via Suno API
- [ ] Generated asset preview in scenes
- [ ] Scene version history
- [ ] A/B version comparison
- [ ] Async job queue with progress indicators

### Phase 3: Assembly
- [ ] Video assembly via Remotion
- [ ] Ken Burns effect on images
- [ ] Text overlay rendering with highlight animation
- [ ] Audio sync (voice + music)
- [ ] MP4 export
- [ ] Batch render multiple projects

### Phase 4: Collaboration & Scale
- [ ] Kanban board for scene management
- [ ] Team members with roles
- [ ] Comments on scenes
- [ ] Gantt timeline with dependencies
- [ ] Cost calculator across all tools
- [ ] Usage analytics dashboard

### Phase 5: Intelligence
- [ ] AI Scene Analyzer
- [ ] AI Cost Optimizer
- [ ] AI Quality Checker
- [ ] AI Prompt Chainer (one description → all stage prompts)
- [ ] Video analysis (Twelve Labs integration)
- [ ] Style extraction from reference images
- [ ] Character extraction from reference images
- [ ] What's Next recommendation engine

### Phase 6: Advanced
- [ ] 3D scene preview (Three.js)
- [ ] Code vs AI comparison per stage
- [ ] Community template marketplace
- [ ] Webhook integrations
- [ ] Zapier/Make.com triggers
- [ ] White-label / API for agencies
- [ ] Mobile responsive editor

---

## 8. PROMPT TEMPLATES

### Script Generation
```
You are an expert video script writer. Create an illustrated video script.

STORY/TOPIC: {{topic}}
FORMAT: {{format}} ({{aspectRatio}})
ART STYLE: {{artStyle}}
CHARACTERS: {{characterDescriptions}}
DURATION: {{duration}}
SCENES: {{numScenes}}

Generate exactly {{numScenes}} scenes as JSON array:
[{
  "narration": "Voiceover text (1-2 sentences)",
  "overlay": "Bold text on screen. *asterisks* = yellow highlights. 2-3 short lines.",
  "emoji": "Scene mood emoji",
  "imageDesc": "Detailed visual description for AI image generation",
  "bgColor": "Dark hex color matching mood"
}]
```

### Image Prompt Template
```
{{stylePrompt}}, {{sceneImageDesc}}, featuring {{characterAppearance}}, 
detailed expressive scene, professional quality {{formatSuffix}} {{toolSuffix}}
```

### Character Reference Template
```
{{stylePrompt}}, character reference sheet of {{characterAppearance}}, 
multiple angles (front, 3/4, side), consistent appearance, 
neutral and emotional expressions, full body and close-up, 
white background {{formatSuffix}} {{toolSuffix}}
```

---

## 9. ART STYLE PRESETS

```typescript
const STYLES = [
  { id: "comic", name: "Comic Illustration", prompt: "semi-realistic comic book illustration, clean ink outlines, warm muted color palette, detailed expressive faces, graphic novel aesthetic" },
  { id: "anime", name: "Anime / Manga", prompt: "anime illustration style, vibrant colors, expressive eyes, detailed hair, Japanese animation aesthetic, soft shading" },
  { id: "realistic", name: "Hyper-Realistic", prompt: "hyper-realistic digital art, photorealistic, cinematic lighting, detailed textures, 8k quality, dramatic composition" },
  { id: "watercolor", name: "Watercolor", prompt: "beautiful watercolor painting style, soft color bleeds, textured paper feel, artistic and dreamy, delicate brush strokes" },
  { id: "3d_render", name: "3D Pixar Style", prompt: "3D rendered illustration, Pixar style, polished smooth surfaces, vibrant lighting, subsurface scattering, cinematic" },
  { id: "flat", name: "Flat Vector", prompt: "flat vector illustration style, bold solid colors, clean geometric shapes, minimal design, modern infographic aesthetic" },
  { id: "noir", name: "Dark Noir", prompt: "dark noir illustration, high contrast, dramatic shadows, moody atmosphere, desaturated with single color accent, cinematic" },
  { id: "vintage", name: "Vintage Retro", prompt: "vintage retro illustration style, muted faded color palette, halftone dots, aged paper texture, 1950s advertisement aesthetic" },
  { id: "oil_painting", name: "Oil Painting", prompt: "classical oil painting style, rich colors, visible brushstrokes, chiaroscuro lighting, museum quality, fine art" },
  { id: "line_art", name: "Line Art", prompt: "elegant line art illustration, minimal black ink on white, fine detailed linework, sophisticated and clean, editorial style" },
];
```

---

## 10. NICHE PRESETS

```typescript
const NICHES = [
  { id: "stoic", name: "Stoic / Philosophy", defaultStyle: "realistic", defaultVoice: "deep_male", topics: [...], colors: ["#1a1a2e", "#c9a84c"] },
  { id: "psychology", name: "Psychology Facts", defaultStyle: "comic", defaultVoice: "warm_female", topics: [...], colors: ["#1a1032", "#9b59b6"] },
  { id: "history", name: "Historical Stories", defaultStyle: "oil_painting", defaultVoice: "narrator", topics: [...], colors: ["#2a1a0a", "#c4955a"] },
  { id: "crime", name: "True Crime", defaultStyle: "noir", defaultVoice: "deep_male", topics: [...], colors: ["#0a0a12", "#8b0000"] },
  { id: "finance", name: "Finance", defaultStyle: "flat", defaultVoice: "narrator", topics: [...], colors: ["#0a1a0a", "#00c853"] },
  { id: "books", name: "Book Summaries", defaultStyle: "watercolor", defaultVoice: "warm_female", topics: [...], colors: ["#1a1520", "#4a90d9"] },
  { id: "explainer", name: "Animated Explainers", defaultStyle: "flat", defaultVoice: "energetic", topics: [...], colors: ["#1a2744", "#4ecdc4"] },
  { id: "selfhelp", name: "Self-Improvement", defaultStyle: "realistic", defaultVoice: "deep_male", topics: [...], colors: ["#1a1025", "#ff6348"] },
  { id: "ai_tech", name: "AI & Tech", defaultStyle: "3d_render", defaultVoice: "energetic", topics: [...], colors: ["#0a0a1a", "#7c6bf0"] },
  { id: "kids", name: "Kids Educational", defaultStyle: "3d_render", defaultVoice: "child", topics: [...], colors: ["#ff6b81", "#ffd93d"] },
  { id: "motivation", name: "Motivation", defaultStyle: "comic", defaultVoice: "deep_male", topics: [...], colors: ["#1a1025", "#ff6348"] },
  { id: "relationships", name: "Relationships", defaultStyle: "comic", defaultVoice: "warm_female", topics: [...], colors: ["#1a1215", "#e74c3c"] },
];
```

---

## 11. ENVIRONMENT VARIABLES

```env
# Auth
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# Database
DATABASE_URL=

# AI Services
ANTHROPIC_API_KEY=
OPENAI_API_KEY=

# Image Generation
MIDJOURNEY_API_KEY=
LEONARDO_API_KEY=
STABILITY_API_KEY=
GOOGLE_GEMINI_API_KEY=
OPENART_API_KEY=

# Video Generation
RUNWAY_API_KEY=
KLING_API_KEY=

# Voice
ELEVENLABS_API_KEY=
PLAYHT_API_KEY=

# Music
SUNO_API_KEY=

# Video Analysis
TWELVE_LABS_API_KEY=

# Storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
S3_BUCKET=

# Redis
REDIS_URL=

# Monitoring
SENTRY_DSN=
POSTHOG_KEY=
```

---

## 12. FOLDER STRUCTURE

```
/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── templates/page.tsx
│   │   └── settings/page.tsx
│   ├── project/
│   │   └── [id]/
│   │       ├── page.tsx (redirect to story)
│   │       ├── story/page.tsx
│   │       ├── style/page.tsx
│   │       ├── characters/page.tsx
│   │       ├── scenes/page.tsx
│   │       ├── kanban/page.tsx
│   │       ├── generate/page.tsx
│   │       ├── prompts/page.tsx
│   │       ├── timeline/page.tsx
│   │       ├── preview/page.tsx
│   │       └── export/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── projects/route.ts
│   │   ├── projects/[id]/route.ts
│   │   ├── projects/[id]/scenes/route.ts
│   │   ├── projects/[id]/generate/route.ts
│   │   ├── projects/[id]/export/route.ts
│   │   ├── ai/route.ts
│   │   ├── tools/route.ts
│   │   └── render/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/ (shadcn components)
│   ├── editor/
│   │   ├── SceneEditor.tsx
│   │   ├── CharacterCard.tsx
│   │   ├── StylePicker.tsx
│   │   ├── PromptBuilder.tsx
│   │   └── PhonePreview.tsx
│   ├── kanban/
│   │   ├── KanbanBoard.tsx
│   │   └── KanbanCard.tsx
│   ├── timeline/
│   │   └── GanttChart.tsx
│   └── shared/
│       ├── Navbar.tsx
│       ├── Sidebar.tsx
│       └── CreditBadge.tsx
├── lib/
│   ├── ai/
│   │   ├── claude.ts
│   │   ├── prompt-engine.ts
│   │   └── analyzers.ts
│   ├── generators/
│   │   ├── image.ts (routes to correct image API)
│   │   ├── voice.ts
│   │   ├── music.ts
│   │   └── video.ts
│   ├── tools/
│   │   ├── registry.ts (all tool definitions)
│   │   ├── midjourney.ts
│   │   ├── elevenlabs.ts
│   │   ├── suno.ts
│   │   └── ... (one file per tool integration)
│   ├── render/
│   │   ├── remotion-template.tsx
│   │   └── ffmpeg.ts
│   ├── db.ts (Prisma client)
│   ├── auth.ts (NextAuth config)
│   └── utils.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
│   ├── templates/ (template preview images)
│   └── styles/ (style preview images)
├── workers/
│   ├── image-generator.ts
│   ├── voice-generator.ts
│   └── video-renderer.ts
├── .env.local
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

---

## 13. GETTING STARTED WITH CLAUDE CODE

### Initial Setup Commands
```bash
# Create Next.js project
npx create-next-app@latest kinora --typescript --tailwind --eslint --app --src-dir=false

# Install core dependencies
npm install prisma @prisma/client next-auth zustand recharts framer-motion
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install lucide-react class-variance-authority clsx tailwind-merge
npm install bull ioredis socket.io socket.io-client
npm install @remotion/cli @remotion/renderer remotion

# Install shadcn/ui
npx shadcn-ui@latest init

# Install AI SDKs
npm install @anthropic-ai/sdk openai
npm install @aws-sdk/client-s3

# Initialize Prisma
npx prisma init
# (paste the schema from Section 3)
npx prisma migrate dev --name init
npx prisma generate

# Dev server
npm run dev
```

### Claude Code Workflow
1. Start with Phase 1 (Core MVP)
2. Build one feature at a time
3. Test each feature before moving on
4. Use this document as the single source of truth
5. Reference specific sections when asking Claude Code to implement features

### Suggested Build Order
1. Database schema + Prisma setup
2. Auth (NextAuth with Google)
3. Project CRUD + dashboard
4. Scene editor + phone preview
5. Character management
6. Style guide builder
7. AI script generation
8. Prompt generation engine
9. Export functionality
10. Template system
11. Image generation integration
12. Voice generation integration
13. Video assembly (Remotion)
14. Kanban board
15. AI intelligence features

---

## 14. MONETIZATION MODEL

### Free Tier
- 3 projects
- 50 AI generations/month
- Basic templates
- Export: JSON, TXT only

### Starter ($12/mo)
- 10 projects
- 500 AI generations/month
- All templates
- All exports including PDF
- 1 team member

### Pro ($29/mo)
- Unlimited projects
- 2000 AI generations/month
- Priority generation queue
- Video rendering (Remotion)
- 5 team members
- API access
- Custom style presets

### Enterprise ($79/mo)
- Everything in Pro
- Unlimited generations
- White-label exports
- Unlimited team members
- Priority support
- Custom integrations

---

*This document serves as the complete blueprint for building the Kinora — AI Video Production Studio. Use it as your reference when working with Claude Code or any development tool.*
