import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORG_COOKIE } from "@/lib/org";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const orgId = String(body.organizationId ?? "");
  const org = await prisma.organization.findFirst({ where: { id: orgId, isActive: true } });
  if (!org) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  const res = NextResponse.json({ ok: true, organization: org });
  res.cookies.set(ORG_COOKIE, org.id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return res;
}
