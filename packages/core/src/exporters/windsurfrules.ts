import type { Exporter } from "./types.js";
import type { RenderedSection } from "../templates/types.js";
import type { GenerationConfig } from "../config/types.js";

export class WindsurfRulesExporter implements Exporter {
  formatId = "windsurfrules";
  formatName = "Windsurf Rules";
  fileName = ".windsurfrules";

  transform(sections: RenderedSection[], config: GenerationConfig): string {
    const parts: string[] = [];

    // Windsurf rules format
    parts.push(`# Windsurf Rules`);
    parts.push("");
    parts.push(`Project type: ${config.projectType}`);
    parts.push(`Language: ${config.language}`);
    if (config.framework !== "none") parts.push(`Framework: ${config.framework}`);
    if (config.database !== "none") parts.push(`Database: ${config.database}`);
    parts.push("");

    if (config.projectDescription) {
      parts.push(config.projectDescription);
      parts.push("");
    }

    // Add all sections
    for (const section of sections) {
      if (section.content.trim()) {
        parts.push(section.content);
        parts.push("");
      }
    }

    return parts.join("\n");
  }
}
