---
name: VNeLaw Sovereign Workspace
colors:
  surface: '#f7f9fc'
  surface-dim: '#d8dadd'
  surface-bright: '#f7f9fc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f7'
  surface-container: '#eceef1'
  surface-container-high: '#e6e8eb'
  surface-container-highest: '#e0e3e6'
  on-surface: '#191c1e'
  on-surface-variant: '#44474f'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f4'
  outline: '#747780'
  outline-variant: '#c4c6d0'
  surface-tint: '#445e91'
  primary: '#001231'
  on-primary: '#ffffff'
  primary-container: '#042656'
  on-primary-container: '#758fc4'
  inverse-primary: '#adc6ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#8bf8c3'
  on-secondary-container: '#00734e'
  tertiary: '#001039'
  on-tertiary: '#ffffff'
  tertiary-container: '#002265'
  on-tertiary-container: '#5d88ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a41'
  on-primary-fixed-variant: '#2c4677'
  secondary-fixed: '#8bf8c3'
  secondary-fixed-dim: '#6fdba8'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#dbe1ff'
  tertiary-fixed-dim: '#b4c5ff'
  on-tertiary-fixed: '#00174b'
  on-tertiary-fixed-variant: '#003ea8'
  background: '#f7f9fc'
  on-background: '#191c1e'
  surface-variant: '#e0e3e6'
typography:
  display-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: '0'
  title-md:
    fontFamily: Be Vietnam Pro
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: '0'
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: '0'
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: '0'
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
  legal-article:
    fontFamily: Be Vietnam Pro
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0.005em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes an authoritative, precise, and cognitively calm digital workspace engineered for high-stakes legal operations, regulatory analysis, and AI-assisted contract intelligence. The aesthetic synthesizes **Corporate Modernism** with **Information-Dense Utility**, drawing inspiration from specialized editorial workstations and executive financial terminals while prioritizing legibility across extended reading sessions.

The visual language communicates three core tenets:
- **Judicial Authority:** Deep, steadfast structural tones signal credibility, institutional trust, and sovereign compliance.
- **Analytical Clarity:** High-contrast neutral canvases, structural border dividers, and meticulous vertical rhythm reduce cognitive fatigue during multi-document comparative review.
- **Ambient Intelligence:** Contextual AI interventions and synthetic intelligence indicators operate with clear demarcation, framed through focused, low-saturation emerald accents rather than disruptive novelty styling.

## Colors

The palette establishes strict functional separation between static structural framing, deep textual content, and dynamic analytical feedback:

- **Primary (`#042656` - Sovereign Navy):** Drives core structural architecture, primary action triggers, global navigation headers, deep typography, and institutional branding elements.
- **Secondary (`#028B5F` - Lexical Emerald):** Denotes computational intelligence, validated clauses, positive precedent citations, active AI context drawers, and system confidence markers.
- **Tertiary (`#2563EB` - Interactive Cobalt):** Serves hyperlinked cross-references, active document tabs, interactive annotation anchors, and inline citation footnotes.
- **Neutral Surface (`#F4F6F9` - Parchment Gray):** The standard application canvas backdrop, creating subtle relief against pure white analytical panels.
- **Borders & Dividers:** Use refined slate values (`#E2E8F0` / `border-slate-200`) across all interior cards, column splitters, and tabular grids to guarantee layout cohesion without visual weight.

## Typography

The type system is powered entirely by **Be Vietnam Pro**, engineered to deliver pristine glyph rendering across Vietnamese diacritics and complex legal terminology. 

- **Legal Document Reading:** The custom `legal-article` token features an elevated `26px` line height on `15px` body size, optimizing continuous scan efficiency across dense statutory texts without eye strain.
- **Hierarchy Enactment:** Headings leverage medium-to-bold weights with slight negative letter-spacing for structural authority. Labels and system metadata prioritize condensed uppercase or high-legibility medium weights with wide letter tracking.
- **Tabular & Code Alignment:** For statutory numbering (`Điều 1`, `Khoản 2`), numeric dates, and clause version diffs, employ standard proportional tabular figures.

## Layout & Spacing

The workspace implements a structured, multi-pane desktop workspace tailored for widescreen monitors (1440px and higher) with a responsive fluid layout:

- **Tri-Pane Shell Architecture:**
  1. *Navigation / Directory Rail (Collapsible):* Fixed width `260px` for repository trees, code indices, and matters.
  2. *Primary Reading Stage:* Flexible fluid pane (min-width `680px`, ideal reading measure max-width `880px`) prioritizing centered document pages.
  3. *AI Contextual Inspector / Split Reader:* Persistent or slide-over workspace (`380px` to `480px`) for synthetic summaries, comparative drafts, and risk scores.
- **Spacing Rhythm:** Based strictly on a `4px` / `8px` modular grid. Structural containers use `space-lg` (`1.5rem`), while tight inspector panels and metadata tables use `space-xs` and `space-sm` for dense, utilitarian data display.

## Elevation & Depth

This system avoids expressive drop shadows in favor of a crisp **Low-Contrast Outline & Tonal Tier** strategy to preserve document realism:

- **Base Layer:** The global frame sits on `#F4F6F9`.
- **Surface Elevation 1 (Work Surfaces & Cards):** Pure white (`#FFFFFF`) containers framed by a hairline `1px` border of `border-slate-200` (`#E2E8F0`). Shadows are completely flat.
- **Surface Elevation 2 (Floating Modals & Flyout Inspectors):** Retains `#FFFFFF` surfaces but introduces an ultra-subtle ambient shadow: `box-shadow: 0 4px 20px -2px rgba(4, 38, 86, 0.06), 0 2px 6px -1px rgba(4, 38, 86, 0.04)`, slightly tinted with Sovereign Navy to integrate seamlessly with the brand palette.
- **Active Overlay / AI Focus State:** Highlighted clauses and focused active panels gain a sharp `1.5px` border in `#028B5F` or `#042656` with zero blur spread.

## Shapes

The shape architecture is calibrated to **Soft (0.25rem / 4px)**. 

Crisp, minimal radii reflect technical rigor, institutional permanence, and space-efficient tiling across multi-column data views:
- **Buttons, Inputs, and Badges:** `rounded` (4px).
- **Cards, Panels, Document Paper Sheets:** `rounded-lg` (8px).
- **Context Modals & Popovers:** `rounded-xl` (12px).
- **Pills & Status Indicators:** Strictly reserved for semantic tags (`rounded-full`).

## Components

### Buttons
- **Primary:** Background `#042656`, text `#FFFFFF`, height `36px`, padding `0 14px`, 4px radius. Hover: `#0A3575`. Active: `#031D42`.
- **Secondary / Contextual AI:** Background `#028B5F`, text `#FFFFFF`. Hover: `#02734F`. Reserved for AI run actions, drafting triggers, and confirmation.
- **Tertiary / Outline:** White surface, border `1px solid #E2E8F0`, text `#042656`. Hover: background `#F4F6F9`.
- **Ghost:** Transparent, text `#475569`. Hover: `#F1F5F9`, text `#042656`.

### Cards & Document Containers
- **Legal Document Paper:** `#FFFFFF` background, `1px solid #E2E8F0` border, 8px radius, inner padding `32px` to mirror physical briefs.
- **Metadata Summary Cards:** `#FFFFFF` background with a subtle top accent rule (`2px solid #042656` for statutory items or `2px solid #028B5F` for AI insights).

### Chips & Semantic Badges
- **Statute Reference Chip:** Subtle slate background `#F1F5F9`, text `#042656`, border `1px solid #CBD5E1`, font size `11px`, font weight `600`, radius `4px`.
- **AI Confidence Badge:** Background `rgba(2, 139, 95, 0.08)`, text `#028B5F`, border `1px solid rgba(2, 139, 95, 0.25)`, radius `9999px`.
- **Risk Level Tags:** High (`#FEF2F2` / `#DC2626`), Medium (`#FFFBEB` / `#D97706`), Low (`#F0FDF4` / `#16A34A`).

### Form Controls & Input Fields
- **Search & Text Inputs:** Height `36px`, border `1px solid #CBD5E1`, background `#FFFFFF`, text `#0F172A`, placeholder `#94A3B8`. Focus state: `1.5px solid #042656`, box-shadow `0 0 0 2px rgba(4, 38, 86, 0.1)`.
- **Checkboxes & Radios:** `16px` dimension, border `1.5px solid #94A3B8`. Checked state: background `#042656`, border-color `#042656`, checkmark white.

### Specialized Legal-Tech Components
- **Clause Annotation Ribbon:** Left-edge vertical marker (`3px` width) directly adjacent to document paragraphs. Default: transparent; Hover: `#94A3B8`; AI Highlight: `#028B5F`; Disputed: `#E11D48`.
- **Split-Screen Diff Inspector:** Two parallel columns divided by a `1px solid #E2E8F0` rule with synchronized scrolling. Redaction/Deletions styled with `#FEF2F2` background and strike-through; additions styled with `#F0FDF4` background and `#16A34A` text.
- **AI Contextual Flyout Drawer:** Positioned to the right of the legal reader. Features an active `#028B5F` status pulse dot, prompt submission bar anchored to bottom, and markdown-formatted legal citation references.