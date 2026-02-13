import { z } from "zod";

export const TemplateFrontmatterSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(["workflow", "quality", "architecture", "operations", "standards"]),
  order: z.number().default(50),
  requires: z.array(z.string()).default([]),
  compatibleWith: z.union([z.array(z.string()), z.literal("all")]).default("all"),
  incompatibleWith: z.array(z.string()).default([]),
  version: z.string().default("1.0.0"),
  variables: z
    .array(
      z.object({
        name: z.string(),
        type: z.enum(["string", "enum", "boolean", "number"]),
        enumValues: z.array(z.string()).optional(),
        default: z.unknown().optional(),
        description: z.string(),
      }),
    )
    .default([]),
});

export type TemplateFrontmatter = z.infer<typeof TemplateFrontmatterSchema>;

export interface ParsedTemplate {
  frontmatter: TemplateFrontmatter;
  content: string;
  filePath: string;
}

export interface RenderedSection {
  id: string;
  name: string;
  category: string;
  content: string;
  order: number;
}

export interface StackPreset {
  id: string;
  name: string;
  description: string;
  stack: {
    language: string;
    framework: string;
    database: string;
    infrastructure: string;
  };
  recommendedModules: string[];
  defaultOptions: Record<string, Record<string, unknown>>;
}

export interface DomainPreset {
  id: string;
  name: string;
  description: string;
  additionalModules: string[];
  enforcedOptions: Record<string, Record<string, unknown>>;
  additionalSections: Array<{
    title: string;
    content: string;
    position: string;
  }>;
}
