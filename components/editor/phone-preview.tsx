"use client";

interface Scene {
  id: string;
  narration: string;
  overlay: string;
  emoji: string;
  imageDesc: string;
  bgColor: string;
  imageUrl: string | null;
}

function renderOverlay(text: string) {
  const lines = text.split("\n").filter(Boolean);
  return lines.map((line, i) => {
    const parts = line.split(/(\*[^*]+\*)/g);
    return (
      <div key={i} className="leading-tight">
        {parts.map((part, j) => {
          if (part.startsWith("*") && part.endsWith("*")) {
            return (
              <span key={j} className="text-yellow-300 font-black">
                {part.slice(1, -1)}
              </span>
            );
          }
          return <span key={j}>{part}</span>;
        })}
      </div>
    );
  });
}

export function PhonePreview({ scene }: { scene: Scene | null }) {
  if (!scene) {
    return (
      <div
        className="relative rounded-[2.5rem] overflow-hidden shadow-2xl"
        style={{ width: 200, height: 356 }}
      >
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
          <p className="text-gray-600 text-xs text-center px-4">Select a scene to preview</p>
        </div>
        <PhoneFrame />
      </div>
    );
  }

  return (
    <div
      className="relative rounded-[2.5rem] overflow-hidden shadow-2xl"
      style={{ width: 200, height: 356 }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{ backgroundColor: scene.bgColor }}
      />

      {/* Image placeholder or actual image */}
      {scene.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={scene.imageUrl}
          alt={scene.imageDesc}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20">
          <div className="text-4xl mb-2">{scene.emoji}</div>
          {scene.imageDesc && (
            <p className="text-white text-[8px] text-center px-4 leading-tight line-clamp-4">
              {scene.imageDesc}
            </p>
          )}
        </div>
      )}

      {/* Gradient overlay at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

      {/* Overlay text */}
      {scene.overlay && (
        <div className="absolute bottom-10 left-0 right-0 px-4">
          <div className="text-white text-[13px] font-bold text-center leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            {renderOverlay(scene.overlay)}
          </div>
        </div>
      )}

      {/* Narration strip */}
      {scene.narration && (
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm px-3 py-1.5">
          <p className="text-white/80 text-[8px] text-center leading-tight line-clamp-2">
            {scene.narration}
          </p>
        </div>
      )}

      {/* Emoji badge */}
      <div className="absolute top-4 right-3 text-lg drop-shadow-lg">
        {scene.emoji}
      </div>

      <PhoneFrame />
    </div>
  );
}

function PhoneFrame() {
  return (
    <>
      {/* Phone border */}
      <div className="absolute inset-0 rounded-[2.5rem] ring-2 ring-white/10 pointer-events-none" />
      {/* Notch */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-black/60 rounded-full" />
      {/* Home bar */}
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-16 h-1 bg-white/30 rounded-full" />
    </>
  );
}
