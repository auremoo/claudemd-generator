import * as p from "@clack/prompts";
import { MODULE_LABELS, MODULE_DESCRIPTIONS, DEFAULT_MODULES } from "@claudemd-gen/core";
import type { GenerationConfig, ModuleId } from "@claudemd-gen/core";

const ALL_MODULES: ModuleId[] = [
  "git",
  "testing",
  "code-style",
  "documentation",
  "ci-cd",
  "security",
  "api-design",
  "database",
  "logging",
  "performance",
  "accessibility",
  "i18n",
  "error-handling",
  "dependencies",
];

export function getRecommendedModules(config: Partial<GenerationConfig>): ModuleId[] {
  const recommended = new Set<ModuleId>(DEFAULT_MODULES);

  // Add based on project type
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

  // Add based on database
  if (config.database && config.database !== "none") {
    recommended.add("database");
  }

  // Add based on infrastructure
  if (config.infrastructure && config.infrastructure !== "none") {
    recommended.add("ci-cd");
  }

  // Add based on client target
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

export async function promptModules(
  config: Partial<GenerationConfig>,
): Promise<ModuleId[]> {
  const recommended = getRecommendedModules(config);

  const selected = await p.multiselect({
    message: "Select modules to include (space to toggle):",
    initialValues: recommended,
    options: ALL_MODULES.map((id) => ({
      value: id,
      label: MODULE_LABELS[id],
      hint: MODULE_DESCRIPTIONS[id],
    })),
    required: true,
  });

  if (p.isCancel(selected)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  return selected as ModuleId[];
}
