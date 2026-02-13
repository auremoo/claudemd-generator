import { GenerationConfigSchema } from "./config/schema.js";
import type { GenerationConfig } from "./config/types.js";
import { TemplateRegistry } from "./templates/registry.js";
import { SectionAssembler } from "./generator/assembler.js";
import type { AssemblyResult } from "./generator/assembler.js";

let cachedRegistry: TemplateRegistry | null = null;

export async function generateMarkdown(
  config: GenerationConfig,
  templatesDir?: string,
): Promise<AssemblyResult> {
  // Validate config
  const validated = GenerationConfigSchema.parse(config);

  // Initialize registry (cached for performance)
  if (!cachedRegistry) {
    cachedRegistry = new TemplateRegistry(templatesDir);
    await cachedRegistry.initialize();
  }

  // Assemble
  const assembler = new SectionAssembler(cachedRegistry);
  return assembler.assemble(validated);
}

/**
 * Resets the cached template registry.
 * Useful for testing or when templates change.
 */
export function resetRegistry(): void {
  cachedRegistry = null;
}
