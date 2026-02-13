import { detectLanguage } from "./detectors/language.js";
import { detectFramework } from "./detectors/framework.js";
import { detectDatabase } from "./detectors/database.js";
import { detectInfrastructure } from "./detectors/infra.js";
import { detectTooling } from "./detectors/tooling.js";
import type { DetectionResult } from "./types.js";

export type { DetectionResult, DetectedTool } from "./types.js";

export async function detectProjectConfig(rootDir: string): Promise<DetectionResult> {
  const [lang, fw, db, infra, tooling] = await Promise.all([
    detectLanguage(rootDir),
    detectFramework(rootDir),
    detectDatabase(rootDir),
    detectInfrastructure(rootDir),
    detectTooling(rootDir),
  ]);

  const allTools = [...lang.tools, ...fw.tools, ...db.tools, ...infra.tools, ...tooling.tools];

  // Calculate overall confidence as weighted average
  const confidences = [lang.confidence, fw.confidence, db.confidence, infra.confidence];
  const validConfidences = confidences.filter((c) => c > 0);
  const overallConfidence =
    validConfidences.length > 0
      ? validConfidences.reduce((a, b) => a + b, 0) / validConfidences.length
      : 0;

  return {
    confidence: overallConfidence,
    language: lang.language ?? undefined,
    framework: fw.framework ?? undefined,
    database: db.database ?? undefined,
    infrastructure: infra.infrastructure ?? undefined,
    suggestedModules: tooling.modules,
    detectedTools: allTools,
    raw: { lang, fw, db, infra, tooling },
  };
}
