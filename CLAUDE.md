# CLAUDE.md — Kinora

## Project Summary
This is a full-stack Next.js application for creating AI-illustrated narrative videos (Reels, YouTube Shorts, long-form). It automates the pipeline: idea → script → illustrations → voice → music → assembly → export.

## Key Reference
- **Full specification:** See `PROJECT-SPEC.md` for complete architecture, database schema, all tool integrations, API routes, and implementation phases.
- **Build order:** Follow the phased approach in Section 7 of PROJECT-SPEC.md
- **Tool registry:** Section 5 has all 70+ AI tools with their APIs, costs, and features

## Tech Stack
- Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn/ui
- PostgreSQL + Prisma ORM, NextAuth.js
- Zustand for state, dnd-kit for drag-and-drop
- Anthropic Claude API for AI features
- Remotion for video rendering, FFmpeg for assembly

## Commands
- `npm run dev` — Start development server
- `npx prisma migrate dev` — Run database migrations
- `npx prisma studio` — Open database GUI
- `npm run build` — Production build
- `npm run lint` — Run ESLint

## Architecture Notes
- All AI integrations go through `/lib/generators/` with a unified interface
- Tool registry in `/lib/tools/registry.ts` defines every tool with its API config
- Prompt engine in `/lib/ai/prompt-engine.ts` handles template filling from style guide + characters
- Async jobs (image gen, voice gen, video render) use Bull MQ workers in `/workers/`
- Real-time progress updates via WebSocket on `/ws/project/:id`

## AI Integration Pattern
Every AI tool follows this pattern:
```typescript
interface GenerationResult {
  url: string;
  metadata: Record<string, any>;
  cost: number;
  tool: string;
}

async function generate(tool: string, prompt: string, options: ToolOptions): Promise<GenerationResult>
```

## Important Conventions
- Use server components by default, client components only when needed
- All API routes validate with zod schemas
- Tool API keys stored encrypted in database, never in env vars for user keys
- Credits are deducted per generation, tracked in database
- All generated assets stored in S3/R2 with project-scoped paths
