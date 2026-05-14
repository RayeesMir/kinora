"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  PlusCircle, Film, Clock, Zap, LogOut, Settings,
  LayoutGrid, List, Clapperboard, TrendingUp
} from "lucide-react";

const NICHES = [
  { id: "stoic", name: "Stoic / Philosophy", emoji: "🏛️" },
  { id: "psychology", name: "Psychology Facts", emoji: "🧠" },
  { id: "history", name: "Historical Stories", emoji: "📜" },
  { id: "finance", name: "Finance", emoji: "💰" },
  { id: "ai_tech", name: "AI & Tech", emoji: "🤖" },
  { id: "selfhelp", name: "Self-Improvement", emoji: "⚡" },
  { id: "books", name: "Book Summaries", emoji: "📚" },
  { id: "motivation", name: "Motivation", emoji: "🔥" },
];

const FORMATS = [
  { value: "REEL_9_16", label: "Reel / Short (9:16)" },
  { value: "YOUTUBE_16_9", label: "YouTube (16:9)" },
  { value: "SQUARE_1_1", label: "Square (1:1)" },
  { value: "STORY_9_16", label: "Story (9:16)" },
];

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-700 text-gray-300",
  IN_PROGRESS: "bg-blue-900 text-blue-300",
  REVIEW: "bg-yellow-900 text-yellow-300",
  COMPLETED: "bg-green-900 text-green-300",
  ARCHIVED: "bg-gray-800 text-gray-500",
};

const FORMAT_LABELS: Record<string, string> = {
  REEL_9_16: "Reel",
  YOUTUBE_16_9: "YouTube",
  SQUARE_1_1: "Square",
  STORY_9_16: "Story",
};

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  format: string;
  niche: string | null;
  artStyle: string;
  updatedAt: Date;
  createdAt: Date;
  _count: { scenes: number };
  scenes: { status: string }[];
}

interface DashboardClientProps {
  projects: Project[];
  user: { credits: number; plan: string };
  sessionUser: { name?: string | null; email?: string | null; image?: string | null };
}

export function DashboardClient({ projects, user, sessionUser }: DashboardClientProps) {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "", format: "REEL_9_16", niche: "" });
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  async function createProject() {
    if (!newProject.name) return;
    setLoading(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProject),
      });
      const project = await res.json();
      router.push(`/project/${project.id}/story`);
    } finally {
      setLoading(false);
      setIsCreating(false);
    }
  }

  const completedScenes = (p: Project) => p.scenes.filter(s => s.status !== "DRAFT").length;
  const progress = (p: Project) => p._count.scenes > 0 ? Math.round((completedScenes(p) / p._count.scenes) * 100) : 0;

  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === "IN_PROGRESS").length,
    completed: projects.filter(p => p.status === "COMPLETED").length,
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-[#0d0d1a] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#7c6bf0] flex items-center justify-center text-sm">🎬</div>
            <span className="text-xl font-bold">Kinora</span>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-[#7c6bf0] text-[#7c6bf0]">
              ⚡ {user.credits} credits
            </Badge>
            <Badge className="bg-[#7c6bf0]">{user.plan}</Badge>
            <Avatar className="w-8 h-8 cursor-pointer">
              <AvatarImage src={sessionUser.image ?? ""} />
              <AvatarFallback className="bg-[#7c6bf0] text-xs">
                {sessionUser.name?.charAt(0) ?? sessionUser.email?.charAt(0) ?? "U"}
              </AvatarFallback>
            </Avatar>
            <Button variant="ghost" size="sm" onClick={() => signOut()} className="text-gray-400 hover:text-white">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-gray-400 mt-1">Welcome back, {sessionUser.name?.split(" ")[0] ?? "creator"}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex border border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 ${viewMode === "grid" ? "bg-gray-700" : ""}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 ${viewMode === "list" ? "bg-gray-700" : ""}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <Button className="bg-[#7c6bf0] hover:bg-[#6a5be0]" onClick={() => setIsCreating(true)}>
              <PlusCircle className="w-4 h-4 mr-2" />
              New Project
            </Button>
            <Dialog open={isCreating} onOpenChange={setIsCreating}>
              <DialogContent className="bg-[#12121e] border-gray-800 text-white max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create New Project</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">Project Name</label>
                    <Input
                      placeholder="e.g. Stoic Wisdom Daily"
                      value={newProject.name}
                      onChange={e => setNewProject(p => ({ ...p, name: e.target.value }))}
                      className="bg-[#1a1a2e] border-gray-700"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">Description (optional)</label>
                    <Textarea
                      placeholder="What's this video about?"
                      value={newProject.description}
                      onChange={e => setNewProject(p => ({ ...p, description: e.target.value }))}
                      className="bg-[#1a1a2e] border-gray-700 resize-none"
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">Format</label>
                    <Select value={newProject.format} onValueChange={(v: string | null) => setNewProject(p => ({ ...p, format: v ?? p.format }))}>
                      <SelectTrigger className="bg-[#1a1a2e] border-gray-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#12121e] border-gray-700">
                        {FORMATS.map(f => (
                          <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">Niche (optional)</label>
                    <div className="grid grid-cols-4 gap-2">
                      {NICHES.map(n => (
                        <button
                          key={n.id}
                          onClick={() => setNewProject(p => ({ ...p, niche: p.niche === n.id ? "" : n.id }))}
                          className={`p-2 rounded-lg border text-xs text-center transition-colors ${
                            newProject.niche === n.id
                              ? "border-[#7c6bf0] bg-[#7c6bf0]/20 text-[#a89cf5]"
                              : "border-gray-700 hover:border-gray-600"
                          }`}
                        >
                          <div className="text-lg">{n.emoji}</div>
                          <div className="mt-1 leading-tight">{n.name.split(" ")[0]}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={createProject}
                    disabled={!newProject.name || loading}
                    className="w-full bg-[#7c6bf0] hover:bg-[#6a5be0]"
                  >
                    {loading ? "Creating..." : "Create Project"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Projects", value: stats.total, icon: Film, color: "text-[#7c6bf0]" },
            { label: "In Progress", value: stats.active, icon: Clock, color: "text-blue-400" },
            { label: "Completed", value: stats.completed, icon: TrendingUp, color: "text-green-400" },
          ].map(s => (
            <Card key={s.label} className="bg-[#12121e] border-gray-800">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-gray-800 ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{s.value}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Projects */}
        {projects.length === 0 ? (
          <div className="text-center py-24">
            <Clapperboard className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-400">No projects yet</h2>
            <p className="text-gray-600 mt-2">Create your first AI video project to get started</p>
            <Button
              onClick={() => setIsCreating(true)}
              className="mt-6 bg-[#7c6bf0] hover:bg-[#6a5be0]"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Create First Project
            </Button>
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"}>
            {projects.map(project => (
              <Card
                key={project.id}
                className="bg-[#12121e] border-gray-800 hover:border-gray-600 transition-colors cursor-pointer"
                onClick={() => router.push(`/project/${project.id}/story`)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-white text-base truncate">{project.name}</CardTitle>
                      {project.description && (
                        <CardDescription className="mt-1 text-xs line-clamp-2">{project.description}</CardDescription>
                      )}
                    </div>
                    <Badge className={`ml-2 text-xs shrink-0 ${STATUS_COLORS[project.status]}`}>
                      {project.status.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                    <span>{FORMAT_LABELS[project.format] ?? project.format}</span>
                    <span>•</span>
                    <span>{project._count.scenes} scenes</span>
                    {project.niche && (
                      <>
                        <span>•</span>
                        <span className="capitalize">{project.niche.replace("_", " ")}</span>
                      </>
                    )}
                  </div>
                  {project._count.scenes > 0 && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{progress(project)}%</span>
                      </div>
                      <div className="h-1 bg-gray-800 rounded-full">
                        <div
                          className="h-1 bg-[#7c6bf0] rounded-full transition-all"
                          style={{ width: `${progress(project)}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="mt-3 text-xs text-gray-600">
                    Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
