// Prompt engine — builds Claude prompts from project data (Section 8 of PROJECT-SPEC.md)

const FORMAT_LABELS: Record<string, { label: string; aspectRatio: string; duration: string; defaultScenes: number }> = {
  REEL_9_16:      { label: "Instagram Reel / YouTube Short", aspectRatio: "9:16 vertical", duration: "30-60 seconds", defaultScenes: 6 },
  YOUTUBE_16_9:   { label: "YouTube Video", aspectRatio: "16:9 horizontal", duration: "3-8 minutes", defaultScenes: 10 },
  SQUARE_1_1:     { label: "Square Post", aspectRatio: "1:1 square", duration: "30-45 seconds", defaultScenes: 5 },
  STORY_9_16:     { label: "Story", aspectRatio: "9:16 vertical", duration: "15-30 seconds", defaultScenes: 4 },
};

const STYLE_PROMPTS: Record<string, string> = {
  comic:       "semi-realistic comic book illustration, clean ink outlines, warm muted color palette",
  anime:       "anime illustration style, vibrant colors, expressive eyes",
  realistic:   "hyper-realistic digital art, photorealistic, cinematic lighting",
  watercolor:  "beautiful watercolor painting style, soft color bleeds, textured paper feel",
  "3d_render": "3D rendered illustration, Pixar style, polished smooth surfaces",
  flat:        "flat vector illustration style, bold solid colors, clean geometric shapes",
  noir:        "dark noir illustration, high contrast, dramatic shadows",
  vintage:     "vintage retro illustration style, muted faded color palette",
  oil_painting:"classical oil painting style, rich colors, visible brushstrokes",
  line_art:    "elegant line art illustration, minimal black ink on white",
};

interface Character {
  name: string;
  appearance: string;
  role: string;
}

interface ScriptPromptOptions {
  topic: string;
  format: string;
  artStyle: string;
  customStyle?: string | null;
  characters: Character[];
  numScenes: number;
  niche?: string | null;
}

export function buildScriptPrompt(opts: ScriptPromptOptions): string {
  const formatInfo = FORMAT_LABELS[opts.format] ?? FORMAT_LABELS.REEL_9_16;
  const stylePrompt = opts.customStyle?.trim() || STYLE_PROMPTS[opts.artStyle] || STYLE_PROMPTS.comic;

  const characterDesc = opts.characters.length > 0
    ? opts.characters.map(c => `- ${c.name} (${c.role}): ${c.appearance}`).join("\n")
    : "No specific characters defined — use generic figures appropriate to the story.";

  return `You are an expert video script writer specializing in AI-illustrated narrative content for social media.

Create a complete illustrated video script for the following:

STORY/TOPIC: ${opts.topic}
FORMAT: ${formatInfo.label} (${formatInfo.aspectRatio})
DURATION: ${formatInfo.duration}
ART STYLE: ${stylePrompt}
NICHE: ${opts.niche ?? "general"}
CHARACTERS:
${characterDesc}
NUMBER OF SCENES: ${opts.numScenes}

INSTRUCTIONS:
- Each scene has voiceover narration (1-2 punchy sentences), bold on-screen overlay text, a mood emoji, a detailed AI image description, and a background color
- Overlay text: use *asterisks* around key words/phrases for YELLOW highlight treatment (2-3 short lines max)
- Image descriptions must be self-contained — include character appearance, setting, lighting, composition, mood
- Background colors should be dark hex values that match the scene's emotional tone
- Keep narration conversational and engaging — this is for social media, not academia
- Pacing: hook hard in scene 1, build tension in the middle, strong payoff at the end

Respond with ONLY a valid JSON array — no markdown, no explanation, no code fences. Just the raw JSON:

[
  {
    "narration": "Voiceover text — 1-2 engaging sentences",
    "overlay": "Bold line one\\n*highlighted word* stands out\\nThird line",
    "emoji": "🎬",
    "imageDesc": "Detailed visual description for AI image generation including setting, characters, lighting, mood, and composition",
    "bgColor": "#1a1520"
  }
]

Generate exactly ${opts.numScenes} scenes now:`;
}
