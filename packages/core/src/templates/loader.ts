import matter from "gray-matter";
import { readFile } from "fs/promises";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { glob } from "glob";
import { parse as parseYaml } from "yaml";
import { TemplateFrontmatterSchema } from "./types.js";
import type { ParsedTemplate, StackPreset, DomainPreset } from "./types.js";

// Resolve from built file (dist/index.js) — 3 levels up to monorepo root
const __curdir = dirname(fileURLToPath(import.meta.url));
const DEFAULT_TEMPLATES_DIR = resolve(__curdir, "../../../templates");

export class TemplateLoader {
  private templatesDir: string;

  constructor(templatesDir?: string) {
    this.templatesDir = templatesDir ?? DEFAULT_TEMPLATES_DIR;
  }

  async loadAllSections(): Promise<ParsedTemplate[]> {
    const sectionsDir = join(this.templatesDir, "sections");
    const files = await glob("**/*.md", { cwd: sectionsDir });
    return Promise.all(files.map((f) => this.loadSection(join(sectionsDir, f))));
  }

  async loadSection(filePath: string): Promise<ParsedTemplate> {
    const raw = await readFile(filePath, "utf-8");
    const { data, content } = matter(raw);
    const frontmatter = TemplateFrontmatterSchema.parse(data);
    return { frontmatter, content: content.trim(), filePath };
  }

  async loadStackPreset(id: string): Promise<StackPreset | null> {
    try {
      const filePath = join(this.templatesDir, "stacks", `${id}.yaml`);
      const raw = await readFile(filePath, "utf-8");
      return parseYaml(raw) as StackPreset;
    } catch {
      return null;
    }
  }

  async loadDomainPreset(id: string): Promise<DomainPreset | null> {
    try {
      const filePath = join(this.templatesDir, "domains", `${id}.yaml`);
      const raw = await readFile(filePath, "utf-8");
      return parseYaml(raw) as DomainPreset;
    } catch {
      return null;
    }
  }

  async loadAllStackPresets(): Promise<StackPreset[]> {
    const dir = join(this.templatesDir, "stacks");
    const files = await glob("*.yaml", { cwd: dir });
    const results: StackPreset[] = [];
    for (const f of files) {
      const raw = await readFile(join(dir, f), "utf-8");
      results.push(parseYaml(raw) as StackPreset);
    }
    return results;
  }

  async loadAllDomainPresets(): Promise<DomainPreset[]> {
    const dir = join(this.templatesDir, "domains");
    const files = await glob("*.yaml", { cwd: dir });
    const results: DomainPreset[] = [];
    for (const f of files) {
      const raw = await readFile(join(dir, f), "utf-8");
      results.push(parseYaml(raw) as DomainPreset);
    }
    return results;
  }

  async loadBaseTemplate(name: string): Promise<string | null> {
    try {
      const filePath = join(this.templatesDir, "base", `${name}.md`);
      const raw = await readFile(filePath, "utf-8");
      return raw.trim();
    } catch {
      return null;
    }
  }
}
