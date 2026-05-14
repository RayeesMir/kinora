"use client";

import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  PlusCircle,
  Trash2,
  Copy,
  Wand2,
  User,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Art style prompts (from PROJECT-SPEC.md Section 9) ───────────────────────
const STYLE_PROMPTS: Record<string, string> = {
  comic:
    "semi-realistic comic book illustration, clean ink outlines, warm muted color palette, detailed expressive faces, graphic novel aesthetic",
  anime:
    "anime illustration style, vibrant colors, expressive eyes, detailed hair, Japanese animation aesthetic, soft shading",
  realistic:
    "hyper-realistic digital art, photorealistic, cinematic lighting, detailed textures, 8k quality, dramatic composition",
  watercolor:
    "beautiful watercolor painting style, soft color bleeds, textured paper feel, artistic and dreamy, delicate brush strokes",
  "3d_render":
    "3D rendered illustration, Pixar style, polished smooth surfaces, vibrant lighting, subsurface scattering, cinematic",
  flat: "flat vector illustration style, bold solid colors, clean geometric shapes, minimal design, modern infographic aesthetic",
  noir: "dark noir illustration, high contrast, dramatic shadows, moody atmosphere, desaturated with single color accent, cinematic",
  vintage:
    "vintage retro illustration style, muted faded color palette, halftone dots, aged paper texture, 1950s advertisement aesthetic",
  oil_painting:
    "classical oil painting style, rich colors, visible brushstrokes, chiaroscuro lighting, museum quality, fine art",
  line_art:
    "elegant line art illustration, minimal black ink on white, fine detailed linework, sophisticated and clean, editorial style",
};

const ROLES = [
  { value: "protagonist", label: "Protagonist", emoji: "⭐" },
  { value: "antagonist", label: "Antagonist", emoji: "😈" },
  { value: "mentor", label: "Mentor", emoji: "🧙" },
  { value: "sidekick", label: "Sidekick", emoji: "🤝" },
  { value: "narrator", label: "Narrator", emoji: "📢" },
  { value: "supporting", label: "Supporting", emoji: "👥" },
];

const ROLE_COLORS: Record<string, string> = {
  protagonist: "bg-[#7c6bf0]/20 text-[#a89cf5] border-[#7c6bf0]/40",
  antagonist: "bg-red-900/20 text-red-400 border-red-800/40",
  mentor: "bg-amber-900/20 text-amber-400 border-amber-800/40",
  sidekick: "bg-blue-900/20 text-blue-400 border-blue-800/40",
  narrator: "bg-green-900/20 text-green-400 border-green-800/40",
  supporting: "bg-gray-800/40 text-gray-400 border-gray-700/40",
};

interface Character {
  id: string;
  name: string;
  appearance: string;
  role: string;
  refImageUrl: string | null;
  promptBase: string | null;
  order: number;
}

interface CharactersEditorProps {
  project: {
    id: string;
    artStyle: string;
    styleGuide: { artStyle: string } | null;
  };
  initialCharacters: Character[];
}

// Debounce hook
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

// Build the character reference sheet prompt
function buildRefPrompt(character: Character, artStyle: string, styleGuide: { artStyle: string } | null): string {
  const stylePrompt =
    styleGuide?.artStyle ?? STYLE_PROMPTS[artStyle] ?? STYLE_PROMPTS.comic;
  return `${stylePrompt}, character reference sheet of ${character.appearance}, multiple angles (front, 3/4, side), consistent appearance, neutral and emotional expressions, full body and close-up, white background --ar 1:1`;
}

export function CharactersEditor({ project, initialCharacters }: CharactersEditorProps) {
  const [characters, setCharacters] = useState<Character[]>(initialCharacters);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialCharacters[0]?.id ?? null
  );
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [newChar, setNewChar] = useState({ name: "", appearance: "", role: "protagonist" });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedChar = characters.find((c) => c.id === selectedId) ?? null;

  // ── API helpers ─────────────────────────────────────────────────────────────

  const saveCharacter = useCallback(
    async (charId: string, field: string, value: string) => {
      setSaving(true);
      try {
        await fetch(`/api/projects/${project.id}/characters/${charId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: value }),
        });
      } finally {
        setSaving(false);
      }
    },
    [project.id]
  );

  const debouncedSave = useDebounce(saveCharacter, 600);

  function updateLocal(charId: string, field: keyof Character, value: string) {
    setCharacters((prev) =>
      prev.map((c) => (c.id === charId ? { ...c, [field]: value } : c))
    );
    debouncedSave(charId, field, value);
  }

  async function createCharacter() {
    if (!newChar.name.trim()) return;
    setAdding(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/characters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newChar),
      });
      const char: Character = await res.json();
      setCharacters((prev) => [...prev, char]);
      setSelectedId(char.id);
      setNewDialogOpen(false);
      setNewChar({ name: "", appearance: "", role: "protagonist" });
    } finally {
      setAdding(false);
    }
  }

  async function deleteCharacter(charId: string) {
    await fetch(`/api/projects/${project.id}/characters/${charId}`, {
      method: "DELETE",
    });
    const remaining = characters.filter((c) => c.id !== charId);
    setCharacters(remaining);
    if (selectedId === charId) setSelectedId(remaining[0]?.id ?? null);
  }

  function generateAndSavePrompt(char: Character) {
    const prompt = buildRefPrompt(char, project.artStyle, project.styleGuide);
    updateLocal(char.id, "promptBase", prompt);
  }

  function copyPrompt(prompt: string, charId: string) {
    navigator.clipboard.writeText(prompt);
    setCopiedId(charId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-105px)]">
      {/* ── Left: Character list ───────────────────────────────────────────── */}
      <div className="w-72 border-r border-gray-800 flex flex-col bg-[#0d0d1a]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white">Characters</span>
            <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded-full">
              {characters.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {saving && <span className="text-[10px] text-gray-500">Saving…</span>}
            <Dialog open={newDialogOpen} onOpenChange={setNewDialogOpen}>
              <DialogTrigger
                className="inline-flex items-center justify-center size-6 rounded-md bg-[#7c6bf0] hover:bg-[#6a5be0] transition-colors"
                aria-label="Add character"
              >
                <PlusCircle className="w-3.5 h-3.5 text-white" />
              </DialogTrigger>
              <DialogContent className="bg-[#12121e] border-gray-800 text-white max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-white">New Character</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Name</label>
                    <Input
                      placeholder="e.g. Marcus Aurelius"
                      value={newChar.name}
                      onChange={(e) => setNewChar((p) => ({ ...p, name: e.target.value }))}
                      className="bg-[#1a1a2e] border-gray-700"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Role</label>
                    <div className="grid grid-cols-3 gap-2">
                      {ROLES.map((r) => (
                        <button
                          key={r.value}
                          onClick={() => setNewChar((p) => ({ ...p, role: r.value }))}
                          className={cn(
                            "py-2 rounded-lg border text-xs text-center transition-colors",
                            newChar.role === r.value
                              ? "border-[#7c6bf0] bg-[#7c6bf0]/20 text-[#a89cf5]"
                              : "border-gray-700 hover:border-gray-600 text-gray-400"
                          )}
                        >
                          <div className="text-base">{r.emoji}</div>
                          <div className="mt-0.5">{r.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Appearance <span className="text-gray-600">(optional — edit later)</span>
                    </label>
                    <Textarea
                      placeholder="Brief description of how they look..."
                      value={newChar.appearance}
                      onChange={(e) => setNewChar((p) => ({ ...p, appearance: e.target.value }))}
                      className="bg-[#1a1a2e] border-gray-700 resize-none text-sm"
                      rows={2}
                    />
                  </div>
                  <Button
                    onClick={createCharacter}
                    disabled={!newChar.name.trim() || adding}
                    className="w-full bg-[#7c6bf0] hover:bg-[#6a5be0]"
                  >
                    {adding ? "Creating…" : "Add Character"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {characters.length === 0 ? (
            <div className="text-center py-10">
              <User className="w-10 h-10 text-gray-700 mx-auto mb-3" />
              <p className="text-xs text-gray-500 mb-1">No characters yet</p>
              <p className="text-[10px] text-gray-600 mb-3">
                Add characters to maintain visual consistency across scenes
              </p>
              <Button
                size="sm"
                onClick={() => setNewDialogOpen(true)}
                className="bg-[#7c6bf0] hover:bg-[#6a5be0] text-xs h-7"
              >
                Add First Character
              </Button>
            </div>
          ) : (
            characters.map((char) => {
              const roleInfo = ROLES.find((r) => r.value === char.role);
              return (
                <div
                  key={char.id}
                  onClick={() => setSelectedId(char.id)}
                  className={cn(
                    "group p-3 rounded-lg border cursor-pointer transition-all",
                    selectedId === char.id
                      ? "border-[#7c6bf0] bg-[#7c6bf0]/10"
                      : "border-gray-800 bg-[#12121e] hover:border-gray-700"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {/* Avatar placeholder */}
                      <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-base shrink-0 overflow-hidden">
                        {char.refImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={char.refImageUrl}
                            alt={char.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{roleInfo?.emoji ?? "👤"}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{char.name}</p>
                        <p className="text-[10px] text-gray-500 truncate">
                          {char.appearance || "No appearance set"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCharacter(char.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-600 hover:text-red-400 hover:bg-red-900/20 transition-all shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="mt-2">
                    <span
                      className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full border",
                        ROLE_COLORS[char.role] ?? ROLE_COLORS.supporting
                      )}
                    >
                      {roleInfo?.emoji} {char.role}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-gray-800 px-4 py-2">
          <p className="text-[10px] text-gray-600 text-center">
            Click to edit • Reference prompts auto-generated
          </p>
        </div>
      </div>

      {/* ── Right: Character editor ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto bg-[#0a0a12]">
        {selectedChar ? (
          <CharacterEditPanel
            character={selectedChar}
            artStyle={project.artStyle}
            styleGuide={project.styleGuide}
            onChange={(field, value) =>
              updateLocal(selectedChar.id, field as keyof Character, value)
            }
            onGeneratePrompt={() => generateAndSavePrompt(selectedChar)}
            onCopyPrompt={(p) => copyPrompt(p, selectedChar.id)}
            isCopied={copiedId === selectedChar.id}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600">
            <div className="text-center">
              <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Select a character to edit</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Character edit panel ─────────────────────────────────────────────────────

function CharacterEditPanel({
  character,
  artStyle,
  styleGuide,
  onChange,
  onGeneratePrompt,
  onCopyPrompt,
  isCopied,
}: {
  character: Character;
  artStyle: string;
  styleGuide: { artStyle: string } | null;
  onChange: (field: string, value: string) => void;
  onGeneratePrompt: () => void;
  onCopyPrompt: (prompt: string) => void;
  isCopied: boolean;
}) {
  const [showConsistency, setShowConsistency] = useState(false);
  const roleInfo = ROLES.find((r) => r.value === character.role);

  const previewPrompt = character.promptBase || buildRefPrompt(character, artStyle, styleGuide);

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-2xl overflow-hidden">
          {character.refImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={character.refImageUrl}
              alt={character.name}
              className="w-full h-full object-cover rounded-xl"
            />
          ) : (
            roleInfo?.emoji ?? "👤"
          )}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{character.name}</h2>
          <span
            className={cn(
              "text-xs px-2 py-0.5 rounded-full border",
              ROLE_COLORS[character.role] ?? ROLE_COLORS.supporting
            )}
          >
            {roleInfo?.emoji} {character.role}
          </span>
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-1.5 block">Name</label>
        <Input
          value={character.name}
          onChange={(e) => onChange("name", e.target.value)}
          className="bg-[#12121e] border-gray-700 text-white"
          placeholder="Character name"
        />
      </div>

      {/* Role */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-2 block">Role</label>
        <div className="grid grid-cols-6 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.value}
              onClick={() => onChange("role", r.value)}
              className={cn(
                "py-2.5 rounded-lg border text-xs text-center transition-all",
                character.role === r.value
                  ? "border-[#7c6bf0] bg-[#7c6bf0]/20 text-[#a89cf5]"
                  : "border-gray-800 hover:border-gray-700 text-gray-500 hover:text-gray-300"
              )}
            >
              <div className="text-lg">{r.emoji}</div>
              <div className="mt-1 text-[10px]">{r.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Appearance */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-1.5 block">
          Appearance Description
          <span className="text-gray-600 ml-1 font-normal">
            — used in every scene image prompt
          </span>
        </label>
        <Textarea
          value={character.appearance}
          onChange={(e) => onChange("appearance", e.target.value)}
          placeholder="Describe their physical appearance in detail: age, build, hair, clothing, distinctive features. The more specific, the more consistent your character will look across scenes.

Example: 35-year-old man, athletic build, short dark hair with grey temples, wearing a navy blue suit, strong jawline, thoughtful dark eyes, slight stubble"
          className="bg-[#12121e] border-gray-700 text-white resize-none text-sm min-h-[120px]"
          rows={5}
        />
        <p className="text-[10px] text-gray-600 mt-1">
          Tip: be specific about clothing, hair color, and unique features for consistency across scenes.
        </p>
      </div>

      {/* Reference sheet prompt */}
      <div className="rounded-xl border border-gray-800 bg-[#12121e] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div>
            <p className="text-sm font-medium text-white">Reference Sheet Prompt</p>
            <p className="text-[10px] text-gray-500 mt-0.5">
              Generate this first in Midjourney/Flux to create your character reference
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onGeneratePrompt}
              className="h-7 text-xs border-gray-700 text-gray-300 hover:text-white gap-1.5"
            >
              <Wand2 className="w-3 h-3" />
              Regenerate
            </Button>
            <Button
              size="sm"
              onClick={() => onCopyPrompt(previewPrompt)}
              className={cn(
                "h-7 text-xs gap-1.5 transition-colors",
                isCopied
                  ? "bg-green-700 hover:bg-green-700"
                  : "bg-[#7c6bf0] hover:bg-[#6a5be0]"
              )}
            >
              {isCopied ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>
        <div className="p-4">
          <p className="text-xs font-mono text-gray-300 leading-relaxed bg-[#0d0d1a] rounded-lg p-3 border border-gray-800">
            {previewPrompt || (
              <span className="text-gray-600 italic">
                Fill in appearance above and click Regenerate
              </span>
            )}
          </p>
        </div>
        {/* Custom prompt override */}
        <div className="px-4 pb-4">
          <label className="text-[10px] text-gray-600 mb-1.5 block">
            Or paste a custom prompt override:
          </label>
          <Textarea
            value={character.promptBase ?? ""}
            onChange={(e) => onChange("promptBase", e.target.value)}
            placeholder="Paste your own prompt here to override the auto-generated one…"
            className="bg-[#0d0d1a] border-gray-800 text-gray-400 resize-none text-xs min-h-[60px] font-mono"
            rows={2}
          />
        </div>
      </div>

      {/* Consistency checker (collapsible) */}
      <div className="rounded-xl border border-gray-800 bg-[#12121e] overflow-hidden">
        <button
          onClick={() => setShowConsistency(!showConsistency)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white">Character Consistency Tips</span>
            <Badge
              variant="outline"
              className="text-[10px] h-4 border-amber-800/40 text-amber-500"
            >
              Pro tip
            </Badge>
          </div>
          {showConsistency ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>
        {showConsistency && (
          <div className="px-4 pb-4 space-y-3 border-t border-gray-800 pt-3">
            <ConsistencyTip
              tool="Midjourney"
              tip="Use --cref [ref_image_url] --cw 100 to lock character appearance across all scene prompts."
            />
            <ConsistencyTip
              tool="Flux (Kontext)"
              tip="Upload your reference sheet and use iterative editing — describe changes scene by scene."
            />
            <ConsistencyTip
              tool="Nano Banana"
              tip="Use the character consistency feature — upload your ref sheet as context for each generation."
            />
            <ConsistencyTip
              tool="Stable Diffusion"
              tip="Train a LoRA on your reference sheet (5–15 images) for maximum consistency."
            />
          </div>
        )}
      </div>

      {/* Ref image URL */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-1.5 block">
          Reference Sheet URL{" "}
          <span className="text-gray-600 font-normal">
            (paste URL after generating in your image tool)
          </span>
        </label>
        <Input
          value={character.refImageUrl ?? ""}
          onChange={(e) => onChange("refImageUrl", e.target.value)}
          placeholder="https://..."
          className="bg-[#12121e] border-gray-700 text-white text-sm"
        />
        {character.refImageUrl && (
          <div className="mt-3 rounded-lg overflow-hidden border border-gray-800 w-32 h-32">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={character.refImageUrl}
              alt="Reference"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ConsistencyTip({ tool, tip }: { tool: string; tip: string }) {
  return (
    <div className="flex gap-2.5">
      <span className="text-[10px] font-bold text-[#a89cf5] bg-[#7c6bf0]/10 border border-[#7c6bf0]/20 px-1.5 py-0.5 rounded h-fit shrink-0 mt-0.5">
        {tool}
      </span>
      <p className="text-xs text-gray-400 leading-relaxed">{tip}</p>
    </div>
  );
}
