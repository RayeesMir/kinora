import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { CharactersEditor } from "@/components/editor/characters-editor";

export default async function CharactersPage({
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
      characters: { orderBy: { order: "asc" } },
      styleGuide: true,
    },
  });

  if (!project) redirect("/dashboard");

  return (
    <CharactersEditor
      project={{
        id: project.id,
        artStyle: project.artStyle,
        styleGuide: project.styleGuide
          ? { artStyle: project.styleGuide.artStyle }
          : null,
      }}
      initialCharacters={project.characters}
    />
  );
}
