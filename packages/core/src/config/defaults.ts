import type { ModuleId, ProjectType, ClientTarget } from "./types.js";

export const MODULE_LABELS: Record<ModuleId, string> = {
  git: "Git Workflow",
  testing: "Testing",
  documentation: "Documentation",
  "ci-cd": "CI/CD",
  security: "Security",
  "code-style": "Code Style",
  "api-design": "API Design",
  database: "Database",
  logging: "Logging & Monitoring",
  performance: "Performance",
  accessibility: "Accessibility",
  i18n: "Internationalization",
  "error-handling": "Error Handling",
  dependencies: "Dependencies",
  industrial: "Industrial & OT",
};

export const MODULE_DESCRIPTIONS: Record<ModuleId, string> = {
  git: "Branching strategy, commit conventions, PR guidelines",
  testing: "Test strategy, frameworks, coverage, E2E",
  documentation: "Doc standards, JSDoc/TSDoc, ADR, changelog",
  "ci-cd": "Pipelines, deployment, environments",
  security: "OWASP rules, secrets management, auth patterns",
  "code-style": "Linter, formatter, naming conventions, architecture",
  "api-design": "REST/GraphQL conventions, versioning, error responses",
  database: "Migrations, naming, indexing, connection pooling",
  logging: "Structured logging, log levels, audit, PII redaction",
  performance: "Caching, pagination, lazy loading, bundle optimization",
  accessibility: "WCAG standards, ARIA, keyboard navigation",
  i18n: "Translation workflows, locale handling, RTL",
  "error-handling": "Error patterns, business codes, retry policies",
  dependencies: "Update policy, security audit, lockfile strategy",
  industrial: "SCADA/HMI, OPC UA, PLC, IEC 62443, historian, alarm management",
};

export const DEFAULT_MODULES: ModuleId[] = [
  "git",
  "testing",
  "code-style",
  "error-handling",
  "dependencies",
];

export const LANGUAGE_FRAMEWORKS: Record<string, string[]> = {
  typescript: ["nextjs", "react", "angular", "vue", "svelte", "express", "nestjs", "hono", "none"],
  javascript: ["nextjs", "react", "angular", "vue", "svelte", "express", "none"],
  csharp: ["dotnet", "none"],
  python: ["fastapi", "django", "flask", "none"],
  go: ["gin", "none"],
  rust: ["actix", "axum", "none"],
  java: ["spring", "none"],
  kotlin: ["spring", "none"],
  swift: ["none"],
  php: ["none"],
  ruby: ["none"],
  c: ["qt", "none"],
  cpp: ["qt", "none"],
  ctrl: ["winccoa", "none"],
  vbscript: ["wincc-pro", "none"],
  "structured-text": ["codesys", "twincat", "none"],
};

/** Framework overrides when projectType is scada-hmi, plc-program, or industrial-gateway */
export const INDUSTRIAL_LANGUAGE_FRAMEWORKS: Record<string, string[]> = {
  ctrl: ["winccoa", "none"],
  javascript: ["wincc-unified", "react", "angular", "express", "none"],
  vbscript: ["wincc-pro", "none"],
  c: ["wincc-pro", "qt", "none"],
  cpp: ["winccoa", "twincat", "qt", "none"],
  csharp: ["aveva", "factorytalk", "dotnet", "none"],
  python: ["ignition", "fastapi", "flask", "none"],
  java: ["ignition", "spring", "none"],
  "structured-text": ["codesys", "twincat", "none"],
  typescript: ["nextjs", "react", "angular", "express", "none"],
  go: ["gin", "none"],
  rust: ["actix", "axum", "none"],
  kotlin: ["spring", "none"],
  swift: ["none"],
  php: ["none"],
  ruby: ["none"],
};

export const INDUSTRIAL_PROJECT_TYPES: ProjectType[] = [
  "scada-hmi",
  "plc-program",
  "industrial-gateway",
];

export function isIndustrialProject(projectType?: string): boolean {
  return !!projectType && (INDUSTRIAL_PROJECT_TYPES as string[]).includes(projectType);
}

/**
 * Returns recommended modules based on project configuration.
 * Used by both CLI and Web to pre-select relevant modules.
 */
export function getRecommendedModules(config: {
  projectType?: string;
  database?: string;
  infrastructure?: string;
  clientTarget?: string;
}): ModuleId[] {
  const recommended = new Set<ModuleId>(DEFAULT_MODULES);

  if (config.projectType === "api" || config.projectType === "microservices") {
    recommended.add("api-design");
    recommended.add("logging");
    recommended.add("security");
  }
  if (config.projectType === "webapp") {
    recommended.add("accessibility");
    recommended.add("performance");
  }
  if (config.projectType === "library") {
    recommended.add("documentation");
  }
  if (isIndustrialProject(config.projectType)) {
    recommended.add("industrial");
    recommended.add("security");
    recommended.add("logging");
    recommended.add("documentation");
    recommended.add("ci-cd");
  }

  if (config.database && config.database !== "none") {
    recommended.add("database");
  }
  if (config.infrastructure && config.infrastructure !== "none") {
    recommended.add("ci-cd");
  }

  if (config.clientTarget === "enterprise") {
    recommended.add("security");
    recommended.add("logging");
    recommended.add("documentation");
    recommended.add("ci-cd");
  }
  if (config.clientTarget === "open-source") {
    recommended.add("documentation");
    recommended.add("ci-cd");
  }

  return [...recommended];
}

export const LANGUAGE_TEST_FRAMEWORKS: Record<string, string[]> = {
  typescript: ["vitest", "jest"],
  javascript: ["vitest", "jest"],
  csharp: ["xunit"],
  python: ["pytest"],
  go: ["go-test"],
  rust: ["cargo-test"],
  java: ["junit"],
  kotlin: ["junit"],
  swift: [],
  php: [],
  ruby: [],
  c: [],
  cpp: [],
  ctrl: [],
  vbscript: [],
  "structured-text": [],
};
