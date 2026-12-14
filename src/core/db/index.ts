import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA } from "./schema";
import { seed } from "./seed";

const DB_PATH = process.env.HRLINK_DB ?? path.join(process.cwd(), "data", "hr-link.db");

const globalForDb = globalThis as unknown as { __hrlinkDb?: Database.Database };

function open() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const conn = new Database(DB_PATH);
  conn.pragma("journal_mode = WAL");
  conn.pragma("foreign_keys = ON");
  const hasTables = conn.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'employees'").get();
  if (!hasTables) {
    conn.exec(SCHEMA);
    seed(conn);
  }
  return conn;
}

/** The single SQLite connection. Created (and seeded with demo data) on first use. */
export function db() {
  globalForDb.__hrlinkDb ??= open();
  return globalForDb.__hrlinkDb;
}

export function audit(actorId: number | null, action: string, detail: string) {
  db().prepare("INSERT INTO audit_log (actor_id, action, detail) VALUES (?, ?, ?)").run(actorId, action, detail);
}
