import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "./auth";
import { getActiveOrganization } from "./org";

export async function requireApiAuth(allowedRoles?: Role[]) {
  const session = await auth();
  if (!session?.user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  const org = await getActiveOrganization(session.user.organizationId);
  if (!org) {
    return {
      error: NextResponse.json({ error: "No active organization configured" }, { status: 400 }),
    };
  }

  return { user: session.user, org };
}
