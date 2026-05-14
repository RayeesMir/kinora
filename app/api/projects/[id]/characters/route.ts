import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createCharacterSchema = z.object({
  name: z.string().min(1),
  appearance: z.string().default(""),
  role: z.string().default("protagonist"),
  promptBase: z.string().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findFirst({ where: { id, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const characters = await prisma.character.findMany({
    where: { projectId: id },
    orderBy: { order: "asc" },
  });

  return NextResponse.json(characters);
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
  const data = createCharacterSchema.parse(body);

  const count = await prisma.character.count({ where: { projectId: id } });

  const character = await prisma.character.create({
    data: { ...data, projectId: id, order: count },
  });

  return NextResponse.json(character, { status: 201 });
}
