import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { StyleEditor } from "@/components/editor/style-editor";

export default async function StylePage({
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
      styleGuide: true,
      moodBoard: { orderBy: { order: "asc" } },
    },
  });

  if (!project) redirect("/dashboard");

  return (
    <StyleEditor
      project={{
        id: project.id,
        artStyle: project.artStyle,
        customStyle: project.customStyle ?? "",
        voiceType: project.voiceType,
        musicTool: project.musicTool,
      }}
      initialStyleGuide={
        project.styleGuide ?? {
          primaryColor: "#7c6bf0",
          secondaryColor: "#00dba8",
          artStyle: "Semi-realistic comic illustration",
          font: "Nunito",
          notes: null,
          colorPalette: null,
        }
      }
      initialMoodBoard={project.moodBoard}
    />
  );
}
