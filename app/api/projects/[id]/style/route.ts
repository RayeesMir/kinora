import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET style guide
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { id, userId: session.user.id },
    include: { styleGuide: true },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(project.styleGuide);
}

// PUT — upsert style guide + update project-level artStyle / voiceType / musicTool / customStyle
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findFirst({ where: { id, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const {
    // StyleGuide fields
    primaryColor,
    secondaryColor,
    artStyle,
    font,
    notes,
    colorPalette,
    // Project-level fields
    voiceType,
    musicTool,
    customStyle,
    artStyleId, // the preset key e.g. "comic"
  } = body;

  // Upsert StyleGuide
  const styleGuide = await prisma.styleGuide.upsert({
    where: { projectId: id },
    create: {
      projectId: id,
      primaryColor: primaryColor ?? "#7c6bf0",
      secondaryColor: secondaryColor ?? "#00dba8",
      artStyle: artStyle ?? "Semi-realistic comic illustration",
      font: font ?? "Nunito",
      notes: notes ?? null,
      colorPalette: colorPalette ?? null,
    },
    update: {
      ...(primaryColor !== undefined && { primaryColor }),
      ...(secondaryColor !== undefined && { secondaryColor }),
      ...(artStyle !== undefined && { artStyle }),
      ...(font !== undefined && { font }),
      ...(notes !== undefined && { notes }),
      ...(colorPalette !== undefined && { colorPalette }),
    },
  });

  // Update project-level fields
  const projectUpdate: Record<string, string> = {};
  if (voiceType !== undefined) projectUpdate.voiceType = voiceType;
  if (musicTool !== undefined) projectUpdate.musicTool = musicTool;
  if (customStyle !== undefined) projectUpdate.customStyle = customStyle;
  if (artStyleId !== undefined) projectUpdate.artStyle = artStyleId;

  if (Object.keys(projectUpdate).length > 0) {
    await prisma.project.update({ where: { id }, data: projectUpdate });
  }

  return NextResponse.json(styleGuide);
}
