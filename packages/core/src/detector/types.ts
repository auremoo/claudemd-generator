import type { Language, Framework, Database, Infrastructure, ModuleId } from "../config/types.js";

export interface DetectedTool {
  name: string;
  configFile: string;
  version?: string;
}

export interface DetectionResult {
  confidence: number;
  language?: Language;
  framework?: Framework;
  database?: Database;
  infrastructure?: Infrastructure;
  suggestedModules: ModuleId[];
  detectedTools: DetectedTool[];
  raw: Record<string, unknown>;
}

export interface LanguageDetection {
  language: Language | null;
  confidence: number;
  tools: DetectedTool[];
}

export interface FrameworkDetection {
  framework: Framework | null;
  confidence: number;
  tools: DetectedTool[];
}

export interface DatabaseDetection {
  database: Database | null;
  confidence: number;
  tools: DetectedTool[];
}

export interface InfraDetection {
  infrastructure: Infrastructure | null;
  confidence: number;
  tools: DetectedTool[];
}
