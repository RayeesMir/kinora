# QUICK REFERENCE — Kinora

## What This App Does
Text → Script → AI Illustrations → Voice → Music → Video
A production platform for creating illustrated narrative videos (Reels, YouTube, TikTok).

## Core Pipeline (every project follows this)
```
📝 Topic Input
  ↓ Claude API generates script
✍️ Script (narration + text overlays per scene)
  ↓ Prompt engine fills templates from style guide
🎨 Image Prompts (per scene, tool-specific)
  ↓ Image API generates illustrations  
🖼️ Illustrations (consistent characters across scenes)
  ↓ ElevenLabs API generates voiceover
🎙️ Voice (synced to scenes)
  ↓ Suno API generates music
🎵 Music (background track)
  ↓ Remotion/FFmpeg assembles
🎬 Final Video (MP4 with text overlays, transitions)
```

## 70+ Integrated Tools (grouped by stage)
- **20 Image tools:** Midjourney, Nano Banana 2, Flux, Leonardo, DALL·E 3, GPT Image, Stable Diffusion, Firefly, Ideogram, Reve, OpenArt, Dzine, ImageFX, Playground, NightCafe, Krea, Freepik, Canva, Bing Creator, Craiyon
- **15 Video tools:** Runway, Kling, Sora, Veo, Pika, Luma, Hailuo, Seedance, Wan, Vidu, Minimax, LTX, HeyGen, Synthesia, D-ID
- **10 Voice tools:** ElevenLabs, Play.ht, Murf, LOVO, Speechify, DupDub, Neets, Edge TTS, Bark, Fish Audio
- **9 Music tools:** Suno, Udio, Mubert, Soundraw, AIVA, Epidemic, Artlist, Pixabay, Uppbeat
- **7 Edit tools:** Remotion, Motion Canvas, FFmpeg, CapCut, DaVinci, Premiere, After Effects

## Key Features (by phase)
**Phase 1:** Project CRUD, scene editor, characters, style guide, AI script gen, prompt gen, preview, exports
**Phase 2:** Image gen API, voice gen API, music gen, asset preview, version history, job queue
**Phase 3:** Video assembly (Remotion), Ken Burns, text overlays, audio sync, MP4 export
**Phase 4:** Kanban, teams, comments, Gantt timeline, cost calculator
**Phase 5:** AI analyzer, AI optimizer, AI quality checker, AI prompt chainer, What's Next engine

## Database (6 core tables)
Project → has many → Scenes, Characters, Assets, Exports, MoodItems, TeamMembers
Scene → has many → SceneVersions, Comments
Project → has one → StyleGuide

## Files to Give Claude Code
1. `PROJECT-SPEC.md` — Full 500-line spec (schema, APIs, tools, features, folder structure)
2. `CLAUDE.md` — Auto-read instructions for Claude Code
3. `setup.sh` — One-command project bootstrap
