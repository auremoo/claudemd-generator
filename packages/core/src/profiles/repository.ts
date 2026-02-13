import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { profiles, customSections, generationHistory } from "./schema.js";
import type { ProfileDb } from "./db.js";
import type { GenerationConfig, CustomSection } from "../config/types.js";

export interface ProfileSummary {
  id: string;
  name: string;
  description: string | null;
  language: string;
  framework: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileCreateInput {
  name: string;
  description?: string;
  config: GenerationConfig;
  tags?: string[];
  isBaseTemplate?: boolean;
}

export class ProfileRepository {
  constructor(private db: ProfileDb) {}

  create(input: ProfileCreateInput): string {
    const id = randomUUID();
    const now = new Date().toISOString();

    this.db.insert(profiles).values({
      id,
      name: input.name,
      description: input.description ?? null,
      createdAt: now,
      updatedAt: now,
      domain: input.config.domain,
      projectType: input.config.projectType,
      teamSize: input.config.teamSize,
      clientTarget: input.config.clientTarget,
      language: input.config.language,
      framework: input.config.framework,
      databaseType: input.config.database,
      infrastructure: input.config.infrastructure,
      modules: JSON.stringify(input.config.modules),
      moduleOptions: JSON.stringify(input.config.moduleOptions),
      baseProfileId: input.config.baseProfileId ?? null,
      projectName: input.config.projectName ?? null,
      projectDescription: input.config.projectDescription ?? null,
      isBaseTemplate: input.isBaseTemplate ?? false,
      tags: input.tags ? JSON.stringify(input.tags) : null,
    }).run();

    // Insert custom sections
    for (const section of input.config.customSections ?? []) {
      this.db.insert(customSections).values({
        id: randomUUID(),
        profileId: id,
        title: section.title,
        content: section.content,
        position: section.position,
        order: section.order,
      }).run();
    }

    return id;
  }

  getById(id: string): GenerationConfig | null {
    const row = this.db.select().from(profiles).where(eq(profiles.id, id)).get();
    if (!row) return null;
    return this.rowToConfig(row);
  }

  getByName(name: string): GenerationConfig | null {
    const row = this.db.select().from(profiles).where(eq(profiles.name, name)).get();
    if (!row) return null;
    return this.rowToConfig(row);
  }

  list(): ProfileSummary[] {
    const rows = this.db.select().from(profiles).all();
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      language: row.language,
      framework: row.framework,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  update(id: string, config: Partial<GenerationConfig>): void {
    const now = new Date().toISOString();
    const updates: Record<string, unknown> = { updatedAt: now };

    if (config.domain) updates.domain = config.domain;
    if (config.projectType) updates.projectType = config.projectType;
    if (config.teamSize) updates.teamSize = config.teamSize;
    if (config.clientTarget) updates.clientTarget = config.clientTarget;
    if (config.language) updates.language = config.language;
    if (config.framework) updates.framework = config.framework;
    if (config.database) updates.databaseType = config.database;
    if (config.infrastructure) updates.infrastructure = config.infrastructure;
    if (config.modules) updates.modules = JSON.stringify(config.modules);
    if (config.moduleOptions) updates.moduleOptions = JSON.stringify(config.moduleOptions);
    if (config.projectName !== undefined) updates.projectName = config.projectName;
    if (config.projectDescription !== undefined) updates.projectDescription = config.projectDescription;

    this.db.update(profiles).set(updates).where(eq(profiles.id, id)).run();
  }

  delete(id: string): void {
    this.db.delete(profiles).where(eq(profiles.id, id)).run();
  }

  duplicate(id: string, newName: string): string {
    const original = this.getById(id);
    if (!original) throw new Error(`Profile ${id} not found`);

    return this.create({
      name: newName,
      config: original,
    });
  }

  /**
   * Resolve a profile with its base template applied (inheritance).
   * The profile's values override the base template.
   */
  resolveWithBase(id: string): GenerationConfig | null {
    const profile = this.getById(id);
    if (!profile) return null;
    if (!profile.baseProfileId) return profile;

    const base = this.getById(profile.baseProfileId);
    if (!base) return profile;

    return this.deepMerge(base, profile);
  }

  addToHistory(profileId: string | null, format: string, config: GenerationConfig, hash: string): void {
    this.db.insert(generationHistory).values({
      id: randomUUID(),
      profileId: profileId,
      generatedAt: new Date().toISOString(),
      exportFormat: format,
      configSnapshot: JSON.stringify(config),
      outputHash: hash,
    }).run();
  }

  private rowToConfig(row: typeof profiles.$inferSelect): GenerationConfig {
    const sections = this.db
      .select()
      .from(customSections)
      .where(eq(customSections.profileId, row.id))
      .all();

    return {
      domain: row.domain as GenerationConfig["domain"],
      projectType: row.projectType as GenerationConfig["projectType"],
      teamSize: row.teamSize as GenerationConfig["teamSize"],
      clientTarget: row.clientTarget as GenerationConfig["clientTarget"],
      language: row.language as GenerationConfig["language"],
      framework: row.framework as GenerationConfig["framework"],
      database: row.databaseType as GenerationConfig["database"],
      infrastructure: row.infrastructure as GenerationConfig["infrastructure"],
      modules: JSON.parse(row.modules),
      moduleOptions: JSON.parse(row.moduleOptions),
      customSections: sections.map((s) => ({
        title: s.title,
        content: s.content,
        position: s.position as CustomSection["position"],
        order: s.order ?? 0,
      })),
      projectName: row.projectName ?? undefined,
      projectDescription: row.projectDescription ?? undefined,
      outputOptions: {
        includeVersion: true,
        includeGeneratedDate: true,
        includeTableOfContents: false,
        updatePolicy: "manual" as const,
        changelogInFile: false,
      },
      baseProfileId: row.baseProfileId ?? undefined,
    };
  }

  private deepMerge(base: GenerationConfig, override: GenerationConfig): GenerationConfig {
    return {
      ...base,
      ...override,
      moduleOptions: {
        ...base.moduleOptions,
        ...override.moduleOptions,
      },
      modules: [...new Set([...base.modules, ...override.modules])],
      customSections: [
        ...(base.customSections ?? []),
        ...(override.customSections ?? []),
      ],
    };
  }
}
