import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

// Next.js dev mode reloads modules often; keep one connection across reloads.
const globalForDb = globalThis as unknown as { sqliteDb?: Database.Database };

function openDatabase(): Database.Database {
    const file = path.resolve(process.env.DB_PATH ?? "./data/nexgenix.db");
    fs.mkdirSync(path.dirname(file), { recursive: true });

    const db = new Database(file);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

    return db;
}

export const db = globalForDb.sqliteDb ?? openDatabase();

if (process.env.NODE_ENV !== "production") {
    globalForDb.sqliteDb = db;
}