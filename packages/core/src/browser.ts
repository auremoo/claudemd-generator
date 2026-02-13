// Browser-safe exports — no Node.js dependencies (fs, better-sqlite3, glob)
// Use this entry point in client-side code (React components, Zustand stores, etc.)

export {
  BusinessDomainSchema,
  ProjectTypeSchema,
  TeamSizeSchema,
  ClientTargetSchema,
  LanguageSchema,
  FrameworkSchema,
  DatabaseSchema,
  InfrastructureSchema,
  ModuleIdSchema,
  GenerationConfigSchema,
} from "./config/schema.js";

export type {
  BusinessDomain,
  ProjectType,
  TeamSize,
  ClientTarget,
  Language,
  Framework,
  Database,
  Infrastructure,
  ModuleId,
  GenerationConfig,
} from "./config/types.js";

export {
  MODULE_LABELS,
  MODULE_DESCRIPTIONS,
  DEFAULT_MODULES,
  LANGUAGE_FRAMEWORKS,
  INDUSTRIAL_LANGUAGE_FRAMEWORKS,
  INDUSTRIAL_PROJECT_TYPES,
  LANGUAGE_TEST_FRAMEWORKS,
  isIndustrialProject,
  getRecommendedModules,
} from "./config/defaults.js";
