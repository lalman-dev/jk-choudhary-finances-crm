import "server-only";
import { db } from "@/db";
import { auditLog } from "@/db/schema";

// Pass a transaction as `executor` to write the audit entry atomically with
// the change it describes.
type AuditExecutor = Pick<typeof db, "insert">;

export async function writeAudit(
  entry: {
    actorId: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  },
  executor: AuditExecutor = db,
) {
  await executor.insert(auditLog).values(entry);
}
