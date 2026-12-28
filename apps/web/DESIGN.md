---
name: SạpMới — Depachika Fresh Hall
description: Contemporary Vietnamese Fresh Provisioner & Urban Food Hall design system. Committed Nori Ink structural regions, Porcelain Mineral daylight canvas, Botanical Viridian primary actions, Citron high-contrast highlights, Bricolage Grotesque display + Be Vietnam Pro UI + JetBrains Mono data typography.
colors:
  bg: "#F6F7F4"
  surface: "#FFFFFF"
  surface-subtle: "#EAECE6"
  surface-hover: "#DFE3DA"
  shell: "#11241D"
  shell-elevated: "#183128"
  shell-fg: "#F4F7F5"
  shell-muted: "#B5C7BE"
  accent: "#D9F99D"
  accent-fg: "#11241D"
  primary: "#0D5C46"
  primary-hover: "#094534"
  primary-soft: "#E1EFE9"
  on-primary: "#FFFFFF"
  fresh: "#0B6E4F"
  fresh-soft: "#D7F3E8"
  promo: "#BE123C"
  promo-soft: "#FFE4E8"
  warning: "#9A4D08"
  warning-soft: "#FEF0D6"
  danger: "#C81E1E"
  danger-soft: "#FDE8E8"
  fg: "#111C18"
  fg-muted: "#3D4D46"
  fg-subtle: "#566860"
  border: "#D8DDD6"
  border-strong: "#B7C0B5"
typography:
  display: "Bricolage Grotesque"
  sans: "Be Vietnam Pro"
  mono: "JetBrains Mono"
---

# SạpMới — Depachika Fresh Hall (`apps/web`)

## 1. Visual World & Physical Scene
- **Physical Scene:** Daytime urban shoppers ordering fresh FEFO-batched meals, cold beverages, and pantry essentials under bright indoor or tropical daylight.
- **Color Strategy (`Committed` + `Full Palette`):**
  - **Deep Nori Ink (`#11241D`)** owns structural regions at page scale: the desktop command masthead, the Persuade dispatch board, the Auth split wall, the Membership Pass, and the VietQR terminal chamber. Secondary copy on dark regions uses Nori-tinted `#B5C7BE` (`9.1:1`), never neutral gray.
  - **Porcelain Mineral (`#F6F7F4`) & Recessed Tray (`#EAECE6`)** carry daylight browsing surfaces through tonal contrast instead of boxed card outlines.
  - **Botanical Viridian (`#0D5C46`, `7.55:1`)** anchors primary actions on light grounds; **Electric Citron (`#D9F99D`, `12.4:1` against `#11241D`)** anchors live cart & primary triggers on Nori regions; **Crimson Plum (`#BE123C`, `7.10:1`)** marks Happy Hour / BOGO stamps.

## 2. Typography Discipline
- **Display (`Bricolage Grotesque`, Vietnamese subset):** Reserved strictly for Persuade hero headlines, editorial section titles, brand wordmark, and large focal metrics. Never used in buttons, form labels, or table controls.
- **UI & Body (`Be Vietnam Pro`):** Purpose-built Vietnamese sans-serif across navigation, product titles, filters, forms, and dense Operate tables.
- **Data (`JetBrains Mono` + `tabular-nums`):** Strictly for SKU codes, Order `#` IDs, coupon codes, bank account numbers, and countdown timers.

## 3. Surface Modes (`impeccable`)
- **Persuade (`/`, `/promotions`, `/product/[slugId]`):** Asymmetric Depachika Dispatch Stage with inline 1-tap counter tray, unboxed tonal product tiles with corner-docked `QuickStepper`, perforated coupon tickets, and sticky purchase console.
- **Operate (`/catalog`, `/cart`, `/checkout`, `/payment-result`, `/account/*`, `/auth/*`):** Open architectural `1px` hairline ledgers paired with tonal receipt wells. Zero nested cards.

## 4. `craft-floor` Commitments
- Zero eyebrows/kickers above headings (`<h1>`–`<h3>` carry their own weight).
- Zero equal `icon + heading + text` 3-card scaffolds; zero nested cards.
- Zero gradient text, zero decorative glassmorphism, zero `border-l-4` one-sided bars, zero emoji icons (`@phosphor-icons/react` throughout).
- Single elevation per element (border or offset soft shadow, never both).
- Browser surfaces themed from palette (`::selection`, `caret-color`, custom scrollbar, `:focus-visible`, `text-underline-offset`, `tabular-nums`).
