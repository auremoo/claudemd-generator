import type { Exporter } from "./types.js";
import type { RenderedSection } from "../templates/types.js";
import type { GenerationConfig } from "../config/types.js";

export class CursorRulesExporter implements Exporter {
  formatId = "cursorrules";
  formatName = "Cursor Rules";
  fileName = ".cursorrules";

  transform(sections: RenderedSection[], config: GenerationConfig): string {
    const parts: string[] = [];

    // Cursor Rules format: plain markdown
    parts.push(`You are working on a ${config.language} project.`);
    parts.push("");

    if (config.projectDescription) {
      parts.push(`Project: ${config.projectDescription}`);
      parts.push("");
    }

    const stackParts: string[] = [config.language];
    if (config.framework !== "none") stackParts.push(config.framework);
    if (config.database !== "none") stackParts.push(config.database);

    parts.push(`Tech stack: ${stackParts.join(", ")}`);
    parts.push("");

    // Add all sections as-is
    for (const section of sections) {
      if (section.content.trim()) {
        parts.push(section.content);
        parts.push("");
      }
    }

    return parts.join("\n");
  }
}
