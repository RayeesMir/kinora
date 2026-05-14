"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Story", href: "story", emoji: "📝" },
  { label: "Style", href: "style", emoji: "🎨" },
  { label: "Characters", href: "characters", emoji: "👤" },
  { label: "Scenes", href: "scenes", emoji: "🎬" },
  { label: "Prompts", href: "prompts", emoji: "✨" },
  { label: "Generate", href: "generate", emoji: "⚡" },
  { label: "Preview", href: "preview", emoji: "📱" },
  { label: "Export", href: "export", emoji: "📦" },
];

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "border-gray-600 text-gray-400",
  IN_PROGRESS: "border-blue-500 text-blue-400",
  REVIEW: "border-yellow-500 text-yellow-400",
  COMPLETED: "border-green-500 text-green-400",
};

interface ProjectNavProps {
  project: { id: string; name: string; status: string; format: string };
}

export function ProjectNav({ project }: ProjectNavProps) {
  const pathname = usePathname();

  return (
    <div className="border-b border-gray-800 bg-[#0d0d1a]">
      {/* Top bar */}
      <div className="px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white h-7 px-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span className="text-xs">Back</span>
          </Button>
        </Link>
        <div className="h-4 w-px bg-gray-700" />
        <span className="text-sm font-semibold text-white truncate max-w-xs">{project.name}</span>
        <Badge
          variant="outline"
          className={cn("text-xs h-5", STATUS_COLORS[project.status] ?? "border-gray-600 text-gray-400")}
        >
          {project.status.replace("_", " ")}
        </Badge>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-0.5 px-4 overflow-x-auto scrollbar-hide">
        {TABS.map((tab) => {
          const href = `/project/${project.id}/${tab.href}`;
          const isActive = pathname === href;
          return (
            <Link
              key={tab.href}
              href={href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors",
                isActive
                  ? "border-[#7c6bf0] text-white"
                  : "border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-600"
              )}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
