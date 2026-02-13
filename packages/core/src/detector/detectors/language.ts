import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { glob } from "glob";
import type { Language } from "../../config/types.js";
import type { LanguageDetection, DetectedTool } from "../types.js";

interface LanguageIndicator {
  files: string[];
  language: Language;
  confidence: number;
}

const INDICATORS: LanguageIndicator[] = [
  { files: ["tsconfig.json"], language: "typescript", confidence: 0.95 },
  { files: ["package.json"], language: "typescript", confidence: 0.5 }, // might be JS
  { files: ["*.csproj", "*.sln"], language: "csharp", confidence: 0.95 },
  { files: ["pyproject.toml", "requirements.txt", "setup.py"], language: "python", confidence: 0.9 },
  { files: ["go.mod"], language: "go", confidence: 0.95 },
  { files: ["Cargo.toml"], language: "rust", confidence: 0.95 },
  { files: ["pom.xml", "build.gradle", "build.gradle.kts"], language: "java", confidence: 0.9 },
  { files: ["build.gradle.kts"], language: "kotlin", confidence: 0.7 },
  { files: ["Package.swift"], language: "swift", confidence: 0.95 },
  { files: ["composer.json"], language: "php", confidence: 0.95 },
  { files: ["Gemfile"], language: "ruby", confidence: 0.95 },
];

export async function detectLanguage(rootDir: string): Promise<LanguageDetection> {
  const tools: DetectedTool[] = [];
  let bestMatch: { language: Language; confidence: number } | null = null;

  for (const indicator of INDICATORS) {
    for (const pattern of indicator.files) {
      const matches = await glob(pattern, { cwd: rootDir, maxDepth: 1 });
      if (matches.length > 0) {
        tools.push({ name: indicator.language, configFile: matches[0]! });

        // Check if package.json actually has TypeScript
        if (pattern === "package.json" && indicator.language === "typescript") {
          const hasTs = await checkPackageJsonForTypeScript(join(rootDir, matches[0]!));
          if (!hasTs) continue;
          indicator.confidence = 0.85;
        }

        if (!bestMatch || indicator.confidence > bestMatch.confidence) {
          bestMatch = { language: indicator.language, confidence: indicator.confidence };
        }
      }
    }
  }

  return {
    language: bestMatch?.language ?? null,
    confidence: bestMatch?.confidence ?? 0,
    tools,
  };
}

async function checkPackageJsonForTypeScript(pkgPath: string): Promise<boolean> {
  try {
    if (!existsSync(pkgPath)) return false;
    const content = readFileSync(pkgPath, "utf-8");
    const pkg = JSON.parse(content);
    const allDeps = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
    };
    return "typescript" in allDeps;
  } catch {
    return false;
  }
}
