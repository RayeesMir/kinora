"use client";

import { useState, useCallback, useRef } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PhonePreview } from "@/components/editor/phone-preview";
import { PlusCircle, GripVertical, Trash2, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface Scene {
  id: string;
  order: number;
  narration: string;
  overlay: string;
  emoji: string;
  imageDesc: string;
  bgColor: string;
  imageUrl: string | null;
  audioUrl: string | null;
  status: string;
}

interface ScenesEditorProps {
  project: {
    id: string;
    name: string;
    artStyle: string;
    styleGuide: { primaryColor: string; secondaryColor: string } | null;
  };
  initialScenes: Scene[];
}

// Debounce helper
function useDebounce<T extends (...args: Parameters<T>) => void>(fn: T, delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback(
    (...args: Parameters<T>) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => fn(...args), delay);
    },
    [fn, delay]
  );
}

function SortableScene({
  scene,
  index,
  isSelected,
  onSelect,
  onDelete,
  onDuplicate,
}: {
  scene: Scene;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: scene.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "group flex items-start gap-2 p-3 rounded-lg border cursor-pointer transition-all",
        isSelected
          ? "border-[#7c6bf0] bg-[#7c6bf0]/10"
          : "border-gray-800 bg-[#12121e] hover:border-gray-700"
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="mt-0.5 text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Scene number + emoji */}
      <div className="shrink-0 w-7 h-7 rounded-md bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-400">
        {index + 1}
      </div>

      {/* Content preview */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-sm">{scene.emoji}</span>
          <span className="text-xs font-medium text-white truncate">
            {scene.overlay ? scene.overlay.replace(/\*/g, "") : `Scene ${index + 1}`}
          </span>
        </div>
        <p className="text-xs text-gray-500 truncate">
          {scene.narration || "No narration yet"}
        </p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <div
            className="w-3 h-3 rounded-full border border-gray-700"
            style={{ backgroundColor: scene.bgColor }}
          />
          <span
            className={cn(
              "text-[10px] px-1.5 py-0.5 rounded-full",
              scene.status === "APPROVED"
                ? "bg-green-900/50 text-green-400"
                : scene.status === "IMAGE_GENERATED"
                ? "bg-blue-900/50 text-blue-400"
                : "bg-gray-800 text-gray-500"
            )}
          >
            {scene.status.replace("_", " ")}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
          className="p-1 rounded text-gray-500 hover:text-white hover:bg-gray-700"
          title="Duplicate"
        >
          <Copy className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 rounded text-gray-500 hover:text-red-400 hover:bg-red-900/20"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export function ScenesEditor({ project, initialScenes }: ScenesEditorProps) {
  const [scenes, setScenes] = useState<Scene[]>(initialScenes);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialScenes[0]?.id ?? null
  );
  const [saving, setSaving] = useState(false);
  const [addingScene, setAddingScene] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const selectedScene = scenes.find((s) => s.id === selectedId) ?? null;

  // Save scene field to API (debounced)
  const saveScene = useCallback(
    async (sceneId: string, field: string, value: string) => {
      setSaving(true);
      try {
        await fetch(`/api/projects/${project.id}/scenes/${sceneId}`, {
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

  const debouncedSave = useDebounce(saveScene, 800);

  function updateSceneLocal(sceneId: string, field: keyof Scene, value: string) {
    setScenes((prev) =>
      prev.map((s) => (s.id === sceneId ? { ...s, [field]: value } : s))
    );
    debouncedSave(sceneId, field, value);
  }

  async function addScene() {
    setAddingScene(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/scenes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          narration: "",
          overlay: "",
          emoji: "🎬",
          imageDesc: "",
          bgColor: "#1a1520",
          order: scenes.length,
        }),
      });
      const scene = await res.json();
      setScenes((prev) => [...prev, scene]);
      setSelectedId(scene.id);
    } finally {
      setAddingScene(false);
    }
  }

  async function deleteScene(sceneId: string) {
    await fetch(`/api/projects/${project.id}/scenes/${sceneId}`, { method: "DELETE" });
    const remaining = scenes.filter((s) => s.id !== sceneId);
    setScenes(remaining);
    if (selectedId === sceneId) {
      setSelectedId(remaining[0]?.id ?? null);
    }
  }

  async function duplicateScene(scene: Scene) {
    const res = await fetch(`/api/projects/${project.id}/scenes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        narration: scene.narration,
        overlay: scene.overlay,
        emoji: scene.emoji,
        imageDesc: scene.imageDesc,
        bgColor: scene.bgColor,
        order: scene.order + 1,
      }),
    });
    const newScene = await res.json();
    // Insert after original
    setScenes((prev) => {
      const idx = prev.findIndex((s) => s.id === scene.id);
      const next = [...prev];
      next.splice(idx + 1, 0, newScene);
      return next.map((s, i) => ({ ...s, order: i }));
    });
    setSelectedId(newScene.id);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = scenes.findIndex((s) => s.id === active.id);
    const newIndex = scenes.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(scenes, oldIndex, newIndex).map((s, i) => ({
      ...s,
      order: i,
    }));
    setScenes(reordered);

    await fetch(`/api/projects/${project.id}/scenes/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sceneIds: reordered.map((s) => s.id) }),
    });
  }

  return (
    <div className="flex h-[calc(100vh-105px)]">
      {/* Left: Scene List */}
      <div className="w-72 border-r border-gray-800 flex flex-col bg-[#0d0d1a]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white">Scenes</span>
            <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded-full">
              {scenes.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {saving && <span className="text-[10px] text-gray-500">Saving…</span>}
            <Button
              size="sm"
              onClick={addScene}
              disabled={addingScene}
              className="bg-[#7c6bf0] hover:bg-[#6a5be0] h-6 w-6 p-0"
            >
              <PlusCircle className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {scenes.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">🎬</div>
              <p className="text-xs text-gray-500">No scenes yet</p>
              <Button
                size="sm"
                onClick={addScene}
                className="mt-3 bg-[#7c6bf0] hover:bg-[#6a5be0] text-xs h-7"
              >
                Add First Scene
              </Button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={scenes.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {scenes.map((scene, index) => (
                  <SortableScene
                    key={scene.id}
                    scene={scene}
                    index={index}
                    isSelected={selectedId === scene.id}
                    onSelect={() => setSelectedId(scene.id)}
                    onDelete={() => deleteScene(scene.id)}
                    onDuplicate={() => duplicateScene(scene)}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* Footer: bulk add hint */}
        <div className="border-t border-gray-800 px-4 py-2">
          <p className="text-[10px] text-gray-600 text-center">
            Drag to reorder • Click to edit
          </p>
        </div>
      </div>

      {/* Middle: Scene Editor */}
      <div className="flex-1 overflow-y-auto">
        {selectedScene ? (
          <SceneEditorPanel
            scene={selectedScene}
            onChange={(field, value) => updateSceneLocal(selectedScene.id, field as keyof Scene, value)}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-3">👈</div>
              <p className="text-sm">Select a scene to edit</p>
            </div>
          </div>
        )}
      </div>

      {/* Right: Phone Preview */}
      <div className="w-80 border-l border-gray-800 flex flex-col items-center justify-center bg-[#0d0d1a] p-6">
        <p className="text-xs text-gray-500 mb-4 font-medium uppercase tracking-wider">Preview</p>
        <PhonePreview scene={selectedScene} />
        {selectedScene && (
          <p className="text-[10px] text-gray-600 mt-3 text-center">
            Scene {scenes.findIndex((s) => s.id === selectedScene.id) + 1} of {scenes.length}
          </p>
        )}
      </div>
    </div>
  );
}

// ——————————————————————————————————————————
// Scene Editor Panel (middle column)
// ——————————————————————————————————————————

const EMOJI_PRESETS = ["🎬", "💡", "⚡", "🔥", "💎", "🌟", "🧠", "🏆", "😤", "🎯", "💰", "🕊️"];

const BG_PRESETS = [
  "#1a1520", "#0a0a12", "#1a1a2e", "#1a0a0a",
  "#0a1a0a", "#12121e", "#1a120a", "#0a1a1a",
];

function SceneEditorPanel({
  scene,
  onChange,
}: {
  scene: Scene;
  onChange: (field: string, value: string) => void;
}) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header row */}
      <div className="flex items-center gap-3">
        {/* Emoji picker */}
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="w-10 h-10 text-2xl rounded-lg bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
          >
            {scene.emoji}
          </button>
          {showEmojiPicker && (
            <div className="absolute top-12 left-0 z-10 bg-[#1a1a2e] border border-gray-700 rounded-xl p-3 grid grid-cols-6 gap-1.5 shadow-xl">
              {EMOJI_PRESETS.map((e) => (
                <button
                  key={e}
                  onClick={() => { onChange("emoji", e); setShowEmojiPicker(false); }}
                  className="w-8 h-8 rounded-lg hover:bg-gray-700 flex items-center justify-center text-lg"
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* BG Color */}
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg border border-gray-700 cursor-pointer relative overflow-hidden"
            style={{ backgroundColor: scene.bgColor }}
          >
            <input
              type="color"
              value={scene.bgColor}
              onChange={(e) => onChange("bgColor", e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </div>
          <div className="flex gap-1">
            {BG_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => onChange("bgColor", c)}
                className={cn(
                  "w-4 h-4 rounded-full border transition-all",
                  scene.bgColor === c ? "border-white scale-110" : "border-gray-700"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Narration */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-1.5 block">
          🎙️ Narration <span className="text-gray-600">(voiceover text)</span>
        </label>
        <Textarea
          value={scene.narration}
          onChange={(e) => onChange("narration", e.target.value)}
          placeholder="The voiceover for this scene — what the narrator says..."
          className="bg-[#12121e] border-gray-700 text-white resize-none min-h-[80px] text-sm"
          rows={3}
        />
      </div>

      {/* Overlay text */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-1.5 block">
          📺 Overlay Text{" "}
          <span className="text-gray-600">
            (on-screen text — wrap with *asterisks* for{" "}
            <span className="text-yellow-400">yellow highlights</span>)
          </span>
        </label>
        <Textarea
          value={scene.overlay}
          onChange={(e) => onChange("overlay", e.target.value)}
          placeholder={`Line one of overlay text\n*highlighted word* in yellow\nThird line`}
          className="bg-[#12121e] border-gray-700 text-white resize-none font-mono text-sm"
          rows={3}
        />
      </div>

      {/* Image description */}
      <div>
        <label className="text-xs font-medium text-gray-400 mb-1.5 block">
          🖼️ Image Description <span className="text-gray-600">(for AI image generation)</span>
        </label>
        <Textarea
          value={scene.imageDesc}
          onChange={(e) => onChange("imageDesc", e.target.value)}
          placeholder="Detailed visual description: setting, characters, mood, lighting, composition..."
          className="bg-[#12121e] border-gray-700 text-white resize-none min-h-[100px] text-sm"
          rows={4}
        />
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-800">
        <span className="text-xs text-gray-500">Status:</span>
        {["DRAFT", "IMAGE_GENERATED", "VOICE_GENERATED", "APPROVED"].map((s) => (
          <button
            key={s}
            onClick={() => onChange("status", s)}
            className={cn(
              "text-[10px] px-2 py-1 rounded-full border transition-colors",
              scene.status === s
                ? "border-[#7c6bf0] bg-[#7c6bf0]/20 text-[#a89cf5]"
                : "border-gray-700 text-gray-500 hover:border-gray-600"
            )}
          >
            {s.replace(/_/g, " ")}
          </button>
        ))}
      </div>
    </div>
  );
}
