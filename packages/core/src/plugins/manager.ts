import type { ClaudemdPlugin, PluginTemplate, PluginDetector } from "./types.js";
import type { Exporter } from "../exporters/types.js";

export class PluginManager {
  private plugins: Map<string, ClaudemdPlugin> = new Map();

  register(plugin: ClaudemdPlugin): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin "${plugin.name}" is already registered`);
    }
    this.plugins.set(plugin.name, plugin);
  }

  unregister(name: string): void {
    this.plugins.delete(name);
  }

  getPlugin(name: string): ClaudemdPlugin | undefined {
    return this.plugins.get(name);
  }

  getAllPlugins(): ClaudemdPlugin[] {
    return [...this.plugins.values()];
  }

  getTemplates(): PluginTemplate[] {
    return this.getAllPlugins().flatMap((p) => p.templates ?? []);
  }

  getHelpers(): Record<string, (...args: unknown[]) => unknown> {
    return this.getAllPlugins().reduce(
      (acc, p) => ({
        ...acc,
        ...(p.helpers ?? {}),
      }),
      {} as Record<string, (...args: unknown[]) => unknown>,
    );
  }

  getDetectors(): PluginDetector[] {
    return this.getAllPlugins().flatMap((p) => p.detectors ?? []);
  }

  getExporters(): Exporter[] {
    return this.getAllPlugins().flatMap((p) => p.exporters ?? []);
  }
}
