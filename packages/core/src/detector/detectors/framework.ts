import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { glob } from "glob";
import type { Framework } from "../../config/types.js";
import type { FrameworkDetection, DetectedTool } from "../types.js";

interface FrameworkIndicator {
  files?: string[];
  dependencies?: string[];
  framework: Framework;
  confidence: number;
}

const INDICATORS: FrameworkIndicator[] = [
  { files: ["next.config.*"], framework: "nextjs", confidence: 0.95 },
  { files: ["angular.json"], framework: "angular", confidence: 0.95 },
  { files: ["svelte.config.*"], framework: "svelte", confidence: 0.95 },
  { files: ["nuxt.config.*"], framework: "vue", confidence: 0.9 },
  { dependencies: ["@nestjs/core"], framework: "nestjs", confidence: 0.95 },
  { dependencies: ["express"], framework: "express", confidence: 0.8 },
  { dependencies: ["hono"], framework: "hono", confidence: 0.9 },
  { dependencies: ["react"], framework: "react", confidence: 0.7 },
  { dependencies: ["vue"], framework: "vue", confidence: 0.8 },
  { files: ["manage.py"], framework: "django", confidence: 0.9 },
  { dependencies: ["fastapi"], framework: "fastapi", confidence: 0.95 },
  { dependencies: ["flask"], framework: "flask", confidence: 0.9 },
  { dependencies: ["gin-gonic/gin"], framework: "gin", confidence: 0.9 },
  { dependencies: ["actix-web"], framework: "actix", confidence: 0.9 },
  { dependencies: ["axum"], framework: "axum", confidence: 0.9 },
];

export async function detectFramework(rootDir: string): Promise<FrameworkDetection> {
  const tools: DetectedTool[] = [];
  let bestMatch: { framework: Framework; confidence: number } | null = null;

  // Check file-based indicators
  for (const indicator of INDICATORS) {
    if (indicator.files) {
      for (const pattern of indicator.files) {
        const matches = await glob(pattern, { cwd: rootDir, maxDepth: 2 });
        if (matches.length > 0) {
          tools.push({ name: indicator.framework, configFile: matches[0]! });
          if (!bestMatch || indicator.confidence > bestMatch.confidence) {
            bestMatch = { framework: indicator.framework, confidence: indicator.confidence };
          }
        }
      }
    }
  }

  // Check dependency-based indicators (package.json)
  const deps = await loadDependencies(rootDir);
  for (const indicator of INDICATORS) {
    if (indicator.dependencies) {
      for (const dep of indicator.dependencies) {
        if (deps.has(dep)) {
          tools.push({ name: indicator.framework, configFile: "package.json" });
          if (!bestMatch || indicator.confidence > bestMatch.confidence) {
            bestMatch = { framework: indicator.framework, confidence: indicator.confidence };
          }
        }
      }
    }
  }

  // Check .csproj for .NET
  const csprojFiles = await glob("**/*.csproj", { cwd: rootDir, maxDepth: 2 });
  if (csprojFiles.length > 0) {
    tools.push({ name: "dotnet", configFile: csprojFiles[0]! });
    if (!bestMatch || 0.9 > bestMatch.confidence) {
      bestMatch = { framework: "dotnet", confidence: 0.9 };
    }
  }

  // Check for Spring (pom.xml or build.gradle)
  const pomFiles = await glob("pom.xml", { cwd: rootDir, maxDepth: 1 });
  if (pomFiles.length > 0) {
    try {
      const content = readFileSync(join(rootDir, pomFiles[0]!), "utf-8");
      if (content.includes("spring-boot")) {
        tools.push({ name: "spring", configFile: pomFiles[0]! });
        if (!bestMatch || 0.9 > bestMatch.confidence) {
          bestMatch = { framework: "spring", confidence: 0.9 };
        }
      }
    } catch {
      // ignore
    }
  }

  return {
    framework: bestMatch?.framework ?? null,
    confidence: bestMatch?.confidence ?? 0,
    tools,
  };
}

async function loadDependencies(rootDir: string): Promise<Set<string>> {
  const deps = new Set<string>();
  try {
    const pkgPath = join(rootDir, "package.json");
    if (!existsSync(pkgPath)) return deps;
    const content = readFileSync(pkgPath, "utf-8");
    const pkg = JSON.parse(content);
    for (const key of Object.keys(pkg.dependencies ?? {})) deps.add(key);
    for (const key of Object.keys(pkg.devDependencies ?? {})) deps.add(key);
  } catch {
    // ignore
  }

  // Python (pyproject.toml simple check)
  try {
    const pyPath = join(rootDir, "pyproject.toml");
    if (existsSync(pyPath)) {
      const content = readFileSync(pyPath, "utf-8");
      // Simple regex for dependencies
      const matches = content.matchAll(/["']([a-zA-Z0-9_-]+)["']/g);
      for (const m of matches) deps.add(m[1]!);
    }
  } catch {
    // ignore
  }

  // Go (go.mod)
  try {
    const goPath = join(rootDir, "go.mod");
    if (existsSync(goPath)) {
      const content = readFileSync(goPath, "utf-8");
      const matches = content.matchAll(/\t([^\s]+)/g);
      for (const m of matches) deps.add(m[1]!);
    }
  } catch {
    // ignore
  }

  // Rust (Cargo.toml)
  try {
    const cargoPath = join(rootDir, "Cargo.toml");
    if (existsSync(cargoPath)) {
      const content = readFileSync(cargoPath, "utf-8");
      const matches = content.matchAll(/^([a-zA-Z0-9_-]+)\s*=/gm);
      for (const m of matches) deps.add(m[1]!);
    }
  } catch {
    // ignore
  }

  return deps;
}
