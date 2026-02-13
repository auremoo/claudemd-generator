import type { RenderedSection } from "../templates/types.js";
import type { CustomSection } from "../config/types.js";

export interface OrderedContent {
  beforeModules: RenderedSection[];
  moduleSections: RenderedSection[];
  afterModules: RenderedSection[];
  endSections: RenderedSection[];
}

/**
 * Orders rendered sections by their `order` field and injects custom sections
 * at the specified positions.
 */
export function orderSections(
  sections: RenderedSection[],
  customSections: CustomSection[],
): OrderedContent {
  // Sort module sections by order
  const sorted = [...sections].sort((a, b) => a.order - b.order);

  // Convert custom sections to RenderedSection format
  const customRendered: (RenderedSection & { position: string })[] = customSections.map(
    (cs, idx) => ({
      id: `custom-${idx}`,
      name: cs.title,
      category: "custom",
      content: `## ${cs.title}\n\n${cs.content}`,
      order: cs.order,
      position: cs.position,
    }),
  );

  const beforeModules = customRendered
    .filter((s) => s.position === "before-modules")
    .sort((a, b) => a.order - b.order);

  const afterModules = customRendered
    .filter((s) => s.position === "after-modules")
    .sort((a, b) => a.order - b.order);

  const endSections = customRendered
    .filter((s) => s.position === "end")
    .sort((a, b) => a.order - b.order);

  return {
    beforeModules,
    moduleSections: sorted,
    afterModules,
    endSections,
  };
}
