import "server-only";
import { db } from "@/db";
import { auditLog } from "@/db/schema";

export async function writeAudit(entry: {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}) {
  await db.insert(auditLog).values(entry);
}
