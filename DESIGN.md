# MacroVivo Design Direction

- **Product:** MacroVivo, personal daily nutrition and macro ledger for Spanish-speaking users across phone and desktop.
- **Identity:** Warm editorial culinary ledger. Calm, tactile, numbers-first, built around the daily question: "how much protein, carbs, fat, and calories do I have left, and what can I cook with what I have at home?"
- **Dial:** ENERGY 2 / RHYTHM 3 / MOTION 1
- **Identity Motif:** Architectural deep botanical forest ledger board (`#113B28`) paired with warm alabaster paper (`#F7F4EE`), `Fraunces` optical serif numerals, and hairline-ruled culinary rows.

## Color Palette (WCAG AA Verified via contrast-check.py)

Disciplined neutral stone base + 1 brand accent + 3 semantic macro cores:

- **Neutral base (Light):** `#F7F4EE` canvas, `#FFFFFF` card surface, `#191715` primary ink (17.88:1), `#4A4540` secondary ink (9.47:1), `#59524C` muted ink (7.68:1 on white / 6.51:1 on muted), `#7D756C` interactive borders (4.53:1 on white / 4.13:1 on canvas).
- **Neutral base (Dark):** `#141210` canvas, `#1C1A17` card surface, `#F3EFE9` primary ink (15.16:1), `#C6BFB5` secondary ink (9.53:1), `#ACA49A` muted ink (7.05:1 on surface / 6.35:1 on muted), `#857D73` interactive borders (4.28:1 on surface / 4.61:1 on canvas).
- **Brand accent (1 deliberate accent):** `#155739` light (8.56:1 on white) / `#54C488` dark (7.96:1 on `#1C1A17`). Used for the active daily ledger board, primary actions, and current navigation indicator.
- **3 Semantic macro cores:**
  - Protein: `#B23C19` light (5.91:1) / `#F68B6B` dark (7.30:1) / `#FF9A7A` on hero (6.04:1).
  - Carbs: `#8A5305` light (6.33:1) / `#F2BE52` dark (10.14:1) / `#F9C85C` on hero (8.00:1).
  - Fats: `#2A6335` light (7.16:1) / `#7AD994` dark (10.07:1) / `#84E3A2` on hero (8.03:1).

## Typography

- **Display & primary numerals:** `Fraunces` (optical serif) gives food and calorie totals an approachable, culinary editorial character instead of cold SaaS defaults.
- **Body & UI controls:** `Plus Jakarta Sans` with `font-variant-numeric: tabular-nums` keeps macro tables aligned cleanly at small and large sizes.

## Geometry, Elevation & Motion Discipline

- **Radius scale (R-11):** `--radius-xs: 6px` (tags), `--radius-sm: 10px` (inputs, buttons), `--radius-md: 14px` (cards, panels), `--radius-lg: 18px` (hero board). Full circles (`999px`) reserved strictly for circular gauges and circular action buttons.
- **Shadows (R-12):** Grounded flat cards (`1px solid var(--border)`). Elevation shadow used only on floating layers (search dropdown, active inspector, modal dialog, toast).
- **Glassmorphism (R-10):** Applied to 1 element only (`.modal-backdrop`). Topbar and bottom nav stay solid opaque for crisp contrast and mobile performance.
- **Motion (R-19, MOTION 1):** Quiet hover/active feedback and smooth ring stroke transitions only; no loops or decorative entrance choreography; disabled under `prefers-reduced-motion: reduce`.
