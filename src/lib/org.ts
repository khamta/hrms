import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const ORG_COOKIE = "hrms_org_id";

export async function getActiveOrganization(fallbackOrgId?: string | null) {
  const cookieStore = await cookies();
  const cookieOrgId = cookieStore.get(ORG_COOKIE)?.value;

  if (cookieOrgId) {
    const found = await prisma.organization.findFirst({
      where: { id: cookieOrgId, isActive: true },
    });
    if (found) return found;
  }

  if (fallbackOrgId) {
    const found = await prisma.organization.findFirst({
      where: { id: fallbackOrgId, isActive: true },
    });
    if (found) return found;
  }

  const defaultOrg = await prisma.organization.findFirst({
    where: { isActive: true },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });

  return defaultOrg;
}

export async function getAllActiveOrganizations() {
  return prisma.organization.findMany({
    where: { isActive: true },
    orderBy: [{ isDefault: "desc" }, { nameLo: "asc" }],
  });
}
