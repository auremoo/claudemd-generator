import type { z } from "zod";
import type {
  GenerationConfigSchema,
  ModuleIdSchema,
  BusinessDomainSchema,
  ProjectTypeSchema,
  TeamSizeSchema,
  ClientTargetSchema,
  LanguageSchema,
  FrameworkSchema,
  DatabaseSchema,
  InfrastructureSchema,
  ModuleOptionsSchema,
  CustomSectionSchema,
  GitOptionsSchema,
  TestingOptionsSchema,
  DocumentationOptionsSchema,
  CiCdOptionsSchema,
  SecurityOptionsSchema,
  CodeStyleOptionsSchema,
  ApiDesignOptionsSchema,
  DatabaseOptionsSchema,
  LoggingOptionsSchema,
  PerformanceOptionsSchema,
  AccessibilityOptionsSchema,
  I18nOptionsSchema,
  ErrorHandlingOptionsSchema,
  DependenciesOptionsSchema,
} from "./schema.js";

export type GenerationConfig = z.infer<typeof GenerationConfigSchema>;
export type ModuleId = z.infer<typeof ModuleIdSchema>;
export type BusinessDomain = z.infer<typeof BusinessDomainSchema>;
export type ProjectType = z.infer<typeof ProjectTypeSchema>;
export type TeamSize = z.infer<typeof TeamSizeSchema>;
export type ClientTarget = z.infer<typeof ClientTargetSchema>;
export type Language = z.infer<typeof LanguageSchema>;
export type Framework = z.infer<typeof FrameworkSchema>;
export type Database = z.infer<typeof DatabaseSchema>;
export type Infrastructure = z.infer<typeof InfrastructureSchema>;
export type ModuleOptions = z.infer<typeof ModuleOptionsSchema>;
export type CustomSection = z.infer<typeof CustomSectionSchema>;

export type GitOptions = z.infer<typeof GitOptionsSchema>;
export type TestingOptions = z.infer<typeof TestingOptionsSchema>;
export type DocumentationOptions = z.infer<typeof DocumentationOptionsSchema>;
export type CiCdOptions = z.infer<typeof CiCdOptionsSchema>;
export type SecurityOptions = z.infer<typeof SecurityOptionsSchema>;
export type CodeStyleOptions = z.infer<typeof CodeStyleOptionsSchema>;
export type ApiDesignOptions = z.infer<typeof ApiDesignOptionsSchema>;
export type DatabaseOptions = z.infer<typeof DatabaseOptionsSchema>;
export type LoggingOptions = z.infer<typeof LoggingOptionsSchema>;
export type PerformanceOptions = z.infer<typeof PerformanceOptionsSchema>;
export type AccessibilityOptions = z.infer<typeof AccessibilityOptionsSchema>;
export type I18nOptions = z.infer<typeof I18nOptionsSchema>;
export type ErrorHandlingOptions = z.infer<typeof ErrorHandlingOptionsSchema>;
export type DependenciesOptions = z.infer<typeof DependenciesOptionsSchema>;
