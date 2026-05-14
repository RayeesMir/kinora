import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { StoryEditor } from "@/components/editor/story-editor";

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, userId: session.user.id },
    include: {
      characters: {
        orderBy: { order: "asc" },
        select: { id: true, name: true, role: true },
      },
      scenes: { select: { id: true }, orderBy: { order: "asc" } },
    },
  });

  if (!project) redirect("/dashboard");

  return (
    <StoryEditor
      project={{
        id: project.id,
        format: project.format,
        artStyle: project.artStyle,
        niche: project.niche ?? "",
        characters: project.characters,
        hasScenes: project.scenes.length > 0,
      }}
    />
  );
}
