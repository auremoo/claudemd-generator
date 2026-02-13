import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable("profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),

  // Configuration axes
  domain: text("domain").notNull(),
  projectType: text("project_type").notNull(),
  teamSize: text("team_size").notNull(),
  clientTarget: text("client_target").notNull(),

  // Tech stack
  language: text("language").notNull(),
  framework: text("framework").notNull(),
  databaseType: text("database_type").notNull(),
  infrastructure: text("infrastructure").notNull(),

  // Modules (JSON array)
  modules: text("modules").notNull(),

  // Module options (JSON object)
  moduleOptions: text("module_options").notNull(),

  // Inheritance
  baseProfileId: text("base_profile_id"),

  // Project metadata
  projectName: text("project_name"),
  projectDescription: text("project_description"),

  // Flags
  isBaseTemplate: integer("is_base_template", { mode: "boolean" }).default(false),

  // Tags for search (JSON array)
  tags: text("tags"),
});

export const customSections = sqliteTable("custom_sections", {
  id: text("id").primaryKey(),
  profileId: text("profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  position: text("position").notNull(),
  order: integer("order").default(0),
});

export const generationHistory = sqliteTable("generation_history", {
  id: text("id").primaryKey(),
  profileId: text("profile_id").references(() => profiles.id),
  generatedAt: text("generated_at").notNull(),
  exportFormat: text("export_format").notNull(),
  configSnapshot: text("config_snapshot").notNull(),
  outputHash: text("output_hash").notNull(),
});
