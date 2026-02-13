import * as p from "@clack/prompts";
import {
  MODULE_LABELS,
  MODULE_DESCRIPTIONS,
  getRecommendedModules,
} from "@claudemd-gen/core";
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
  "industrial",
];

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
