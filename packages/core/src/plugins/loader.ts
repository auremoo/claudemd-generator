import { existsSync } from "fs";
import { join } from "path";
import { glob } from "glob";
import { getDbDir } from "../profiles/db.js";
import type { ClaudemdPlugin } from "./types.js";
import { PluginManager } from "./manager.js";

/**
 * Load plugins from the user's plugin directory (~/.claudemd-gen/plugins/).
 * Each plugin is a .js or .mjs file that default-exports a ClaudemdPlugin object.
 */
export async function loadPluginsFromDirectory(
  manager: PluginManager,
  pluginsDir?: string,
): Promise<void> {
  const dir = pluginsDir ?? join(getDbDir(), "plugins");

  if (!existsSync(dir)) return;

  const files = await glob("*.{js,mjs}", { cwd: dir });

  for (const file of files) {
    try {
      const fullPath = join(dir, file);
      const module = await import(fullPath);
      const plugin: ClaudemdPlugin = module.default ?? module;

      if (plugin.name && plugin.version) {
        manager.register(plugin);
      }
    } catch (error) {
      console.warn(`Failed to load plugin from ${file}:`, error);
    }
  }
}
