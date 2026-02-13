---
id: documentation
name: Documentation Standards
category: standards
order: 25
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: docStyle
    type: enum
    enumValues: ["jsdoc", "tsdoc", "xmldoc", "docstring", "rustdoc", "godoc"]
    default: "tsdoc"
    description: "Code documentation comment style"
  - name: adr
    type: boolean
    default: false
    description: "Use Architecture Decision Records"
  - name: changelog
    type: boolean
    default: true
    description: "Maintain a changelog"
  - name: apiDocs
    type: boolean
    default: false
    description: "Generate API documentation"
---

## Documentation Standards

{{#if documentation}}
### Code Documentation

{{#if (eq documentation.docStyle "jsdoc")}}
**Style: JSDoc**

- Document all exported functions, classes, and constants with JSDoc comments
- Use `@param`, `@returns`, `@throws`, `@example` tags consistently
- Include type information in `@param` and `@returns` when not using TypeScript
- Write the first line as a concise summary (imperative mood: "Calculate...", "Fetch...", not "Calculates...")

```javascript
/**
 * Calculate the total price including tax for an array of cart items.
 *
 * @param {CartItem[]} items - The items in the shopping cart
 * @param {number} taxRate - Tax rate as a decimal (e.g., 0.08 for 8%)
 * @returns {number} The total price with tax applied
 * @throws {RangeError} If taxRate is negative
 *
 * @example
 * calculateTotal([{ price: 10, qty: 2 }], 0.08);
 * // => 21.6
 */
function calculateTotal(items, taxRate) { ... }
```

- Do not document the obvious — skip documentation for self-explanatory getters, trivial constructors, and standard overrides
- Keep `@example` blocks runnable and verifiable
{{/if}}

{{#if (eq documentation.docStyle "tsdoc")}}
**Style: TSDoc**

- Document all exported functions, interfaces, types, and classes with TSDoc comments
- Use `@param`, `@returns`, `@throws`, `@example`, `@remarks` tags
- Omit type annotations from doc comments — TypeScript's type system is the source of truth
- Write the first line as a concise summary (imperative mood)

```typescript
/**
 * Calculate the total price including tax for an array of cart items.
 *
 * @param items - The items in the shopping cart
 * @param taxRate - Tax rate as a decimal (e.g., 0.08 for 8%)
 * @returns The total price with tax applied
 * @throws {@link RangeError} If taxRate is negative
 *
 * @example
 * ```ts
 * calculateTotal([{ price: 10, qty: 2 }], 0.08);
 * // => 21.6
 * ```
 */
function calculateTotal(items: CartItem[], taxRate: number): number { ... }
```

- Use `@remarks` for extended explanations, caveats, and design rationale
- Use `@see` to link related functions or types
- Use `{@link TypeName}` for inline references to other documented symbols
{{/if}}

{{#if (eq documentation.docStyle "xmldoc")}}
**Style: XML Documentation Comments**

- Document all public types, methods, and properties with XML doc comments
- Use `<summary>`, `<param>`, `<returns>`, `<exception>`, `<example>`, `<remarks>` tags
- Write the `<summary>` as a concise single sentence (imperative mood)

```csharp
/// <summary>
/// Calculate the total price including tax for a collection of cart items.
/// </summary>
/// <param name="items">The items in the shopping cart.</param>
/// <param name="taxRate">Tax rate as a decimal (e.g., 0.08 for 8%).</param>
/// <returns>The total price with tax applied.</returns>
/// <exception cref="ArgumentOutOfRangeException">
/// Thrown when <paramref name="taxRate"/> is negative.
/// </exception>
/// <example>
/// <code>
/// var total = CalculateTotal(items, 0.08m);
/// </code>
/// </example>
public decimal CalculateTotal(IEnumerable<CartItem> items, decimal taxRate) { ... }
```

- Enable `<DocumentationFile>` in the project file to generate XML docs during build
- Treat documentation warnings as build errors (`<NoWarn>` should not suppress CS1591)
{{/if}}

{{#if (eq documentation.docStyle "docstring")}}
**Style: Python Docstrings (Google Style)**

- Document all public modules, classes, functions, and methods with docstrings
- Use Google-style docstring format for consistency and Sphinx compatibility
- Write the first line as a concise summary (imperative mood)

```python
def calculate_total(items: list[CartItem], tax_rate: float) -> float:
    """Calculate the total price including tax for a list of cart items.

    Args:
        items: The items in the shopping cart.
        tax_rate: Tax rate as a decimal (e.g., 0.08 for 8%).

    Returns:
        The total price with tax applied.

    Raises:
        ValueError: If tax_rate is negative.

    Example:
        >>> calculate_total([CartItem(price=10, qty=2)], 0.08)
        21.6
    """
```

- Include `Args`, `Returns`, `Raises`, and `Example` sections for non-trivial functions
- Use type hints in function signatures — do not duplicate types in docstrings
- Module-level docstrings should describe the module's purpose and public API
{{/if}}

{{#if (eq documentation.docStyle "rustdoc")}}
**Style: Rustdoc**

- Document all public items with `///` (outer doc comments) or `//!` (module-level)
- Write the first line as a concise summary; follow with extended description after a blank line
- Include `# Examples`, `# Panics`, `# Errors`, `# Safety` sections as applicable

````rust
/// Calculate the total price including tax for a slice of cart items.
///
/// Returns the sum of all item prices multiplied by their quantities,
/// with the specified tax rate applied.
///
/// # Arguments
///
/// * `items` - The items in the shopping cart
/// * `tax_rate` - Tax rate as a decimal (e.g., 0.08 for 8%)
///
/// # Errors
///
/// Returns [`CalculationError::NegativeRate`] if `tax_rate` is negative.
///
/// # Examples
///
/// ```
/// use mylib::calculate_total;
///
/// let items = vec![CartItem { price: 10.0, qty: 2 }];
/// let total = calculate_total(&items, 0.08)?;
/// assert_eq!(total, 21.6);
/// ```
pub fn calculate_total(items: &[CartItem], tax_rate: f64) -> Result<f64, CalculationError> { ... }
````

- Rustdoc examples are compiled and run as tests — keep them correct and up to date
- Use `#` in doc examples to hide setup lines from rendered output
- Use intra-doc links (`[`TypeName`]`) to reference other items
{{/if}}

{{#if (eq documentation.docStyle "godoc")}}
**Style: Godoc**

- Document all exported types, functions, methods, and package declarations
- Start the comment with the name of the thing being documented
- Use complete sentences with proper punctuation
- No special tags or formatting — Godoc uses plain text with conventions

```go
// CalculateTotal returns the total price including tax for a slice of cart items.
// It applies the given tax rate (as a decimal, e.g., 0.08 for 8%) to the sum
// of all item prices multiplied by their quantities.
//
// CalculateTotal returns an error if taxRate is negative.
func CalculateTotal(items []CartItem, taxRate float64) (float64, error) { ... }
```

- Package comments go in a `doc.go` file or above the `package` declaration
- Use blank lines in comments to create paragraphs
- Indent code examples with a tab to trigger pre-formatted rendering
- Keep documentation close to the code — if it is hard to document, it may be hard to use
{{/if}}

### Documentation Rules

- **What to document:**
  - All public/exported APIs (functions, types, interfaces, constants)
  - Non-obvious design decisions and trade-offs (inline comments)
  - Complex algorithms and business logic
  - Workarounds, TODOs, and known limitations
- **What NOT to document:**
  - Self-explanatory code (trivial getters, standard overrides)
  - Implementation details that change frequently
  - Information already captured by the type system
- Use `TODO:` for planned improvements and `FIXME:` for known issues; include a ticket reference when possible
- Keep documentation in sync with code — stale docs are worse than no docs

{{#if documentation.adr}}
### Architecture Decision Records (ADR)

Maintain ADRs in `docs/adr/` using the following format:

```
docs/adr/
  0001-use-postgresql-as-primary-database.md
  0002-adopt-event-driven-architecture.md
  0003-choose-jwt-for-authentication.md
  template.md
```

**ADR Template:**

```markdown
# <NUMBER>. <Title>

Date: YYYY-MM-DD

## Status

Proposed | Accepted | Deprecated | Superseded by [ADR-XXXX](./XXXX-title.md)

## Context

What is the issue that we are seeing that is motivating this decision or change?

## Decision

What is the change that we are proposing and/or doing?

## Consequences

What becomes easier or harder to do because of this change?
What are the trade-offs?
```

**Rules:**
- Create an ADR for every significant architectural or technology decision
- ADRs are immutable once accepted — create a new ADR to supersede an old one
- Include the decision context, alternatives considered, and trade-offs
- Number ADRs sequentially; never reuse numbers
- Review ADRs during onboarding and architecture reviews
{{#if isEnterprise}}
- Require team lead or architect sign-off on ADRs before implementation
- Link ADRs to relevant Jira/Linear tickets for traceability
{{/if}}
{{/if}}

{{#if documentation.changelog}}
### Changelog

Maintain a `CHANGELOG.md` at the project root following [Keep a Changelog](https://keepachangelog.com/):

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- New feature description

### Changed
- Modification to existing feature

### Fixed
- Bug fix description

### Removed
- Removed feature or deprecated item

## [1.0.0] - 2024-01-15

### Added
- Initial release features
```

**Rules:**
- Update the `[Unreleased]` section with every PR that includes user-facing changes
- Group changes under: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`
- Write entries from the user's perspective, not the developer's
- Move `[Unreleased]` entries to a versioned heading during each release
{{#if isOpenSource}}
- Link each version heading to a GitHub compare URL for the diff
- Acknowledge contributors in the changelog entry when appropriate
{{/if}}
{{/if}}

{{#if documentation.apiDocs}}
### API Documentation

- Generate API documentation from source code comments — do not maintain separate docs manually
- API docs must be regenerated and published as part of the CI/CD pipeline
{{#if (oneOf documentation.docStyle "jsdoc" "tsdoc")}}
- Use TypeDoc or API Extractor to generate HTML/Markdown API reference from TSDoc comments
- Publish to the project's documentation site on every release
{{/if}}
{{#if (eq documentation.docStyle "docstring")}}
- Use Sphinx with `autodoc` and `napoleon` extensions to generate API reference from docstrings
- Host on Read the Docs or publish as part of the project documentation site
{{/if}}
{{#if (eq documentation.docStyle "rustdoc")}}
- Run `cargo doc --no-deps` to generate API documentation
- Publish to docs.rs automatically on crate release (or host internally)
{{/if}}
{{#if (eq documentation.docStyle "godoc")}}
- API docs are automatically available via `pkg.go.dev` for public modules
- For internal projects, run `godoc` locally or use `pkgsite` for a hosted reference
{{/if}}
{{#if (eq documentation.docStyle "xmldoc")}}
- Generate API documentation from XML doc comments using DocFX or Sandcastle
- Publish to the project's documentation site on every release
{{/if}}
- Include usage examples for every major public API surface
- Version API docs alongside releases — users must be able to reference docs for their version
{{/if}}

### README Standards

Every project and significant subpackage must have a README with:

1. **Project name and one-line description** — what it does and why it exists
2. **Quick start** — how to install, configure, and run in under 5 minutes
3. **Prerequisites** — required tools, versions, environment variables
4. **Development setup** — how to get a local dev environment running
5. **Architecture overview** — high-level diagram or description of major components
{{#if isOpenSource}}
6. **Contributing guidelines** — how to submit issues, PRs, and the code of conduct
7. **License** — the project's license with a link to the full text
{{/if}}

{{else}}
### Documentation Defaults

- Document all public APIs with the language's standard doc comment format
- Keep documentation in sync with code — stale docs are worse than no docs
- Include a README with: project description, quick start, prerequisites, and development setup
- Use `TODO:` for planned improvements and `FIXME:` for known issues
- Do not document self-explanatory code — focus on "why", not "what"
- Consider maintaining a CHANGELOG for user-facing changes
{{/if}}
