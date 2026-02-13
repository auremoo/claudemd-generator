import Handlebars from "handlebars";
import { registerCustomHelpers } from "../templates/helpers.js";
import type { ParsedTemplate, RenderedSection } from "../templates/types.js";
import type { GenerationConfig } from "../config/types.js";

export interface TemplateContext extends Record<string, unknown> {
  domain: string;
  projectType: string;
  teamSize: string;
  clientTarget: string;
  language: string;
  framework: string;
  database: string;
  infrastructure: string;
  modules: string[];
  projectName?: string;
  projectDescription?: string;
  // Computed flags
  isEnterprise: boolean;
  isOpenSource: boolean;
  isSolo: boolean;
  isLargeTeam: boolean;
  hasDocker: boolean;
  hasCI: boolean;
}

export class TemplateRenderer {
  private hbs: typeof Handlebars;

  constructor() {
    this.hbs = Handlebars.create();
    registerCustomHelpers(this.hbs);
  }

  buildContext(config: GenerationConfig): TemplateContext {
    const base: TemplateContext = {
      domain: config.domain,
      projectType: config.projectType,
      teamSize: config.teamSize,
      clientTarget: config.clientTarget,
      language: config.language,
      framework: config.framework,
      database: config.database,
      infrastructure: config.infrastructure,
      modules: config.modules,
      projectName: config.projectName,
      projectDescription: config.projectDescription,
      // Computed flags
      isEnterprise: config.clientTarget === "enterprise",
      isOpenSource: config.clientTarget === "open-source",
      isSolo: config.teamSize === "solo",
      isLargeTeam: config.teamSize === "large",
      hasDocker:
        config.infrastructure === "docker" || config.infrastructure === "kubernetes",
      hasCI: config.modules.includes("ci-cd"),
    };

    // Spread all module options into context (e.g., context.git.branchingStrategy)
    // Hyphenated keys are also available as camelCase (e.g., "ci-cd" → "ciCd")
    if (config.moduleOptions) {
      for (const [key, value] of Object.entries(config.moduleOptions)) {
        if (value !== undefined) {
          base[key] = value;
          // Add camelCase alias for hyphenated keys (Handlebars can't parse hyphens)
          if (key.includes("-")) {
            const camelKey = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
            base[camelKey] = value;
          }
        }
      }
    }

    return base;
  }

  render(template: ParsedTemplate, context: TemplateContext): RenderedSection {
    const compiled = this.hbs.compile(template.content, { noEscape: true });
    const rendered = compiled(context);

    return {
      id: template.frontmatter.id,
      name: template.frontmatter.name,
      category: template.frontmatter.category,
      content: rendered.trim(),
      order: template.frontmatter.order,
    };
  }

  renderString(template: string, context: TemplateContext): string {
    const compiled = this.hbs.compile(template, { noEscape: true });
    return compiled(context).trim();
  }
}
