---
name: Commerce CRM
description: Fluent 2 neutral backoffice design system (File Explorer inspired) for high-density e-commerce operations and CSKH triage.
colors:
  primary: "#0067c0"
  primary-hover: "#005a9e"
  primary-soft: "#e5f1fb"
  primary-ink: "#004b8d"
  on-primary: "#ffffff"
  canvas-light: "#f3f3f3"
  surface-light: "#ffffff"
  surface-subtle-light: "#eaeaea"
  surface-hover-light: "#e2e2e2"
  fg-light: "#1a1a1a"
  fg-muted-light: "#525252"
  fg-subtle-light: "#616161"
  border-light: "#dcdcdc"
  canvas-dark: "#202020"
  surface-dark: "#2b2b2b"
  surface-subtle-dark: "#333333"
  primary-dark: "#60cdff"
  success: "#0f7b0f"
  warning: "#9d5d00"
  danger: "#c42b1c"
  info: "#0067c0"
typography:
  headline:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.02em"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Cascadia Mono, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "8px"
  2xl: "8px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 14px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.fg-light}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 14px"
  card-surface:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.fg-light}"
    rounded: "{rounded.xl}"
    padding: "16px"
  input-field:
    backgroundColor: "{colors.surface-subtle-light}"
    textColor: "{colors.fg-light}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 12px"
---

# Design System: Commerce CRM

## Overview

**Creative North Star: "The Quiet Control Room"**

Commerce CRM (`apps/crm-admin`) is an Operate-mode backoffice built for Vietnamese e-commerce operations, order fulfillment, and CSKH/RMA triage. Modeled after Windows 11 File Explorer (Fluent 2), it uses pure, untinted neutral grays (`#f3f3f3` Light / `#202020` Dark) so product photography, charts, and semantic status signals remain accurate and restful across long shifts.

**Key Characteristics:**
- Pure neutral Fluent 2 layering (`#f3f3f3` → `#ffffff` → `#eaeaea` in Light; `#202020` → `#2b2b2b` → `#333333` in Dark, zero blue-tint)
- Single disciplined Accent Blue (`#0067c0` Light / `#60cdff` Dark) for primary actions, active navigation, and focus rings
- Single-scroll app shell (`h-screen overflow-hidden`) with sticky data-table headers
- Tabular monospace discipline (`font-mono tabular-nums`) on all VND figures, SKUs, IDs, and timestamps

## Colors

Pure neutral gray surfaces paired with Fluent Accent Blue and strictly semantic status colors.

### Primary
- **Fluent Accent Blue** (`#0067c0` light / `#60cdff` dark): Primary action buttons, active navigation (`--color-primary-soft` + `--color-primary-ink`), focus rings (`--color-ring`), and primary charts. Customizable across 5 WCAG AA brand presets in Settings (`#0067c0`, `#0f766e`, `#4f46e5`, `#6d28d9`, `#3a3a3a`).

### Neutral
- **Neutral Canvas** (`#f3f3f3` light / `#202020` dark): Outer app frame behind elevated cards.
- **Work Surface** (`#ffffff` light / `#2b2b2b` dark): Cards, sidebar, header, tables, and popovers.
- **Recessed Control Surface** (`#eaeaea` light / `#333333` dark): Inputs, combobox triggers, segmented controls, and metadata sub-panels.
- **Neutral Ink** (`#1a1a1a` / `#525252` / `#616161` light; `#f5f5f5` / `#c5c5c5` / `#a3a3a3` dark): High-contrast typographic hierarchy calibrated to matching WCAG AA/AAA ratios across both themes.
- **Hairline Stroke** (`#dcdcdc` light / `#3d3d3d` dark): Used for `<Table>` grids, `outline` buttons, and explicit high-risk callouts.

### Named Rules
**The Semantic Purity Rule.** Green (`#0f7b0f` / `#6ccb5f`), amber (`#9d5d00` / `#fce100`), and crimson (`#c42b1c` / `#ff99a4`) are reserved strictly for operational states (growth deltas, backlogs, RMA warnings, errors). Never apply semantic hues decoratively.

## Typography

**Body Font:** Inter (`@fontsource/inter`, weights 400–700)
**Mono Font:** System Monospace Stack (`ui-monospace, SFMono-Regular, Cascadia Mono, Consolas, monospace`)

Root size is `87.5%` (`14px` at standard `16px` browser defaults, respecting user zoom).

### Named Rules
**The Tabular Numerals Rule.** Every numeric column, VND figure, count, and timestamp uses `font-mono tabular-nums`.

## Layout

Single viewport scroll frame (`h-screen w-full overflow-hidden`) with collapsible left sidebar (`240px` expanded / `64px` icon rail with right-side Radix `Popover` flyouts), `56px` slim top header (`Ctrl+K` omni-palette, `?` shortcuts/glossary popover), and scrollable `<main id="main-content">`. Mobile viewports (`<640px`) automatically switch `<TableView>` to keyboard-accessible `<CardView>`.

## Elevation & Depth

Fluent 2 card separation combines a crisp `1px` inset hairline stroke with a minimal ambient shadow—no heavy drop shadows and no GPU-heavy `backdrop-blur` on scrolling tables.

### Shadow Vocabulary
- **Fluent Card Whisper** (`box-shadow: 0 1px 2px rgba(0, 0, 0, 0.035)` light / `0 0 0 1px rgba(255, 255, 255, 0.07), 0 1px 2px rgba(0, 0, 0, 0.25)` dark): Gentle tonal lift on neutral gray canvas without a visible border ring in light mode.
- **Floating Popover** (`box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05), 0 12px 32px -4px rgba(0, 0, 0, 0.14), 0 4px 10px -2px rgba(0, 0, 0, 0.06)`): Reserved for `Dialog`, `Drawer`, `Popover`, `CommandPalette`, and `Toaster`.

## Shapes

Concentric Fluent 2 geometry: outer containers sitting directly on `bg-canvas` (`Card`, `DataView.Root`, `Dialog`, `Drawer`, `Popover`) use `8px` (`rounded-lg`/`rounded-xl`), inner controls and nested panels (`Button`, `Input`, `SelectTrigger`, `Combobox`, `Table` wrapper, segmented tracks) step down to `6px` (`rounded-md`), and level-3 nested pills inside `p-1` tracks or `<kbd>` chips use `4px` (`rounded-sm`). Flush table/divider edges use `0px` (`rounded-none`), and `9999px` is reserved strictly for status badges, dots, and circular swatches.

**The Concentric Radius Rule.** Any element nested inside a container uses a smaller border radius than its parent (`8px` canvas card → `6px` control/table → `4px` nested pill).

## Components

### Buttons
- **Primary:** Solid `--color-primary` (`#0067c0` light / `#60cdff` dark) with `--color-on-primary` (`#ffffff` / `#0a1924`), `6px` radius (`rounded-md`), `36px` default height.
- **Secondary / Ghost / Danger:** `outline`, `tonal`, `ghost`, and `danger` (`--color-danger-bg` + `--color-danger`).

### Cards, Inputs & DataView
- **Cards:** `8px` max radius (`rounded-xl` capped to `8px`), `--color-surface`, `--shadow-card`.
- **Inputs & Combobox:** Recessed `--color-surface-subtle` (`36px` height, `6px` `rounded-md` radius), brightens to `--color-surface` + `2px` `--color-ring/40` on focus; `Combobox` includes full arrow-key navigation and Vietnamese accent-insensitive filtering (`normalizeVi`).
- **DataView:** Compound container with `250ms` debounced search + `×` clear, `isFetching` refresh cue, explicit `isError` retry panel, and filtered empty-state reset CTA.

## Do's and Don'ts

### Do:
- **Do** preserve pure neutral grays (`#f3f3f3` / `#202020`) with zero blue-tint on canvas and surfaces.
- **Do** gate destructive or financial mutations (RMA refunds, ticket closure, role deletion, unsaved RBAC exits) behind confirmation `Dialog`s with formatted VND previews.
- **Do** handle query errors explicitly with `isError` + `"Thử lại"` banners.

### Don't:
- **Don't** introduce decorative gradients, `backdrop-blur` on scrolling data cards, or legacy `text-text-*` / `--color-cta` tokens.
- **Don't** apply semantic green/amber/red tones to neutral KPI icons or primary buttons.
- **Don't** expose raw C# enum keys or repository names (`crm-admin`, `ECommerce_API`) in operator-facing Vietnamese UI.
