import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { ScenesEditor } from "@/components/editor/scenes-editor";

export default async function ScenesPage({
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
      scenes: { orderBy: { order: "asc" } },
      styleGuide: true,
    },
  });

  if (!project) redirect("/dashboard");

  return <ScenesEditor project={project} initialScenes={project.scenes} />;
}
