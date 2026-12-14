import { db } from "@/core/db";

export function auditLog(limit = 40) {
  return db().prepare(`SELECT a.id, a.action, a.detail, a.created_at, e.first_name || ' ' || e.last_name actor FROM audit_log a
    LEFT JOIN employees e ON e.id = a.actor_id ORDER BY a.id DESC LIMIT ?`).all(limit) as { id: number; action: string; detail: string; created_at: string; actor: string | null }[];
}
