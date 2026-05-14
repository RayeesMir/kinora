"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Wand2,
  Loader2,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Constants ────────────────────────────────────────────────────────────────

const FORMATS = [
  { value: "REEL_9_16",    label: "Reel / Short", emoji: "📱", desc: "9:16 · 30-60s", scenes: 6 },
  { value: "YOUTUBE_16_9", label: "YouTube",       emoji: "▶️", desc: "16:9 · 3-8min", scenes: 10 },
  { value: "SQUARE_1_1",   label: "Square",        emoji: "⬛", desc: "1:1 · 30-45s",  scenes: 5 },
  { value: "STORY_9_16",   label: "Story",         emoji: "🌟", desc: "9:16 · 15-30s", scenes: 4 },
];

const NICHES = [
  { id: "stoic",        name: "Stoic",       emoji: "🏛️",  topics: ["The philosophy of Marcus Aurelius", "Stoic lessons for modern life", "Why the Stoics were right about suffering"] },
  { id: "psychology",   name: "Psychology",  emoji: "🧠",  topics: ["The dark triad personality types", "Why we self-sabotage", "The psychology of manipulation"] },
  { id: "history",      name: "History",     emoji: "📜",  topics: ["The fall of Rome explained", "Tesla vs Edison: the real story", "The forgotten empire of Carthage"] },
  { id: "finance",      name: "Finance",     emoji: "💰",  topics: ["Why the rich don't work for money", "How compound interest destroys debt", "The 4 money mistakes killing your future"] },
  { id: "ai_tech",      name: "AI & Tech",   emoji: "🤖",  topics: ["How ChatGPT actually works", "The AI tools changing creative work", "Why AGI is closer than you think"] },
  { id: "selfhelp",     name: "Self Help",   emoji: "⚡",  topics: ["The 5 habits of mentally strong people", "Why discipline beats motivation", "How to rewire your brain in 30 days"] },
  { id: "books",        name: "Books",       emoji: "📚",  topics: ["Atomic Habits in 60 seconds", "The 48 Laws of Power condensed", "Man's Search for Meaning — key lessons"] },
  { id: "motivation",   name: "Motivation",  emoji: "🔥",  topics: ["What champions do differently", "The mindset shift that changes everything", "Why most people never reach their potential"] },
  { id: "crime",        name: "True Crime",  emoji: "🔍",  topics: ["The Zodiac Killer case unsolved", "How con artist Frank Abagnale fooled everyone", "The most audacious heists in history"] },
  { id: "relationships",name: "Relationships",emoji:"❤️", topics: ["The attachment styles that ruin love", "Red flags most people ignore", "Why emotionally unavailable people attract us"] },
  { id: "explainer",    name: "Explainer",   emoji: "💡",  topics: ["How black holes actually form", "Why we dream — the science", "What quantum entanglement really means"] },
  { id: "kids",         name: "Kids",        emoji: "🎈",  topics: ["How caterpillars become butterflies", "Why the sky is blue", "The amazing world of deep sea creatures"] },
];

const SCENE_COUNTS = [3, 4, 5, 6, 7, 8, 10, 12, 15];

// ─── Types ────────────────────────────────────────────────────────────────────

interface GeneratedScene {
  narration: string;
  overlay: string;
  emoji: string;
  imageDesc: string;
  bgColor: string;
}

interface StoryEditorProps {
  project: {
    id: string;
    format: string;
    artStyle: string;
    niche: string;
    characters: { id: string; name: string; role: string }[];
    hasScenes: boolean;
  };
}

// ─── Overlay text renderer (for preview) ─────────────────────────────────────

function renderOverlay(text: string) {
  return text.split("\n").filter(Boolean).map((line, i) => (
    <div key={i}>
      {line.split(/(\*[^*]+\*)/).map((part, j) =>
        part.startsWith("*") && part.endsWith("*") ? (
          <span key={j} className="text-yellow-300 font-black">{part.slice(1, -1)}</span>
        ) : (
          <span key={j}>{part}</span>
        )
      )}
    </div>
  ));
}

// ─── Scene preview card ───────────────────────────────────────────────────────

function SceneCard({ scene, index }: { scene: GeneratedScene; index: number }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-[#12121e] overflow-hidden">
      {/* Mini phone */}
      <div
        className="relative h-28 flex flex-col items-center justify-end pb-3 px-3"
        style={{ backgroundColor: scene.bgColor }}
      >
        <div className="absolute top-2 right-2 text-base">{scene.emoji}</div>
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85) 40%, transparent)" }}
        />
        <div className="relative text-center text-[10px] font-bold text-white leading-tight">
          {renderOverlay(scene.overlay)}
        </div>
      </div>
      {/* Details */}
      <div className="p-3 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-[#7c6bf0] uppercase tracking-wider">
            Scene {index + 1}
          </span>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed line-clamp-2">{scene.narration}</p>
        <p className="text-[10px] text-gray-600 leading-relaxed line-clamp-2 italic">
          {scene.imageDesc}
        </p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function StoryEditor({ project }: StoryEditorProps) {
  const router = useRouter();

  // Form state
  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState(project.format);
  const [niche, setNiche] = useState(project.niche);
  const [numScenes, setNumScenes] = useState(
    FORMATS.find((f) => f.value === project.format)?.scenes ?? 6
  );

  // Generation state
  const [status, setStatus] = useState<"idle" | "generating" | "done" | "error">("idle");
  const [streamText, setStreamText] = useState("");
  const [scenes, setScenes] = useState<GeneratedScene[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const selectedFormat = FORMATS.find((f) => f.value === format) ?? FORMATS[0];
  const selectedNicheTopics = NICHES.find((n) => n.id === niche)?.topics ?? [];

  // ── Generation ────────────────────────────────────────────────────────────

  async function generate() {
    if (!topic.trim()) return;

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setStatus("generating");
    setStreamText("");
    setScenes([]);
    setErrorMsg("");
    setImported(false);

    try {
      const res = await fetch(`/api/projects/${project.id}/generate/script`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), numScenes, stream: true }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Generation failed");
      }

      // Read stream
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setStreamText(accumulated);
      }

      // Check for error marker
      if (accumulated.includes("[ERROR:")) {
        const match = accumulated.match(/\[ERROR: (.+?)\]/);
        throw new Error(match?.[1] ?? "Generation failed");
      }

      // Parse JSON
      const parsed = parseScenes(accumulated);
      if (parsed.length === 0) throw new Error("No valid scenes found in response. Try again.");

      setScenes(parsed);
      setStatus("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setErrorMsg((err as Error).message);
      setStatus("error");
    }
  }

  function parseScenes(text: string): GeneratedScene[] {
    // Extract JSON array from the text — it might have leading/trailing text
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    try {
      const arr = JSON.parse(jsonMatch[0]);
      if (!Array.isArray(arr)) return [];
      return arr.filter(
        (s: unknown) =>
          s !== null &&
          typeof s === "object" &&
          "narration" in (s as object) &&
          "overlay" in (s as object)
      ) as GeneratedScene[];
    } catch {
      return [];
    }
  }

  // ── Import to project ──────────────────────────────────────────────────────

  async function importScenes() {
    if (scenes.length === 0) return;
    setImporting(true);
    try {
      // Create scenes sequentially to preserve order
      for (let i = 0; i < scenes.length; i++) {
        await fetch(`/api/projects/${project.id}/scenes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...scenes[i], order: i }),
        });
      }
      setImported(true);
      // Navigate to scenes tab after short delay
      setTimeout(() => router.push(`/project/${project.id}/scenes`), 1200);
    } finally {
      setImporting(false);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-105px)] overflow-hidden">
      {/* ── Left: Input panel ──────────────────────────────────────────────── */}
      <div className="w-96 border-r border-gray-800 flex flex-col bg-[#0d0d1a] overflow-y-auto">
        <div className="p-5 space-y-5 flex-1">

          {/* Topic */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
              Topic / Idea
            </label>
            <Textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe your video idea...&#10;&#10;e.g. The Stoic philosophy of Marcus Aurelius — how an emperor mastered his mind and why it matters today"
              className="bg-[#12121e] border-gray-700 text-white resize-none text-sm min-h-[110px]"
              rows={5}
            />
            {/* Topic suggestions */}
            {selectedNicheTopics.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="text-[10px] text-gray-600">Suggested topics:</p>
                {selectedNicheTopics.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className="block w-full text-left text-[11px] text-gray-500 hover:text-[#a89cf5] hover:bg-[#7c6bf0]/5 px-2 py-1 rounded transition-colors truncate"
                  >
                    → {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Format */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
              Format
            </label>
            <div className="grid grid-cols-2 gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => {
                    setFormat(f.value);
                    setNumScenes(f.scenes);
                  }}
                  className={cn(
                    "flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all",
                    format === f.value
                      ? "border-[#7c6bf0] bg-[#7c6bf0]/10"
                      : "border-gray-800 hover:border-gray-700"
                  )}
                >
                  <span className="text-lg">{f.emoji}</span>
                  <div>
                    <p className={cn("text-xs font-medium", format === f.value ? "text-white" : "text-gray-400")}>
                      {f.label}
                    </p>
                    <p className="text-[10px] text-gray-600">{f.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Niche */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
              Niche
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {NICHES.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setNiche(niche === n.id ? "" : n.id)}
                  className={cn(
                    "p-2 rounded-lg border text-center transition-all",
                    niche === n.id
                      ? "border-[#7c6bf0] bg-[#7c6bf0]/15 text-[#a89cf5]"
                      : "border-gray-800 hover:border-gray-700 text-gray-500"
                  )}
                >
                  <div className="text-base">{n.emoji}</div>
                  <div className="text-[9px] mt-0.5 leading-tight">{n.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Scene count */}
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
              Number of Scenes
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SCENE_COUNTS.map((n) => (
                <button
                  key={n}
                  onClick={() => setNumScenes(n)}
                  className={cn(
                    "w-9 h-8 rounded-lg border text-xs font-medium transition-all",
                    numScenes === n
                      ? "border-[#7c6bf0] bg-[#7c6bf0]/20 text-white"
                      : "border-gray-800 text-gray-500 hover:border-gray-700 hover:text-gray-300"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Characters badge */}
          {project.characters.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                Characters in script
              </label>
              <div className="flex flex-wrap gap-1.5">
                {project.characters.map((c) => (
                  <Badge
                    key={c.id}
                    variant="outline"
                    className="text-[10px] border-gray-700 text-gray-400"
                  >
                    {c.name} · {c.role}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Generate button */}
        <div className="border-t border-gray-800 p-4">
          {status === "generating" ? (
            <Button
              onClick={() => { abortRef.current?.abort(); setStatus("idle"); }}
              className="w-full bg-red-900/50 hover:bg-red-900/70 border border-red-800 text-red-300 gap-2"
              variant="outline"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating… (click to stop)
            </Button>
          ) : (
            <Button
              onClick={generate}
              disabled={!topic.trim()}
              className="w-full bg-[#7c6bf0] hover:bg-[#6a5be0] gap-2 h-10"
            >
              <Wand2 className="w-4 h-4" />
              {status === "done" ? "Regenerate Script" : "Generate Script"}
            </Button>
          )}
          <p className="text-[10px] text-gray-600 text-center mt-2">
            Uses Claude {selectedFormat.label} · {numScenes} scenes
          </p>
        </div>
      </div>

      {/* ── Right: Output panel ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto bg-[#0a0a12]">
        {/* Idle state */}
        {status === "idle" && !imported && (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <Sparkles className="w-12 h-12 text-[#7c6bf0]/40 mb-4" />
            <h2 className="text-lg font-semibold text-white mb-2">AI Script Generator</h2>
            <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
              Describe your video idea on the left, choose your format and niche, then hit{" "}
              <span className="text-[#a89cf5]">Generate Script</span>.
            </p>
            {project.hasScenes && (
              <p className="text-xs text-gray-600 mt-4">
                This project already has scenes.{" "}
                <button
                  onClick={() => router.push(`/project/${project.id}/scenes`)}
                  className="text-[#7c6bf0] hover:underline"
                >
                  Go to Scenes →
                </button>
              </p>
            )}
          </div>
        )}

        {/* Streaming */}
        {status === "generating" && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm text-[#a89cf5]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Claude is writing your script…</span>
            </div>
            <pre className="text-xs font-mono text-gray-400 bg-[#12121e] border border-gray-800 rounded-xl p-4 whitespace-pre-wrap leading-relaxed max-h-[calc(100vh-200px)] overflow-y-auto">
              {streamText || <span className="text-gray-700">Waiting for response…</span>}
            </pre>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="flex flex-col items-center justify-center h-full px-8 text-center">
            <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
            <p className="text-sm font-medium text-white mb-1">Generation failed</p>
            <p className="text-xs text-gray-500 max-w-sm">{errorMsg}</p>
            {errorMsg.includes("ANTHROPIC_API_KEY") && (
              <div className="mt-4 bg-amber-900/20 border border-amber-800/30 rounded-lg p-3 text-xs text-amber-400 text-left max-w-sm">
                <p className="font-medium mb-1">Setup required:</p>
                <p>Add your API key to <code className="font-mono bg-black/30 px-1 rounded">.env.local</code>:</p>
                <code className="block mt-1 font-mono bg-black/30 px-2 py-1 rounded">
                  ANTHROPIC_API_KEY=sk-ant-...
                </code>
              </div>
            )}
            <Button
              onClick={generate}
              className="mt-4 bg-[#7c6bf0] hover:bg-[#6a5be0] gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </Button>
          </div>
        )}

        {/* Done — show parsed scenes */}
        {status === "done" && scenes.length > 0 && (
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {scenes.length} scenes generated
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Review below, then import to your project
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={generate}
                  className="h-7 text-xs border-gray-700 text-gray-400 gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Regenerate
                </Button>
                <Button
                  size="sm"
                  onClick={importScenes}
                  disabled={importing || imported}
                  className={cn(
                    "h-7 text-xs gap-1.5",
                    imported
                      ? "bg-green-700 hover:bg-green-700"
                      : "bg-[#7c6bf0] hover:bg-[#6a5be0]"
                  )}
                >
                  {imported ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Imported!
                    </>
                  ) : importing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Importing…
                    </>
                  ) : (
                    <>
                      Import to Scenes
                      <ChevronRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Scene cards grid */}
            <div className="grid grid-cols-3 gap-4">
              {scenes.map((scene, i) => (
                <SceneCard key={i} scene={scene} index={i} />
              ))}
            </div>

            {/* Raw JSON toggle */}
            <details className="group">
              <summary className="cursor-pointer text-[11px] text-gray-600 hover:text-gray-400 select-none">
                View raw JSON ▸
              </summary>
              <pre className="mt-2 text-[10px] font-mono text-gray-500 bg-[#12121e] border border-gray-800 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(scenes, null, 2)}
              </pre>
            </details>
          </div>
        )}

        {/* Imported success */}
        {imported && (
          <div className="fixed bottom-6 right-6 bg-green-900/90 border border-green-700 text-green-300 rounded-xl px-4 py-3 flex items-center gap-2 text-sm shadow-xl backdrop-blur">
            <CheckCircle2 className="w-4 h-4" />
            Scenes imported — redirecting to editor…
          </div>
        )}
      </div>
    </div>
  );
}
