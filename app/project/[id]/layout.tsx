import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProjectNav } from "@/components/editor/project-nav";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true, name: true, status: true, format: true },
  });

  if (!project) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white flex flex-col">
      <ProjectNav project={project} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
