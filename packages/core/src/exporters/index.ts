import { ClaudeMdExporter } from "./claude-md.js";
import { AgentsMdExporter } from "./agents-md.js";
import { CursorRulesExporter } from "./cursorrules.js";
import { WindsurfRulesExporter } from "./windsurfrules.js";
import type { Exporter } from "./types.js";

export type { Exporter } from "./types.js";
export { ClaudeMdExporter } from "./claude-md.js";
export { AgentsMdExporter } from "./agents-md.js";
export { CursorRulesExporter } from "./cursorrules.js";
export { WindsurfRulesExporter } from "./windsurfrules.js";

const exporters: Map<string, Exporter> = new Map();

function registerDefaults(): void {
  if (exporters.size > 0) return;
  const defaults: Exporter[] = [
    new ClaudeMdExporter(),
    new AgentsMdExporter(),
    new CursorRulesExporter(),
    new WindsurfRulesExporter(),
  ];
  for (const exp of defaults) {
    exporters.set(exp.formatId, exp);
  }
}

export function getExporter(formatId: string): Exporter | undefined {
  registerDefaults();
  return exporters.get(formatId);
}

export function getAllExporters(): Exporter[] {
  registerDefaults();
  return [...exporters.values()];
}

export function registerExporter(exporter: Exporter): void {
  registerDefaults();
  exporters.set(exporter.formatId, exporter);
}
