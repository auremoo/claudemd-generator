import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import * as schema from "./schema.js";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";

export type ProfileDb = BetterSQLite3Database<typeof schema>;

const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  domain TEXT NOT NULL,
  project_type TEXT NOT NULL,
  team_size TEXT NOT NULL,
  client_target TEXT NOT NULL,
  language TEXT NOT NULL,
  framework TEXT NOT NULL,
  database_type TEXT NOT NULL,
  infrastructure TEXT NOT NULL,
  modules TEXT NOT NULL,
  module_options TEXT NOT NULL,
  base_profile_id TEXT,
  project_name TEXT,
  project_description TEXT,
  is_base_template INTEGER DEFAULT 0,
  tags TEXT
);

CREATE TABLE IF NOT EXISTS custom_sections (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  position TEXT NOT NULL,
  "order" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS generation_history (
  id TEXT PRIMARY KEY,
  profile_id TEXT REFERENCES profiles(id),
  generated_at TEXT NOT NULL,
  export_format TEXT NOT NULL,
  config_snapshot TEXT NOT NULL,
  output_hash TEXT NOT NULL
);
`;

export function getDbDir(): string {
  const dir = join(homedir(), ".claudemd-gen");
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function getDbPath(): string {
  return join(getDbDir(), "profiles.db");
}

export function createDb(dbPath?: string): ProfileDb {
  const sqlite = new Database(dbPath ?? getDbPath());
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  // Create tables if they don't exist
  sqlite.exec(CREATE_TABLES_SQL);

  return drizzle(sqlite, { schema });
}
