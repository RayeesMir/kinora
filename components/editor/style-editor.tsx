"use client";

import { useState, useCallback, useRef } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Trash2, GripVertical, CheckCircle2, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Data ─────────────────────────────────────────────────────────────────────

const ART_STYLES = [
  {
    id: "comic",
    name: "Comic",
    emoji: "💥",
    prompt:
      "semi-realistic comic book illustration, clean ink outlines, warm muted color palette, detailed expressive faces, graphic novel aesthetic",
    preview: "from #1a1520 to #2a1a0a",
    accent: "#f59e0b",
  },
  {
    id: "anime",
    name: "Anime",
    emoji: "✨",
    prompt:
      "anime illustration style, vibrant colors, expressive eyes, detailed hair, Japanese animation aesthetic, soft shading",
    preview: "from #0a0a1a to #1a0a2a",
    accent: "#ec4899",
  },
  {
    id: "realistic",
    name: "Hyper-Real",
    emoji: "📸",
    prompt:
      "hyper-realistic digital art, photorealistic, cinematic lighting, detailed textures, 8k quality, dramatic composition",
    preview: "from #0a0a0a to #1a1a1a",
    accent: "#06b6d4",
  },
  {
    id: "watercolor",
    name: "Watercolor",
    emoji: "🎨",
    prompt:
      "beautiful watercolor painting style, soft color bleeds, textured paper feel, artistic and dreamy, delicate brush strokes",
    preview: "from #0a1020 to #1a2040",
    accent: "#60a5fa",
  },
  {
    id: "3d_render",
    name: "3D Pixar",
    emoji: "🎭",
    prompt:
      "3D rendered illustration, Pixar style, polished smooth surfaces, vibrant lighting, subsurface scattering, cinematic",
    preview: "from #0a1a2a to #0a2a3a",
    accent: "#34d399",
  },
  {
    id: "flat",
    name: "Flat Vector",
    emoji: "📐",
    prompt:
      "flat vector illustration style, bold solid colors, clean geometric shapes, minimal design, modern infographic aesthetic",
    preview: "from #0a1a0a to #1a2a1a",
    accent: "#4ade80",
  },
  {
    id: "noir",
    name: "Dark Noir",
    emoji: "🌑",
    prompt:
      "dark noir illustration, high contrast, dramatic shadows, moody atmosphere, desaturated with single color accent, cinematic",
    preview: "from #000000 to #0a0a0a",
    accent: "#dc2626",
  },
  {
    id: "vintage",
    name: "Vintage",
    emoji: "📜",
    prompt:
      "vintage retro illustration style, muted faded color palette, halftone dots, aged paper texture, 1950s advertisement aesthetic",
    preview: "from #1a1000 to #2a2000",
    accent: "#d97706",
  },
  {
    id: "oil_painting",
    name: "Oil Painting",
    emoji: "🖼️",
    prompt:
      "classical oil painting style, rich colors, visible brushstrokes, chiaroscuro lighting, museum quality, fine art",
    preview: "from #100a00 to #201400",
    accent: "#b45309",
  },
  {
    id: "line_art",
    name: "Line Art",
    emoji: "✒️",
    prompt:
      "elegant line art illustration, minimal black ink on white, fine detailed linework, sophisticated and clean, editorial style",
    preview: "from #0a0a0a to #1a1a1a",
    accent: "#e5e7eb",
  },
];

const VOICE_TYPES = [
  { id: "deep_male", label: "Deep Male", emoji: "🎙️", desc: "Authoritative narrator" },
  { id: "warm_female", label: "Warm Female", emoji: "🌸", desc: "Engaging storyteller" },
  { id: "narrator", label: "Narrator", emoji: "📖", desc: "Neutral documentary" },
  { id: "energetic", label: "Energetic", emoji: "⚡", desc: "High-energy content" },
  { id: "child", label: "Child", emoji: "🧒", desc: "Kids educational" },
  { id: "whisper", label: "Whisper", emoji: "🤫", desc: "Intimate & mysterious" },
];

const MUSIC_MOODS = [
  { id: "suno", label: "Suno", emoji: "🎵", desc: "Full AI-generated songs" },
  { id: "udio", label: "Udio", emoji: "🎶", desc: "High-quality compositions" },
  { id: "mubert", label: "Mubert", emoji: "🌊", desc: "Ambient & lofi" },
  { id: "soundraw", label: "Soundraw", emoji: "🎸", desc: "Customizable tracks" },
  { id: "pixabay_audio", label: "Pixabay", emoji: "🎹", desc: "Free royalty-free" },
  { id: "epidemic", label: "Epidemic Sound", emoji: "🔒", desc: "Licensed library" },
];

const FONTS = ["Nunito", "Inter", "Playfair Display", "Oswald", "Merriweather", "Montserrat", "Roboto Slab"];

const PALETTE_PRESETS = [
  { name: "Kinora Purple", colors: ["#7c6bf0", "#00dba8", "#1a1520", "#2d2440"] },
  { name: "Noir Red", colors: ["#dc2626", "#1a1a1a", "#0a0a0a", "#2a0a0a"] },
  { name: "Ocean Teal", colors: ["#06b6d4", "#0e7490", "#0a1a2a", "#1a2a3a"] },
  { name: "Forest Green", colors: ["#22c55e", "#16a34a", "#0a1a0a", "#1a2a1a"] },
  { name: "Sunset Gold", colors: ["#f59e0b", "#d97706", "#1a1000", "#2a2000"] },
  { name: "Rose Pink", colors: ["#ec4899", "#db2777", "#1a0a1a", "#2a0a2a"] },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface StyleGuideData {
  primaryColor: string;
  secondaryColor: string;
  artStyle: string;
  font: string;
  notes: string | null;
  colorPalette: string | null;
}

interface MoodItem {
  id: string;
  title: string;
  note: string | null;
  color: string | null;
  imageUrl: string | null;
  order: number;
}

interface StyleEditorProps {
  project: {
    id: string;
    artStyle: string;
    customStyle: string;
    voiceType: string;
    musicTool: string;
  };
  initialStyleGuide: StyleGuideData;
  initialMoodBoard: MoodItem[];
}

// ─── Debounce ─────────────────────────────────────────────────────────────────

function useDebounce<T extends (...args: Parameters<T>) => void>(fn: T, delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return useCallback(
    (...args: Parameters<T>) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => fn(...args), delay);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fn, delay]
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function StyleEditor({ project, initialStyleGuide, initialMoodBoard }: StyleEditorProps) {
  const [guide, setGuide] = useState<StyleGuideData>(initialStyleGuide);
  const [artStyleId, setArtStyleId] = useState(project.artStyle);
  const [customStyle, setCustomStyle] = useState(project.customStyle);
  const [voiceType, setVoiceType] = useState(project.voiceType);
  const [musicTool, setMusicTool] = useState(project.musicTool);
  const [palette, setPalette] = useState<string[]>(
    initialStyleGuide.colorPalette
      ? JSON.parse(initialStyleGuide.colorPalette)
      : [initialStyleGuide.primaryColor, initialStyleGuide.secondaryColor, "#1a1520", "#2d2440"]
  );
  const [moodBoard, setMoodBoard] = useState<MoodItem[]>(initialMoodBoard);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const selectedStyle = ART_STYLES.find((s) => s.id === artStyleId) ?? ART_STYLES[0];

  // ── Save ──────────────────────────────────────────────────────────────────

  const save = useCallback(
    async (patch: Record<string, unknown>) => {
      setSaving(true);
      setSaved(false);
      try {
        await fetch(`/api/projects/${project.id}/style`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } finally {
        setSaving(false);
      }
    },
    [project.id]
  );

  const debouncedSave = useDebounce(save, 700);

  function updateGuide(field: keyof StyleGuideData, value: string) {
    setGuide((prev) => ({ ...prev, [field]: value }));
    debouncedSave({ [field]: value });
  }

  function selectStyle(style: (typeof ART_STYLES)[number]) {
    setArtStyleId(style.id);
    setGuide((prev) => ({ ...prev, artStyle: style.prompt }));
    debouncedSave({ artStyleId: style.id, artStyle: style.prompt });
  }

  function updatePaletteColor(index: number, color: string) {
    const next = [...palette];
    next[index] = color;
    setPalette(next);
    // Primary and secondary also update guide
    if (index === 0) setGuide((prev) => ({ ...prev, primaryColor: color }));
    if (index === 1) setGuide((prev) => ({ ...prev, secondaryColor: color }));
    debouncedSave({
      primaryColor: index === 0 ? color : palette[0],
      secondaryColor: index === 1 ? color : palette[1],
      colorPalette: JSON.stringify(next),
    });
  }

  function applyPalettePreset(colors: string[]) {
    const next = colors.slice(0, 4);
    setPalette(next);
    setGuide((prev) => ({ ...prev, primaryColor: next[0], secondaryColor: next[1] }));
    debouncedSave({
      primaryColor: next[0],
      secondaryColor: next[1],
      colorPalette: JSON.stringify(next),
    });
  }

  function selectVoice(id: string) {
    setVoiceType(id);
    debouncedSave({ voiceType: id });
  }

  function selectMusic(id: string) {
    setMusicTool(id);
    debouncedSave({ musicTool: id });
  }

  function updateCustomStyle(val: string) {
    setCustomStyle(val);
    debouncedSave({ customStyle: val });
  }

  // ── Mood board ────────────────────────────────────────────────────────────

  async function addMoodItem(type: "color" | "image" | "note") {
    const defaults = {
      color: { title: "Color swatch", color: "#7c6bf0", note: null, imageUrl: null },
      image: { title: "Reference image", imageUrl: "", note: null, color: null },
      note: { title: "Style note", note: "e.g. Dark, moody atmosphere with golden highlights", color: null, imageUrl: null },
    };
    const res = await fetch(`/api/projects/${project.id}/moodboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(defaults[type]),
    });
    const item: MoodItem = await res.json();
    setMoodBoard((prev) => [...prev, item]);
  }

  async function removeMoodItem(itemId: string) {
    await fetch(`/api/projects/${project.id}/moodboard`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId }),
    });
    setMoodBoard((prev) => prev.filter((i) => i.id !== itemId));
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleMoodDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = moodBoard.findIndex((i) => i.id === active.id);
    const newIdx = moodBoard.findIndex((i) => i.id === over.id);
    setMoodBoard((prev) => arrayMove(prev, oldIdx, newIdx));
  }

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
      {/* Save status */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Style Guide</h1>
        <div className="flex items-center gap-2 text-xs">
          {saving && <span className="text-gray-500">Saving…</span>}
          {saved && (
            <span className="text-green-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
      </div>

      {/* ── Art Style ─────────────────────────────────────────────────────── */}
      <section>
        <SectionHeader
          title="Art Style"
          desc="Sets the visual language for all AI-generated images in this project"
        />
        <div className="grid grid-cols-5 gap-3 mt-4">
          {ART_STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => selectStyle(style)}
              className={cn(
                "group relative rounded-xl border p-3 text-left transition-all",
                artStyleId === style.id
                  ? "border-[#7c6bf0] bg-[#7c6bf0]/10 ring-1 ring-[#7c6bf0]/40"
                  : "border-gray-800 bg-[#12121e] hover:border-gray-700"
              )}
            >
              {/* Mini style preview */}
              <div
                className="w-full h-14 rounded-lg mb-2 flex items-center justify-center text-2xl"
                style={{
                  background: `linear-gradient(135deg, ${style.preview.replace("from ", "").replace(" to ", ", ")})`,
                  border: `1px solid ${style.accent}30`,
                }}
              >
                {style.emoji}
              </div>
              <p className="text-xs font-medium text-white">{style.name}</p>
              {artStyleId === style.id && (
                <div
                  className="absolute top-2 right-2 w-2 h-2 rounded-full"
                  style={{ backgroundColor: style.accent }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Selected style prompt */}
        <div className="mt-4 rounded-xl border border-gray-800 bg-[#12121e] p-4">
          <p className="text-xs text-gray-500 mb-1.5 font-medium">Style prompt used in image generation:</p>
          <p className="text-xs font-mono text-gray-300 leading-relaxed">{selectedStyle.prompt}</p>
        </div>

        {/* Custom override */}
        <div className="mt-3">
          <label className="text-xs text-gray-400 mb-1.5 block">
            Custom style prompt override{" "}
            <span className="text-gray-600">(leave blank to use the preset above)</span>
          </label>
          <Textarea
            value={customStyle}
            onChange={(e) => updateCustomStyle(e.target.value)}
            placeholder="e.g. dark fantasy illustration with bioluminescent details, painterly textures, Artstation quality..."
            className="bg-[#12121e] border-gray-700 text-white resize-none text-sm"
            rows={2}
          />
        </div>
      </section>

      {/* ── Color Palette ──────────────────────────────────────────────────── */}
      <section>
        <SectionHeader
          title="Color Palette"
          desc="Primary and secondary colors used in overlays, highlights, and UI"
        />

        {/* Presets */}
        <div className="flex flex-wrap gap-2 mt-4 mb-5">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPalettePreset(preset.colors)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-800 bg-[#12121e] hover:border-gray-700 transition-colors group"
            >
              <div className="flex gap-0.5">
                {preset.colors.map((c, i) => (
                  <div key={i} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                ))}
              </div>
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors">
                {preset.name}
              </span>
            </button>
          ))}
        </div>

        {/* Color swatches */}
        <div className="grid grid-cols-4 gap-4">
          {palette.map((color, index) => (
            <div key={index}>
              <label className="text-[10px] text-gray-500 mb-1.5 block">
                {index === 0 ? "Primary" : index === 1 ? "Secondary" : `Accent ${index - 1}`}
              </label>
              <div className="relative group">
                <div
                  className="w-full h-16 rounded-xl border border-gray-700 cursor-pointer relative overflow-hidden shadow-inner"
                  style={{ backgroundColor: color }}
                >
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => updatePaletteColor(index, e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-[10px] font-mono text-gray-400">{color}</p>
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Font & Notes ──────────────────────────────────────────────────── */}
      <section>
        <SectionHeader title="Typography & Notes" desc="Font choice and additional style guidelines" />
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Font</label>
            <div className="grid grid-cols-2 gap-2">
              {FONTS.map((f) => (
                <button
                  key={f}
                  onClick={() => updateGuide("font", f)}
                  className={cn(
                    "px-3 py-2 rounded-lg border text-sm text-left transition-all",
                    guide.font === f
                      ? "border-[#7c6bf0] bg-[#7c6bf0]/10 text-white"
                      : "border-gray-800 bg-[#12121e] text-gray-400 hover:border-gray-700 hover:text-white"
                  )}
                  style={{ fontFamily: f }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Style notes</label>
            <Textarea
              value={guide.notes ?? ""}
              onChange={(e) => updateGuide("notes", e.target.value)}
              placeholder="Additional style guidelines, references, or rules for this project...&#10;&#10;e.g. Always use dramatic lighting. Characters should look stoic and powerful. Color grade: cool desaturated tones with warm highlights."
              className="bg-[#12121e] border-gray-700 text-white resize-none text-sm h-[162px]"
              rows={6}
            />
          </div>
        </div>
      </section>

      {/* ── Voice ─────────────────────────────────────────────────────────── */}
      <section>
        <SectionHeader title="Voice Type" desc="Default voice character for AI voiceover generation" />
        <div className="grid grid-cols-3 gap-3 mt-4">
          {VOICE_TYPES.map((v) => (
            <button
              key={v.id}
              onClick={() => selectVoice(v.id)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                voiceType === v.id
                  ? "border-[#7c6bf0] bg-[#7c6bf0]/10"
                  : "border-gray-800 bg-[#12121e] hover:border-gray-700"
              )}
            >
              <span className="text-2xl">{v.emoji}</span>
              <div>
                <p className={cn("text-sm font-medium", voiceType === v.id ? "text-white" : "text-gray-300")}>
                  {v.label}
                </p>
                <p className="text-[10px] text-gray-500">{v.desc}</p>
              </div>
              {voiceType === v.id && (
                <div className="ml-auto w-2 h-2 rounded-full bg-[#7c6bf0] shrink-0" />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* ── Music ─────────────────────────────────────────────────────────── */}
      <section>
        <SectionHeader title="Music Tool" desc="Background music generation tool for this project" />
        <div className="grid grid-cols-3 gap-3 mt-4">
          {MUSIC_MOODS.map((m) => (
            <button
              key={m.id}
              onClick={() => selectMusic(m.id)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                musicTool === m.id
                  ? "border-[#00dba8] bg-[#00dba8]/5"
                  : "border-gray-800 bg-[#12121e] hover:border-gray-700"
              )}
            >
              <span className="text-2xl">{m.emoji}</span>
              <div>
                <p className={cn("text-sm font-medium", musicTool === m.id ? "text-white" : "text-gray-300")}>
                  {m.label}
                </p>
                <p className="text-[10px] text-gray-500">{m.desc}</p>
              </div>
              {musicTool === m.id && (
                <div className="ml-auto w-2 h-2 rounded-full bg-[#00dba8] shrink-0" />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* ── Style Guide Preview Card ──────────────────────────────────────── */}
      <section>
        <SectionHeader title="Style Guide Preview" desc="How your style guide will appear in generated prompts" />
        <StyleGuideCard
          artStyle={selectedStyle}
          customStyle={customStyle}
          palette={palette}
          font={guide.font}
          voiceType={VOICE_TYPES.find((v) => v.id === voiceType)}
          musicTool={MUSIC_MOODS.find((m) => m.id === musicTool)}
          notes={guide.notes}
        />
      </section>

      {/* ── Mood Board ────────────────────────────────────────────────────── */}
      <section className="pb-12">
        <div className="flex items-start justify-between">
          <SectionHeader
            title="Mood Board"
            desc="Reference colors, images, and notes for visual direction"
          />
          <div className="flex items-center gap-2 mt-0.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => addMoodItem("color")}
              className="h-7 text-xs border-gray-700 text-gray-300 gap-1"
            >
              <Palette className="w-3 h-3" />
              Color
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => addMoodItem("note")}
              className="h-7 text-xs border-gray-700 text-gray-300 gap-1"
            >
              + Note
            </Button>
            <Button
              size="sm"
              onClick={() => addMoodItem("image")}
              className="h-7 text-xs bg-[#7c6bf0] hover:bg-[#6a5be0] gap-1"
            >
              <PlusCircle className="w-3 h-3" />
              Image
            </Button>
          </div>
        </div>

        {moodBoard.length === 0 ? (
          <div className="mt-4 border-2 border-dashed border-gray-800 rounded-xl py-12 text-center">
            <p className="text-sm text-gray-600">Add colors, reference images, and notes to build your visual direction</p>
            <div className="flex justify-center gap-2 mt-4">
              <Button size="sm" variant="outline" onClick={() => addMoodItem("color")} className="h-7 text-xs border-gray-700 text-gray-400">
                + Color swatch
              </Button>
              <Button size="sm" variant="outline" onClick={() => addMoodItem("image")} className="h-7 text-xs border-gray-700 text-gray-400">
                + Reference image
              </Button>
              <Button size="sm" variant="outline" onClick={() => addMoodItem("note")} className="h-7 text-xs border-gray-700 text-gray-400">
                + Style note
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleMoodDragEnd}
            >
              <SortableContext items={moodBoard.map((i) => i.id)} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-4 gap-3">
                  {moodBoard.map((item) => (
                    <SortableMoodCard
                      key={item.id}
                      item={item}
                      onRemove={() => removeMoodItem(item.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}
      </section>
    </div>
  );
}

// ─── Style Guide Preview Card ─────────────────────────────────────────────────

function StyleGuideCard({
  artStyle,
  customStyle,
  palette,
  font,
  voiceType,
  musicTool,
  notes,
}: {
  artStyle: (typeof ART_STYLES)[number];
  customStyle: string;
  palette: string[];
  font: string;
  voiceType?: (typeof VOICE_TYPES)[number];
  musicTool?: (typeof MUSIC_MOODS)[number];
  notes: string | null;
}) {
  const effectiveStyle = customStyle.trim() || artStyle.prompt;

  return (
    <div className="mt-4 rounded-xl border border-gray-700 bg-[#12121e] overflow-hidden">
      {/* Header with accent color */}
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{
          background: `linear-gradient(135deg, ${palette[0]}18, ${palette[1]}10)`,
          borderBottom: `1px solid ${palette[0]}30`,
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{artStyle.emoji}</span>
          <div>
            <p className="font-bold text-white" style={{ fontFamily: font }}>
              {artStyle.name} Style
            </p>
            <p className="text-xs text-gray-400">{font} · {voiceType?.label ?? "—"} voice · {musicTool?.label ?? "—"}</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {palette.map((c, i) => (
            <div
              key={i}
              className="w-5 h-5 rounded-full border border-white/10"
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
        </div>
      </div>

      {/* Style prompt */}
      <div className="px-5 py-3 border-b border-gray-800">
        <p className="text-[10px] text-gray-500 mb-1 uppercase tracking-wider font-medium">Style Prompt</p>
        <p className="text-xs font-mono text-gray-300 leading-relaxed">
          {effectiveStyle}
          {customStyle.trim() && (
            <Badge className="ml-2 text-[9px] bg-amber-900/30 text-amber-400 border-amber-800/30">
              custom
            </Badge>
          )}
        </p>
      </div>

      {/* Notes */}
      {notes && (
        <div className="px-5 py-3">
          <p className="text-[10px] text-gray-500 mb-1 uppercase tracking-wider font-medium">Notes</p>
          <p className="text-xs text-gray-400 leading-relaxed">{notes}</p>
        </div>
      )}
    </div>
  );
}

// ─── Sortable Mood Card ───────────────────────────────────────────────────────

function SortableMoodCard({ item, onRemove }: { item: MoodItem; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative rounded-xl border border-gray-800 bg-[#12121e] overflow-hidden"
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 z-10 p-1 rounded opacity-0 group-hover:opacity-100 text-gray-500 hover:text-white bg-black/50 cursor-grab active:cursor-grabbing transition-opacity"
      >
        <GripVertical className="w-3 h-3" />
      </button>

      {/* Remove */}
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 z-10 p-1 rounded opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 bg-black/50 transition-opacity"
      >
        <Trash2 className="w-3 h-3" />
      </button>

      {/* Color swatch */}
      {item.color && !item.imageUrl && (
        <div
          className="w-full h-24 relative overflow-hidden"
          style={{ backgroundColor: item.color }}
        >
          <input
            type="color"
            defaultValue={item.color}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
          <div className="absolute bottom-2 right-2 bg-black/50 px-1.5 py-0.5 rounded text-[9px] font-mono text-white">
            {item.color}
          </div>
        </div>
      )}

      {/* Image */}
      {item.imageUrl && (
        <div className="w-full h-24 bg-gray-900 overflow-hidden">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-700 text-xs">
              No image
            </div>
          )}
        </div>
      )}

      {/* Note only (no color/image) */}
      {!item.color && !item.imageUrl && (
        <div className="w-full h-24 bg-[#1a1a2e] flex items-center justify-center p-3">
          <p className="text-xs text-gray-400 text-center leading-relaxed line-clamp-4">
            {item.note || item.title}
          </p>
        </div>
      )}

      {/* Label */}
      <div className="px-2.5 py-2">
        <p className="text-xs font-medium text-white truncate">{item.title}</p>
        {item.note && item.color && (
          <p className="text-[10px] text-gray-500 truncate">{item.note}</p>
        )}
      </div>
    </div>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ title, desc }: { title: string; desc: string }) {
  return (
    <div>
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
    </div>
  );
}
