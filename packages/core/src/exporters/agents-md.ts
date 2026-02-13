import type { Exporter } from "./types.js";
import type { RenderedSection } from "../templates/types.js";
import type { GenerationConfig } from "../config/types.js";

export class AgentsMdExporter implements Exporter {
  formatId = "agents-md";
  formatName = "AGENTS.md";
  fileName = "AGENTS.md";

  transform(sections: RenderedSection[], config: GenerationConfig): string {
    const parts: string[] = [];

    // AGENTS.md format: vendor-neutral AI coding instructions
    parts.push("# AGENTS.md");
    parts.push("");
    parts.push(
      "> This file provides instructions for AI coding agents working on this project.",
    );
    parts.push("");

    if (config.projectDescription) {
      parts.push(`## Project Overview`);
      parts.push("");
      parts.push(config.projectDescription);
      parts.push("");
    }

    const stackParts: string[] = [config.language];
    if (config.framework !== "none") stackParts.push(config.framework);
    if (config.database !== "none") stackParts.push(config.database);

    parts.push(`## Tech Stack`);
    parts.push("");
    parts.push(`- **Language**: ${config.language}`);
    if (config.framework !== "none") parts.push(`- **Framework**: ${config.framework}`);
    if (config.database !== "none") parts.push(`- **Database**: ${config.database}`);
    if (config.infrastructure !== "none")
      parts.push(`- **Infrastructure**: ${config.infrastructure}`);
    parts.push("");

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
