# MacroVivo Design Direction (v5.0 Unified Nutrition + Symmetry Training)

- **Product:** MacroVivo, unified fitness, strength, and nutrition platform for Spanish-speaking users across Android APK (with SHA-256 OTA updates), mobile web, tablet, and desktop.
- **Identity:** Botanical mineral performance ledger. Calm, tactile, numbers-first, uniting Fitia-speed nutrition tracking and pantry meal planning with Symmetry-inspired muscle rank visualization, 125+ exercise library, and Hevy-fast 2-tap workout logging without paywalls or app fragmentation.
- **Dial:** ENERGY 2 / RHYTHM 3 / MOTION 1
- **Surface Mode (Impeccable):** Operate (task completion, scannability, predictable native navigation, restraint).
- **Identity Motif:** Architectural deep botanical forest ledger board (`#113B28`) paired with cool eucalyptus mineral canvas (`#F2F5F3`), self-hosted `Newsreader` optical serif numerals, `Figtree` tabular UI typography, interactive anatomical front/back SVG muscle map, and hairline-ruled ledger rows.

## Color Palette (WCAG AA Verified)

Disciplined botanical mineral neutral base + 1 brand accent + 3 semantic macro cores + 9 WCAG-verified Symmetry strength rank tiers:

- **Neutral base (Light):** `#F2F5F3` canvas, `#FFFFFF` card surface, `#141D18` primary ink (15.70:1 on canvas / 17.23:1 on white), `#3C4841` secondary ink (8.71:1 / 9.57:1), `#4C5952` muted ink (7.35:1 on white / 6.30:1 on muted), `#68766E` interactive borders (4.77:1 on white / 4.34:1 on canvas).
- **Neutral base (Dark):** `#111614` canvas, `#181E1B` card surface, `#F0F4F1` primary ink (16.47:1 on canvas / 15.25:1 on surface), `#BEC9C2` secondary ink (9.93:1), `#A2AFA7` muted ink (7.44:1 on surface / 6.46:1 on muted), `#78857D` interactive borders (4.39:1 on surface / 4.74:1 on canvas).
- **Brand accent (1 deliberate accent):** `#155739` light (8.56:1 on white) / `#54C488` dark (7.76:1 on `#181E1B`). Used for the active daily ledger board, primary actions, Material 3 navigation indicator pill, active rest timer, and focus rings.
- **3 Semantic macro cores:**
  - Protein: `#B23C19` light (5.91:1) / `#F68B6B` dark (7.30:1) / `#FF9A7A` on hero (6.04:1).
  - Carbs: `#8A5305` light (6.33:1) / `#F2BE52` dark (10.14:1) / `#F9C85C` on hero (8.00:1).
  - Fats: `#2A6335` light (7.16:1) / `#7AD994` dark (10.07:1) / `#84E3A2` on hero (8.03:1).
- **Symmetry 9-Tier Strength Ranks (all badge pairs >= 6.1:1 WCAG AA/AAA in Light & Dark):**
  - `Sin rango`: Light `#E9EFEA` / `#4C5952` (6.30:1) | Dark `#222A26` / `#A2AFA7` (6.46:1)
  - `Hierro`: Light `#ECEFF1` / `#45535C` (6.87:1) | Dark `#262C30` / `#C4CFD6` (8.92:1)
  - `Bronce`: Light `#F8EFE6` / `#7E481B` (6.53:1) | Dark `#30241A` / `#E8A972` (7.43:1)
  - `Plata`: Light `#ECF1F5` / `#3E5263` (7.12:1) | Dark `#242D35` / `#C7DAE8` (9.74:1)
  - `Oro`: Light `#FDF4DC` / `#7C5404` (6.12:1) | Dark `#302712` / `#F7CA5E` (9.52:1)
  - `Rubí`: Light `#FCEAEF` / `#9E1F3E` (6.68:1) | Dark `#331A22` / `#FF8EA6` (7.37:1)
  - `Esmeralda`: Light `#E3F4EB` / `#125C38` (7.04:1) | Dark `#142D20` / `#68DE9E` (8.79:1)
  - `Diamante`: Light `#E6F3FA` / `#0D557C` (7.12:1) | Dark `#142936` / `#74CDF8` (8.45:1)
  - `Campeón`: Light `#F2ECFA` / `#5B2D91` (8.14:1) | Dark `#261C36` / `#CBA8FF` (8.13:1)
  - `Simétrico` (top tier): `#113B28` / `#84E3A2` (8.03:1) in both themes.

## Typography (100% Self-Hosted for Offline APK & Web)

- **Display & primary numerals:** `Newsreader` (variable optical serif, weights 500 to 700, `latin` + `latin-ext` woff2) gives food titles, calorie totals, and strength ranks editorial character while rendering offline inside the Android APK.
- **Body & UI controls:** `Figtree` (variable geometric-humanist sans, weights 400 to 700, `latin` + `latin-ext` woff2) with `font-variant-numeric: tabular-nums` aligns macro tables, workout set grids, rest countdowns, and body measurements cleanly.

## Information Architecture & Adaptive Window Size Classes

- **Expanded (`>= 1025px`):** Collapsible 248px desktop sidebar grouped into 3 clear sections:
  - *Nutrición*: Mi Diario, Recetas y Compras, Catálogo nutricional, Comparar X vs Y
  - *Entrenamiento*: Entrenar, Simetría y Mapa
  - *Cuenta*: Mis Alimentos y Respaldo, Objetivos
- **Medium / Tablet (`768px` to `1024px`):** Dedicated 76px Material Navigation Rail on the left with vertical scroll safety so tablets never display a stretched phone bottom bar.
- **Compact / Phone (`<= 767px`):** Sticky top app bar with `safe-area-inset-top`, modal drawer for all 8 views, and Material 3 bottom Navigation Bar with 5 daily hubs (`Diario`, `Entreno`, `Simetría`, `Recetas`, `Catálogo`), 56x30px rounded active pill, and 48dp minimum touch targets.
- **Native Android ergonomics:** Predictive/hardware Back stack (modals, active plate/exercise sheets, drawer, dropdown, inspector, secondary views, double-tap to exit), actionable Undo snackbar, `touch-action: manipulation`, haptic rest-timer/PR feedback, and system Dark Theme auto-detection.

## Geometry, Elevation & Motion Discipline

- **Radius scale:** `--radius-xs: 6px` (tags, set type badges), `--radius-sm: 10px` (inputs, buttons), `--radius-md: 14px` (cards, exercise cards, panels), `--radius-lg: 18px` (hero ledger & symmetry boards). Full circles (`50%` / `999px`) reserved for circular gauges, icon actions, and Material 3 bottom nav pills.
- **Shadows:** Grounded flat cards (`1px solid var(--border)`). Elevation shadow used only on floating layers (search dropdown, active inspector, modal dialogs, floating rest timer bar, snackbar).
- **Glassmorphism:** Applied to modal backdrop only (`.modal-backdrop`). Topbar, bottom nav, and floating rest timer stay solid opaque for crisp legibility and smooth Android WebView scrolling.
- **Motion (MOTION 1):** Quiet hover/active feedback, smooth ring & muscle-map fill transitions, and subtle PR/goal pulse; disabled under `prefers-reduced-motion: reduce`.
