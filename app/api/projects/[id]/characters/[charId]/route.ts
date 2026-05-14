import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; charId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, charId } = await params;

  const character = await prisma.character.findFirst({
    where: { id: charId, project: { id, userId: session.user.id } },
  });
  if (!character) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updated = await prisma.character.update({ where: { id: charId }, data: body });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; charId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, charId } = await params;

  const character = await prisma.character.findFirst({
    where: { id: charId, project: { id, userId: session.user.id } },
  });
  if (!character) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.character.delete({ where: { id: charId } });

  return NextResponse.json({ success: true });
}
