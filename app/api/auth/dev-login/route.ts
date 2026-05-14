import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  // Find or create a persistent dev user
  const user = await prisma.user.upsert({
    where: { email: "dev@kinora.local" },
    create: {
      email: "dev@kinora.local",
      name: "Dev User",
      credits: 1000,
      plan: "PRO",
    },
    update: {},
  });

  // Create (or refresh) a long-lived session
  const sessionToken = `dev-session-${user.id}`;
  const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await prisma.session.upsert({
    where: { sessionToken },
    create: { sessionToken, userId: user.id, expires },
    update: { expires },
  });

  const base = new URL(req.url).origin;
  const res = NextResponse.redirect(`${base}/dashboard`);

  res.cookies.set("next-auth.session-token", sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires,
  });

  return res;
}
