import * as p from "@clack/prompts";
import type { GenerationConfig } from "@claudemd-gen/core";

export async function promptProfileSave(
  _config: GenerationConfig,
): Promise<{ save: boolean; name?: string }> {
  const save = await p.confirm({
    message: "Save this configuration as a reusable profile?",
    initialValue: false,
  });

  if (p.isCancel(save) || !save) {
    return { save: false };
  }

  const name = await p.text({
    message: "Profile name:",
    placeholder: "my-project-stack",
    validate: (val) => {
      if (!val.trim()) return "Name is required";
      if (val.length > 50) return "Name must be under 50 characters";
      if (!/^[a-zA-Z0-9_-]+$/.test(val)) return "Only letters, numbers, hyphens and underscores";
    },
  });

  if (p.isCancel(name)) {
    return { save: false };
  }

  return { save: true, name: name as string };
}

export async function promptProfileLoad(
  profiles: Array<{ id: string; name: string; description?: string }>,
): Promise<string | null> {
  if (profiles.length === 0) {
    return null;
  }

  const useProfile = await p.confirm({
    message: `Found ${profiles.length} saved profile(s). Load one?`,
    initialValue: false,
  });

  if (p.isCancel(useProfile) || !useProfile) {
    return null;
  }

  const selected = await p.select({
    message: "Select a profile:",
    options: profiles.map((prof) => ({
      value: prof.id,
      label: prof.name,
      hint: prof.description,
    })),
  });

  if (p.isCancel(selected)) {
    return null;
  }

  return selected as string;
}
