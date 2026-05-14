import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSceneSchema = z.object({
  narration: z.string().default(""),
  overlay: z.string().default(""),
  emoji: z.string().default("🎬"),
  imageDesc: z.string().default(""),
  bgColor: z.string().default("#1a1520"),
  order: z.number().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Verify ownership
  const project = await prisma.project.findFirst({ where: { id, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const scenes = await prisma.scene.findMany({
    where: { projectId: id },
    orderBy: { order: "asc" },
  });

  return NextResponse.json(scenes);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const project = await prisma.project.findFirst({ where: { id, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = createSceneSchema.parse(body);

  // Auto-assign order if not provided
  if (data.order === undefined) {
    const count = await prisma.scene.count({ where: { projectId: id } });
    data.order = count;
  }

  const scene = await prisma.scene.create({
    data: {
      narration: data.narration,
      overlay: data.overlay,
      emoji: data.emoji,
      imageDesc: data.imageDesc,
      bgColor: data.bgColor,
      order: data.order as number,
      projectId: id,
    },
  });

  // Update project status to IN_PROGRESS
  await prisma.project.update({
    where: { id },
    data: { status: "IN_PROGRESS" },
  });

  return NextResponse.json(scene, { status: 201 });
}
