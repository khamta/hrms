import { prisma } from "./prisma";
import type { Prisma } from "@prisma/client";

export async function logAudit(params: {
  organizationId?: string | null;
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        organizationId: params.organizationId ?? null,
        userId: params.userId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        details: params.details,
      },
    });
  } catch (err) {
    console.error("AuditLog error:", err);
  }
}
