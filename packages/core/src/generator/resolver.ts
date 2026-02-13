import type { ModuleId } from "../config/types.js";
import type { TemplateRegistry } from "../templates/registry.js";

export class DependencyResolver {
  constructor(private registry: TemplateRegistry) {}

  /**
   * Resolves module dependencies via topological sort.
   * Auto-includes required modules not already selected.
   */
  resolve(selectedModules: ModuleId[]): ModuleId[] {
    const allModules = new Set<ModuleId>(selectedModules);

    // Expand dependencies
    let changed = true;
    while (changed) {
      changed = false;
      for (const moduleId of allModules) {
        const template = this.registry.getSectionById(moduleId);
        if (!template) continue;

        for (const depId of template.frontmatter.requires) {
          if (!allModules.has(depId as ModuleId)) {
            allModules.add(depId as ModuleId);
            changed = true;
          }
        }
      }
    }

    // Topological sort using Kahn's algorithm
    const graph = new Map<string, Set<string>>();
    const inDegree = new Map<string, number>();

    for (const moduleId of allModules) {
      if (!graph.has(moduleId)) graph.set(moduleId, new Set());
      if (!inDegree.has(moduleId)) inDegree.set(moduleId, 0);

      const template = this.registry.getSectionById(moduleId);
      if (!template) continue;

      for (const depId of template.frontmatter.requires) {
        if (!graph.has(depId)) graph.set(depId, new Set());
        if (!inDegree.has(depId)) inDegree.set(depId, 0);
        graph.get(depId)!.add(moduleId);
        inDegree.set(moduleId, (inDegree.get(moduleId) ?? 0) + 1);
      }
    }

    const queue: string[] = [];
    for (const [node, degree] of inDegree) {
      if (degree === 0) queue.push(node);
    }

    const sorted: ModuleId[] = [];
    while (queue.length > 0) {
      const node = queue.shift()!;
      sorted.push(node as ModuleId);

      for (const neighbor of graph.get(node) ?? []) {
        const newDegree = (inDegree.get(neighbor) ?? 0) - 1;
        inDegree.set(neighbor, newDegree);
        if (newDegree === 0) queue.push(neighbor);
      }
    }

    if (sorted.length !== allModules.size) {
      throw new Error(
        "Circular dependency detected between modules: " +
          [...allModules].filter((m) => !sorted.includes(m)).join(", "),
      );
    }

    return sorted;
  }
}
