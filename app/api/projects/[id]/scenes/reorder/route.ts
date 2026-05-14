import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const reorderSchema = z.object({
  sceneIds: z.array(z.string()),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const project = await prisma.project.findFirst({ where: { id, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { sceneIds } = reorderSchema.parse(await req.json());

  await prisma.$transaction(
    sceneIds.map((sceneId, index) =>
      prisma.scene.update({ where: { id: sceneId }, data: { order: index } })
    )
  );

  return NextResponse.json({ success: true });
}
