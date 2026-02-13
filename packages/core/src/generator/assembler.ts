import type { GenerationConfig } from "../config/types.js";
import type { RenderedSection } from "../templates/types.js";
import { TemplateRegistry } from "../templates/registry.js";
import { TemplateRenderer } from "./renderer.js";
import { DependencyResolver } from "./resolver.js";
import { orderSections } from "./ordering.js";

export interface AssemblyResult {
  markdown: string;
  sections: RenderedSection[];
  metadata: {
    generatedAt: string;
    moduleCount: number;
    templateVersion: string;
  };
}

export class SectionAssembler {
  private renderer: TemplateRenderer;
  private resolver: DependencyResolver;

  constructor(private registry: TemplateRegistry) {
    this.renderer = new TemplateRenderer();
    this.resolver = new DependencyResolver(registry);
  }

  async assemble(config: GenerationConfig): Promise<AssemblyResult> {
    // 1. Resolve module dependencies (topological sort)
    const resolvedModules = this.resolver.resolve(config.modules);

    // 2. Load template files for each module
    const templates = this.registry.getSectionsForModules(resolvedModules);

    // 3. Build the rendering context from config
    const context = this.renderer.buildContext(config);

    // 4. Render each section with Handlebars
    const rendered = templates.map((tpl) => this.renderer.render(tpl, context));

    // 5. Filter out empty sections (all conditionals evaluated to nothing)
    const nonEmpty = rendered.filter((s) => s.content.trim().length > 0);

    // 6. Order sections and inject custom sections
    const ordered = orderSections(nonEmpty, config.customSections);

    // 7. Assemble final markdown
    const markdown = this.assembleMarkdown(ordered, config);

    return {
      markdown,
      sections: [
        ...ordered.beforeModules,
        ...ordered.moduleSections,
        ...ordered.afterModules,
        ...ordered.endSections,
      ],
      metadata: {
        generatedAt: new Date().toISOString(),
        moduleCount: resolvedModules.length,
        templateVersion: "1.0.0",
      },
    };
  }

  private assembleMarkdown(
    ordered: ReturnType<typeof orderSections>,
    config: GenerationConfig,
  ): string {
    const parts: string[] = [];

    // Header
    parts.push(this.buildHeader(config));

    // Table of Contents (optional)
    if (config.outputOptions.includeTableOfContents) {
      const allSections = [
        ...ordered.beforeModules,
        ...ordered.moduleSections,
        ...ordered.afterModules,
        ...ordered.endSections,
      ];
      parts.push(this.buildTableOfContents(allSections));
    }

    // Before-modules custom sections
    for (const section of ordered.beforeModules) {
      parts.push(section.content);
    }

    // Module sections
    for (const section of ordered.moduleSections) {
      parts.push(section.content);
    }

    // After-modules custom sections
    for (const section of ordered.afterModules) {
      parts.push(section.content);
    }

    // End custom sections
    for (const section of ordered.endSections) {
      parts.push(section.content);
    }

    // Footer
    parts.push(this.buildFooter(config));

    return parts.filter((p) => p.trim().length > 0).join("\n\n---\n\n");
  }

  private buildHeader(config: GenerationConfig): string {
    const lines: string[] = [];
    const title = config.projectName
      ? `# ${config.projectName} — Project Instructions`
      : "# Project Instructions";
    lines.push(title);
    lines.push("");

    if (config.projectDescription) {
      lines.push(`> ${config.projectDescription}`);
      lines.push("");
    }

    const opts = config.outputOptions;

    if (opts.includeVersion) {
      lines.push(`**Version**: 1.0.0`);
    }
    if (opts.includeGeneratedDate) {
      lines.push(`**Generated**: ${new Date().toISOString().split("T")[0]}`);
    }
    if (opts.updatePolicy && opts.updatePolicy !== "none") {
      const policyLabels: Record<string, string> = {
        manual: "Manual — update this file when project conventions change",
        "on-change": "On Change — regenerate when stack or config evolves",
        scheduled: "Scheduled — review and regenerate periodically",
      };
      lines.push(`**Update Policy**: ${policyLabels[opts.updatePolicy] ?? opts.updatePolicy}`);
    }

    lines.push("");

    const stackParts: string[] = [config.language];
    if (config.framework !== "none") stackParts.push(config.framework);
    if (config.database !== "none") stackParts.push(config.database);
    if (config.infrastructure !== "none") stackParts.push(config.infrastructure);

    lines.push(`**Stack**: ${stackParts.join(" / ")}`);
    lines.push(`**Type**: ${config.projectType} | **Team**: ${config.teamSize} | **Target**: ${config.clientTarget}`);

    return lines.join("\n");
  }

  private buildTableOfContents(sections: RenderedSection[]): string {
    const lines: string[] = [];
    lines.push("## Table of Contents");
    lines.push("");
    for (const section of sections) {
      const anchor = section.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      lines.push(`- [${section.name}](#${anchor})`);
    }
    return lines.join("\n");
  }

  private buildFooter(config: GenerationConfig): string {
    const lines: string[] = [];
    lines.push("## Meta");
    lines.push("");
    lines.push(`_Generated by claudemd-gen v1.0.0_`);
    lines.push(`_Modules: ${config.modules.join(", ")}_`);

    if (config.outputOptions.changelogInFile) {
      lines.push("");
      lines.push("### Changelog");
      lines.push("");
      lines.push(`- **1.0.0** (${new Date().toISOString().split("T")[0]}) — Initial generation`);
    }

    return lines.join("\n");
  }
}
