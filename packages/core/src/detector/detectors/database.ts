import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { glob } from "glob";
import type { Database } from "../../config/types.js";
import type { DatabaseDetection, DetectedTool } from "../types.js";

export async function detectDatabase(rootDir: string): Promise<DatabaseDetection> {
  const tools: DetectedTool[] = [];
  let bestMatch: { database: Database; confidence: number } | null = null;

  // Check for Prisma
  const prismaFiles = await glob("**/schema.prisma", { cwd: rootDir, maxDepth: 3 });
  if (prismaFiles.length > 0) {
    tools.push({ name: "prisma", configFile: prismaFiles[0]! });
    const db = parsePrismaProvider(join(rootDir, prismaFiles[0]!));
    if (db) {
      bestMatch = { database: db, confidence: 0.95 };
    }
  }

  // Check for Drizzle
  const drizzleFiles = await glob("drizzle.config.*", { cwd: rootDir, maxDepth: 1 });
  if (drizzleFiles.length > 0) {
    tools.push({ name: "drizzle", configFile: drizzleFiles[0]! });
  }

  // Check for Entity Framework (.NET)
  const csprojFiles = await glob("**/*.csproj", { cwd: rootDir, maxDepth: 2 });
  for (const f of csprojFiles) {
    try {
      const content = readFileSync(join(rootDir, f), "utf-8");
      if (content.includes("Microsoft.EntityFrameworkCore.SqlServer")) {
        tools.push({ name: "entity-framework", configFile: f });
        if (!bestMatch) bestMatch = { database: "sqlserver", confidence: 0.9 };
      }
      if (content.includes("Npgsql.EntityFrameworkCore.PostgreSQL")) {
        tools.push({ name: "entity-framework", configFile: f });
        if (!bestMatch) bestMatch = { database: "postgresql", confidence: 0.9 };
      }
    } catch {
      // ignore
    }
  }

  // Check docker-compose for database services
  const composeFiles = await glob("docker-compose*.{yml,yaml}", { cwd: rootDir, maxDepth: 1 });
  for (const f of composeFiles) {
    try {
      const content = readFileSync(join(rootDir, f), "utf-8");
      if (content.includes("postgres")) {
        tools.push({ name: "postgresql", configFile: f });
        if (!bestMatch) bestMatch = { database: "postgresql", confidence: 0.8 };
      }
      if (content.includes("mysql") || content.includes("mariadb")) {
        tools.push({ name: "mysql", configFile: f });
        if (!bestMatch) bestMatch = { database: "mysql", confidence: 0.8 };
      }
      if (content.includes("mongo")) {
        tools.push({ name: "mongodb", configFile: f });
        if (!bestMatch) bestMatch = { database: "mongodb", confidence: 0.8 };
      }
      if (content.includes("redis")) {
        tools.push({ name: "redis", configFile: f });
      }
    } catch {
      // ignore
    }
  }

  // Check .env files for database URLs
  const envFiles = await glob(".env*", { cwd: rootDir, maxDepth: 1 });
  for (const f of envFiles) {
    try {
      const content = readFileSync(join(rootDir, f), "utf-8");
      if (content.includes("DATABASE_URL") || content.includes("DB_")) {
        if (content.includes("postgresql") || content.includes("postgres")) {
          if (!bestMatch) bestMatch = { database: "postgresql", confidence: 0.7 };
        }
        if (content.includes("mysql")) {
          if (!bestMatch) bestMatch = { database: "mysql", confidence: 0.7 };
        }
        if (content.includes("mongodb")) {
          if (!bestMatch) bestMatch = { database: "mongodb", confidence: 0.7 };
        }
      }
    } catch {
      // ignore
    }
  }

  return {
    database: bestMatch?.database ?? null,
    confidence: bestMatch?.confidence ?? 0,
    tools,
  };
}

function parsePrismaProvider(schemaPath: string): Database | null {
  try {
    if (!existsSync(schemaPath)) return null;
    const content = readFileSync(schemaPath, "utf-8");
    if (content.includes('"postgresql"') || content.includes('"postgres"')) return "postgresql";
    if (content.includes('"mysql"')) return "mysql";
    if (content.includes('"sqlite"')) return "sqlite";
    if (content.includes('"sqlserver"')) return "sqlserver";
    if (content.includes('"mongodb"')) return "mongodb";
    return null;
  } catch {
    return null;
  }
}
