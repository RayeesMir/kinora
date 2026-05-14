import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const [projects, user] = await Promise.all([
    prisma.project.findMany({
      where: { userId: session.user.id },
      include: {
        _count: { select: { scenes: true } },
        scenes: { select: { status: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { credits: true, plan: true },
    }),
  ]);

  return (
    <DashboardClient
      projects={projects}
      user={user ?? { credits: 0, plan: "FREE" }}
      sessionUser={session.user}
    />
  );
}
