---
id: header
name: Header
version: "1.0.0"
---
# Project Instructions

{{#if projectDescription}}
> {{projectDescription}}
{{/if}}

**Stack**: {{language}}{{#if (neq framework "none")}} / {{framework}}{{/if}}{{#if (neq database "none")}} / {{database}}{{/if}}{{#if (neq infrastructure "none")}} / {{infrastructure}}{{/if}}
**Type**: {{projectType}} | **Team**: {{teamSize}} | **Target**: {{clientTarget}}
{{#if projectName}}
**Project**: {{projectName}}
{{/if}}
