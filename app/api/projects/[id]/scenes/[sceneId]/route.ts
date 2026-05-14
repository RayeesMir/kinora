import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; sceneId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, sceneId } = await params;

  // Verify ownership via project
  const scene = await prisma.scene.findFirst({
    where: { id: sceneId, project: { id, userId: session.user.id } },
  });
  if (!scene) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updated = await prisma.scene.update({
    where: { id: sceneId },
    data: body,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; sceneId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, sceneId } = await params;

  const scene = await prisma.scene.findFirst({
    where: { id: sceneId, project: { id, userId: session.user.id } },
  });
  if (!scene) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.scene.delete({ where: { id: sceneId } });

  return NextResponse.json({ success: true });
}
