import type { ParsedTemplate, StackPreset, DomainPreset } from "./types.js";
import type { ModuleId } from "../config/types.js";
import { TemplateLoader } from "./loader.js";

export class TemplateRegistry {
  private sections: Map<string, ParsedTemplate> = new Map();
  private stackPresets: Map<string, StackPreset> = new Map();
  private domainPresets: Map<string, DomainPreset> = new Map();
  private loader: TemplateLoader;

  constructor(templatesDir?: string) {
    this.loader = new TemplateLoader(templatesDir);
  }

  async initialize(): Promise<void> {
    const [sections, stacks, domains] = await Promise.all([
      this.loader.loadAllSections(),
      this.loader.loadAllStackPresets(),
      this.loader.loadAllDomainPresets(),
    ]);

    for (const section of sections) {
      this.sections.set(section.frontmatter.id, section);
    }
    for (const stack of stacks) {
      this.stackPresets.set(stack.id, stack);
    }
    for (const domain of domains) {
      this.domainPresets.set(domain.id, domain);
    }
  }

  getSectionById(id: string): ParsedTemplate | undefined {
    return this.sections.get(id);
  }

  getSectionsForModules(moduleIds: ModuleId[]): ParsedTemplate[] {
    return moduleIds
      .map((id) => this.sections.get(id))
      .filter((t): t is ParsedTemplate => t !== undefined);
  }

  getCompatibleSections(language: string, framework: string): ParsedTemplate[] {
    return [...this.sections.values()].filter((tpl) => {
      const c = tpl.frontmatter.compatibleWith;
      if (c === "all") return true;
      return c.includes(language) || c.includes(framework);
    });
  }

  getAllSections(): ParsedTemplate[] {
    return [...this.sections.values()];
  }

  getStackPreset(id: string): StackPreset | undefined {
    return this.stackPresets.get(id);
  }

  getDomainPreset(id: string): DomainPreset | undefined {
    return this.domainPresets.get(id);
  }

  getAllStackPresets(): StackPreset[] {
    return [...this.stackPresets.values()];
  }

  getAllDomainPresets(): DomainPreset[] {
    return [...this.domainPresets.values()];
  }
}
