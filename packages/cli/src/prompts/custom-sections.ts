import * as p from "@clack/prompts";
import type { CustomSection } from "@claudemd-gen/core";

export async function promptCustomSections(): Promise<CustomSection[]> {
  const sections: CustomSection[] = [];

  const addCustom = await p.confirm({
    message: "Add custom sections to your CLAUDE.md?",
    initialValue: false,
  });

  if (p.isCancel(addCustom) || !addCustom) {
    return sections;
  }

  let addMore = true;
  while (addMore) {
    const section = await p.group({
      title: () =>
        p.text({
          message: "Section title:",
          placeholder: "My Custom Section",
          validate: (val) => {
            if (!val.trim()) return "Title is required";
          },
        }),
      content: () =>
        p.text({
          message: "Section content (markdown):",
          placeholder: "Enter your markdown content here...",
          validate: (val) => {
            if (!val.trim()) return "Content is required";
          },
        }),
      position: () =>
        p.select({
          message: "Where should this section appear?",
          initialValue: "after-modules",
          options: [
            { value: "before-modules", label: "Before modules" },
            { value: "after-modules", label: "After modules" },
            { value: "end", label: "At the end" },
          ],
        }),
    });

    if (p.isCancel(section)) break;

    sections.push({
      title: section.title as string,
      content: section.content as string,
      position: section.position as "before-modules" | "after-modules" | "end",
      order: sections.length,
    });

    p.log.success(`Added section: "${section.title}"`);

    const cont = await p.confirm({
      message: "Add another custom section?",
      initialValue: false,
    });

    if (p.isCancel(cont) || !cont) {
      addMore = false;
    }
  }

  return sections;
}
