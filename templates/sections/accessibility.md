---
id: accessibility
name: Accessibility
category: standards
order: 60
requires: []
compatibleWith: ["typescript", "nextjs", "react", "angular", "vue", "svelte"]
version: "1.0.0"
variables:
  - name: wcagLevel
    type: enum
    enumValues: ["A", "AA", "AAA"]
    default: "AA"
    description: "WCAG conformance level target"
  - name: screenReader
    type: boolean
    default: true
    description: "Include screen reader testing requirements"
  - name: keyboardNav
    type: boolean
    default: true
    description: "Include keyboard navigation requirements"
  - name: colorContrast
    type: boolean
    default: true
    description: "Include color contrast requirements"
---

## Accessibility

{{#if accessibility}}
### WCAG Conformance Target: Level {{accessibility.wcagLevel}}

{{#if (eq accessibility.wcagLevel "A")}}
This project targets **WCAG 2.1 Level A** — the minimum level of accessibility conformance.

**Level A requirements (all must be met):**
- All non-text content has text alternatives (`alt` attributes on images, labels on icons)
- Content does not rely solely on color to convey information
- All functionality is available using a keyboard (no keyboard traps)
- Content does not flash more than 3 times per second
- Pages have descriptive titles and a mechanism to skip repetitive navigation
- Link purpose is determinable from link text (or link text plus context)
- The language of the page is programmatically determinable (`lang` attribute on `<html>`)
- Form inputs have associated labels, and error messages identify the field in error
{{/if}}

{{#if (eq accessibility.wcagLevel "AA")}}
This project targets **WCAG 2.1 Level AA** — the standard conformance level required by most accessibility laws and regulations.

**Level AA requirements (in addition to Level A):**
- Color contrast ratio of at least **4.5:1** for normal text and **3:1** for large text (18pt+ or 14pt+ bold)
- Text can be resized up to 200% without loss of content or functionality
- Content reflows at 320px viewport width without horizontal scrolling
- Non-text contrast of at least **3:1** for UI components and meaningful graphics
- Focus indicators are clearly visible on all interactive elements
- Consistent navigation and identification patterns across pages
- Error suggestions are provided when input errors are detected
- Status messages are programmatically exposed to assistive technologies (using ARIA live regions)
{{#if (oneOf domain "government" "education" "health")}}

**Regulatory note**: WCAG 2.1 AA is the conformance level required by Section 508, EN 301 549, and most national accessibility legislation. Maintain documentation of conformance for audit purposes.
{{/if}}
{{/if}}

{{#if (eq accessibility.wcagLevel "AAA")}}
This project targets **WCAG 2.1 Level AAA** — the highest conformance level with the strictest requirements.

**Level AAA requirements (in addition to Level AA):**
- Color contrast ratio of at least **7:1** for normal text and **4.5:1** for large text
- Sign language interpretation for prerecorded audio content
- Extended audio descriptions for prerecorded video
- Reading level: content is understandable at lower secondary education level, or supplementary content is provided
- Pronunciation guidance for ambiguous words
- Change of context only on user request (no auto-advancing, no auto-submit)
- All navigation mechanisms are consistent across the site (identical ordering, labeling)
- Section headings are used to organize content throughout

**Note**: Full AAA conformance is extremely difficult to achieve for an entire site. Prioritize AAA criteria for the most critical user flows and maintain AA conformance as the baseline for all content.
{{/if}}

### Semantic HTML

- Use semantic HTML elements as the foundation — `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<header>`, `<footer>`
- Every page must have exactly one `<main>` element and one `<h1>` heading
- Heading levels must follow a logical hierarchy — never skip levels (e.g., `<h1>` to `<h3>`)
- Use `<button>` for actions and `<a>` for navigation — never use `<div>` or `<span>` as interactive elements
- Use `<ul>`/`<ol>` for lists of items, `<table>` for tabular data (with `<caption>`, `<thead>`, `<th scope>`)
- Form inputs must always have an associated `<label>` element (using `for`/`id` or wrapping)
- Use `<fieldset>` and `<legend>` to group related form controls

### ARIA Patterns

Use ARIA attributes only when native HTML semantics are insufficient. Follow the **first rule of ARIA**: if a native HTML element or attribute provides the semantics, do not add ARIA.

**Required ARIA patterns:**
{{#if (oneOf framework "react" "nextjs")}}
- Use `aria-label` or `aria-labelledby` on icon-only buttons: `<button aria-label="Close dialog">...</button>`
- Mark dynamic content regions with `aria-live="polite"` for non-urgent updates and `aria-live="assertive"` for critical alerts
- Use `role="alert"` for error messages that must be announced immediately
- Use `aria-expanded`, `aria-controls`, and `aria-haspopup` for disclosure widgets and dropdowns
- Use `aria-current="page"` on the active navigation link
- For custom components, follow WAI-ARIA Authoring Practices patterns:
  - **Dialog**: `role="dialog"`, `aria-modal="true"`, focus trapping, return focus on close
  - **Tabs**: `role="tablist"`, `role="tab"`, `role="tabpanel"`, arrow key navigation
  - **Combobox/Autocomplete**: `role="combobox"`, `aria-expanded`, `aria-activedescendant`
  - **Menu**: `role="menu"`, `role="menuitem"`, arrow key navigation, `Escape` to close
{{/if}}
{{#if (eq framework "angular")}}
- Use Angular CDK `a11y` module for focus trapping, focus monitoring, and live announcements
- Use `cdkTrapFocus` directive on modal dialogs
- Use `LiveAnnouncer` service for dynamic content announcements
- Follow Angular Material's accessibility patterns for custom components
{{/if}}
{{#if (eq framework "vue")}}
- Use `aria-label` and `aria-labelledby` on all interactive components without visible labels
- Use Vue's `Teleport` for modals to ensure proper DOM order and focus management
- Implement live regions for toast notifications and status updates
{{/if}}
{{#if (eq framework "svelte")}}
- Use `aria-` attributes directly on Svelte elements
- Use `svelte:window` event bindings for global keyboard handlers
- Implement focus management for route transitions using `afterNavigate`
{{/if}}

**Common mistakes to avoid:**
- Never use `aria-label` on non-interactive elements like `<div>` or `<span>` (use `aria-labelledby` or visible text instead)
- Never set `role="presentation"` or `aria-hidden="true"` on focusable elements
- Never use `tabindex` values greater than 0 — this disrupts the natural tab order
- Do not duplicate native semantics: `<button role="button">` is redundant

{{#if accessibility.keyboardNav}}
### Keyboard Navigation

All interactive elements and user flows must be fully operable with a keyboard alone.

**Requirements:**
- Every interactive element must be reachable via `Tab` (forward) and `Shift+Tab` (backward)
- All interactive elements must have a **visible focus indicator** — never apply `outline: none` without providing an equivalent visible focus style
{{#if (or (eq accessibility.wcagLevel "AA") (eq accessibility.wcagLevel "AAA"))}}
- Focus indicators must have a contrast ratio of at least **3:1** against adjacent colors
- Focus indicators should use a visible outline or ring (minimum 2px) — not just a color change
{{/if}}
- Pressing `Enter` or `Space` must activate buttons and links
- `Escape` must close dialogs, dropdowns, and overlay components, returning focus to the trigger element
- Arrow keys must navigate within composite widgets (tabs, menus, tree views, grids)
- Implement a **skip-to-main-content** link as the first focusable element on every page

**Focus management:**
- When opening a modal dialog, move focus to the first focusable element inside the dialog (or the dialog itself)
- Trap focus within modal dialogs — `Tab` from the last element cycles to the first
- When closing a dialog, return focus to the element that triggered it
- On route navigation (SPA), move focus to the main content area or page heading
- When content is dynamically added or removed, ensure focus is not lost (moved to a logical element)

**Tab order:**
- The tab order must follow the visual reading order (left-to-right, top-to-bottom for LTR layouts)
- Never use `tabindex` values greater than 0
- Use `tabindex="-1"` to make elements programmatically focusable without adding them to the tab order
- Use `tabindex="0"` only on custom interactive elements that need to be in the tab order
{{/if}}

{{#if accessibility.screenReader}}
### Screen Reader Testing

Test with screen readers to verify that all content and interactions are accessible to non-visual users.

**Testing matrix:**
| Platform | Screen Reader | Browser |
|----------|--------------|---------|
| Windows | NVDA | Firefox or Chrome |
| Windows | JAWS | Chrome or Edge |
| macOS | VoiceOver | Safari |
| iOS | VoiceOver | Safari |
| Android | TalkBack | Chrome |

Test at minimum with **2 combinations** from the matrix above before release. For Level {{accessibility.wcagLevel}} conformance, verify:

- All page content is announced in a logical reading order
- Images have meaningful alt text (decorative images use `alt=""` or `aria-hidden="true"`)
- Form labels are announced when focusing inputs
- Error messages are announced when they appear (via `aria-live` or `role="alert"`)
- Dynamic content changes are announced appropriately
- Custom components announce their role, name, and state correctly
- Page navigation in the SPA announces the new page title or heading

**Alt text guidelines:**
- **Informative images**: describe the content and purpose: `alt="Line chart showing revenue growth from $1M to $5M over 2024"`
- **Decorative images**: use empty alt: `alt=""` (do not omit the attribute)
- **Functional images** (icons in buttons): describe the action: `alt="Search"`, `alt="Close"`
- **Complex images** (charts, diagrams): provide a brief alt plus a detailed description via `aria-describedby` or a linked text alternative
{{/if}}

{{#if accessibility.colorContrast}}
### Color & Contrast

{{#if (eq accessibility.wcagLevel "AAA")}}
- **Text contrast**: minimum **7:1** ratio for normal text, **4.5:1** for large text (18pt+ or 14pt+ bold)
{{else}}
- **Text contrast**: minimum **4.5:1** ratio for normal text, **3:1** for large text (18pt+ or 14pt+ bold)
{{/if}}
- **UI component contrast**: minimum **3:1** ratio for interactive component boundaries, focus indicators, and meaningful graphics
- **Never use color alone** to convey information — supplement with text labels, patterns, or icons
  - Bad: "Fields in red are required"
  - Good: "Required fields are marked with an asterisk (*) and highlighted border"
- Error states must be communicated through multiple channels: color + icon + text message
- Provide a means to switch to a high-contrast mode or respect `prefers-contrast: more` media query
{{#if (or (eq accessibility.wcagLevel "AA") (eq accessibility.wcagLevel "AAA"))}}
- Test with color blindness simulators (protanopia, deuteranopia, tritanopia) to verify information is not lost
{{/if}}

**Tools for verification:**
- Use browser DevTools accessibility audits (Chrome, Firefox)
- Use axe DevTools or Lighthouse accessibility audits in CI
- Verify contrast ratios with WebAIM Contrast Checker or Colour Contrast Analyser
{{/if}}

### Automated Testing

- Run **axe-core** or **pa11y** accessibility audits in CI on every pull request
{{#if (oneOf framework "react" "nextjs")}}
- Use `jest-axe` or `@axe-core/react` for component-level accessibility testing
- Use `eslint-plugin-jsx-a11y` to catch common accessibility issues at lint time
{{/if}}
{{#if (eq framework "angular")}}
- Use `@angular-eslint/template/accessibility-*` rules for template-level linting
- Use Protractor accessibility plugin or Cypress axe for e2e accessibility testing
{{/if}}
{{#if (eq framework "vue")}}
- Use `eslint-plugin-vuejs-accessibility` for template-level accessibility linting
- Use `vue-axe` in development for real-time accessibility feedback
{{/if}}
- Automated tools catch approximately 30-40% of accessibility issues — manual testing and screen reader testing are essential for full coverage
- Maintain an accessibility checklist for code review that covers patterns not caught by automated tools

{{#if isEnterprise}}
### Compliance & Documentation

- Maintain a VPAT (Voluntary Product Accessibility Template) or Accessibility Conformance Report (ACR)
- Document known accessibility issues with planned remediation timelines
- Conduct annual third-party accessibility audits
- Provide an accessibility statement on the public-facing website
- Establish an accessibility feedback channel for users to report barriers
{{/if}}

{{else}}
### Accessibility Defaults

- Target WCAG 2.1 Level AA conformance as the baseline
- Use semantic HTML elements — `<button>`, `<a>`, `<nav>`, `<main>`, `<label>`
- All images must have descriptive `alt` text (decorative images use `alt=""`)
- All interactive elements must be keyboard-accessible with visible focus indicators
- Color contrast must meet 4.5:1 for normal text, 3:1 for large text
- Never convey information through color alone
- Run automated accessibility audits (axe-core) in CI
- Test with at least one screen reader before major releases
{{/if}}
