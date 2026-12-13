import "server-only";
import { prisma } from "./prisma";

export async function writeAudit(
  actorId: string | null,
  action: string,
  entity: string,
  entityId: string,
  detail?: unknown,
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        entity,
        entityId,
        detail: detail === undefined ? null : JSON.stringify(detail).slice(0, 4000),
      },
    });
  } catch (error) {
    console.error("audit gagal", error);
  }
}
