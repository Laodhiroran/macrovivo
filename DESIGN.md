# MacroVivo Design Direction

- **Product:** MacroVivo, personal daily nutrition and macro ledger for Spanish-speaking users across Android APK, mobile web, tablet, and desktop.
- **Identity:** Botanical mineral culinary ledger. Calm, tactile, numbers-first, built around the daily question: "how much protein, carbs, fat, and calories do I have left, and what can I cook with what I have at home?"
- **Dial:** ENERGY 2 / RHYTHM 3 / MOTION 1
- **Surface Mode (Impeccable):** Operate (task completion, scannability, predictable native navigation, restraint).
- **Identity Motif:** Architectural deep botanical forest ledger board (`#113B28`) paired with cool eucalyptus mineral canvas (`#F2F5F3`), self-hosted `Newsreader` optical serif numerals, `Figtree` tabular UI typography, and hairline-ruled culinary rows.

## Color Palette (WCAG AA Verified)

Disciplined botanical mineral neutral base + 1 brand accent + 3 semantic macro cores:

- **Neutral base (Light):** `#F2F5F3` canvas, `#FFFFFF` card surface, `#141D18` primary ink (15.70:1 on canvas / 17.23:1 on white), `#3C4841` secondary ink (8.71:1 / 9.57:1), `#4C5952` muted ink (7.35:1 on white / 6.30:1 on muted), `#68766E` interactive borders (4.77:1 on white / 4.34:1 on canvas).
- **Neutral base (Dark):** `#111614` canvas, `#181E1B` card surface, `#F0F4F1` primary ink (16.47:1 on canvas / 15.25:1 on surface), `#BEC9C2` secondary ink (9.93:1), `#A2AFA7` muted ink (7.44:1 on surface / 6.46:1 on muted), `#78857D` interactive borders (4.39:1 on surface / 4.74:1 on canvas).
- **Brand accent (1 deliberate accent):** `#155739` light (8.56:1 on white) / `#54C488` dark (7.76:1 on `#181E1B`). Used for the active daily ledger board, primary actions, Material 3 navigation indicator pill, and current focus rings.
- **3 Semantic macro cores:**
  - Protein: `#B23C19` light (5.91:1) / `#F68B6B` dark (7.30:1) / `#FF9A7A` on hero (6.04:1).
  - Carbs: `#8A5305` light (6.33:1) / `#F2BE52` dark (10.14:1) / `#F9C85C` on hero (8.00:1).
  - Fats: `#2A6335` light (7.16:1) / `#7AD994` dark (10.07:1) / `#84E3A2` on hero (8.03:1).

## Typography (100% Self-Hosted for Offline APK & Web)

- **Display & primary numerals:** `Newsreader` (variable optical serif, weights 500 to 700, `latin` + `latin-ext` woff2) gives food titles and calorie totals an editorial culinary character while rendering instantaneously offline inside the Android APK.
- **Body & UI controls:** `Figtree` (variable geometric-humanist sans, weights 400 to 700, `latin` + `latin-ext` woff2) with `font-variant-numeric: tabular-nums` keeps macro tables aligned cleanly at small and large sizes.

## Android & Adaptive Window Size Classes

- **Expanded (`>= 1025px`):** Collapsible 248px desktop navigation sidebar with semantic tint + border active state (no side-tab stripes).
- **Medium / Tablet (`768px` to `1024px`):** Dedicated 76px Material Navigation Rail on the left so tablets never display a stretched phone bottom bar.
- **Compact / Phone (`<= 767px`):** Sticky top app bar with edge-to-edge `safe-area-inset-top` padding, modal navigation drawer, and Material 3 bottom Navigation Bar with 56x30px rounded active indicator pill and 48dp minimum touch targets on mobile.
- **Native Android ergonomics:** Predictive/hardware Back stack (modal, drawer, dropdown, inspector, secondary views, double-tap to exit), actionable Material 3 Undo snackbar on destructive actions, `touch-action: manipulation`, and system Dark Theme auto-detection on first run.

## Geometry, Elevation & Motion Discipline

- **Radius scale:** `--radius-xs: 6px` (tags), `--radius-sm: 10px` (inputs, buttons), `--radius-md: 14px` (cards, panels), `--radius-lg: 18px` (hero board). Full circles (`50%` / `999px`) reserved for circular gauges, circular action buttons, and the Material 3 bottom nav active pill.
- **Shadows:** Grounded flat cards (`1px solid var(--border)`). Elevation shadow used only on floating layers (search dropdown, active inspector, modal dialog, snackbar).
- **Glassmorphism:** Applied to 1 element only (`.modal-backdrop`). Topbar and bottom nav stay solid opaque for crisp contrast and smooth Android WebView scrolling.
- **Motion (MOTION 1):** Quiet hover/active feedback, smooth ring stroke transitions, and subtle hydration/goal completion pulse; disabled under `prefers-reduced-motion: reduce`.
