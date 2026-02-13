import type { TemplateFrontmatter } from "../templates/types.js";
import type { DetectionResult } from "../detector/types.js";
import type { Exporter } from "../exporters/types.js";

export interface ClaudemdPlugin {
  name: string;
  version: string;
  description?: string;

  /** Called when the plugin is registered */
  onRegister?(context: PluginContext): void | Promise<void>;

  /** Custom template sections provided by this plugin */
  templates?: PluginTemplate[];

  /** Custom Handlebars helpers */
  helpers?: Record<string, (...args: unknown[]) => unknown>;

  /** Additional detectors for auto-detection */
  detectors?: PluginDetector[];

  /** Additional export formats */
  exporters?: Exporter[];
}

export interface PluginTemplate {
  id: string;
  name: string;
  category: string;
  content: string;
  frontmatter: Partial<TemplateFrontmatter>;
}

export interface PluginDetector {
  name: string;
  detect(rootDir: string): Promise<Partial<DetectionResult>>;
}

export interface PluginContext {
  templatesDir: string;
  pluginsDir: string;
}
