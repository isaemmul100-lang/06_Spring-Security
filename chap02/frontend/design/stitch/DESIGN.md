---
name: Focus Board
colors:
  surface: '#fcf8fb'
  surface-dim: '#dcd9dc'
  surface-bright: '#fcf8fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f5'
  surface-container: '#f0edef'
  surface-container-high: '#eae7ea'
  surface-container-highest: '#e4e2e4'
  on-surface: '#1b1b1d'
  on-surface-variant: '#424654'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#737686'
  outline-variant: '#c3c6d6'
  surface-tint: '#0455d2'
  primary: '#003ea0'
  on-primary: '#ffffff'
  primary-container: '#0054d1'
  on-primary-container: '#c9d6ff'
  inverse-primary: '#b2c5ff'
  secondary: '#0050cc'
  on-secondary: '#ffffff'
  secondary-container: '#0266ff'
  on-secondary-container: '#f9f7ff'
  tertiary: '#4100d6'
  on-tertiary: '#ffffff'
  tertiary-container: '#5a36ec'
  on-tertiary-container: '#d8d0ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001848'
  on-primary-fixed-variant: '#0040a2'
  secondary-fixed: '#dae1ff'
  secondary-fixed-dim: '#b3c5ff'
  on-secondary-fixed: '#001849'
  on-secondary-fixed-variant: '#003fa4'
  tertiary-fixed: '#e5deff'
  tertiary-fixed-dim: '#c8bfff'
  on-tertiary-fixed: '#1a0064'
  on-tertiary-fixed-variant: '#4306d7'
  background: '#fcf8fb'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e4'
  surface-secondary: '#F7F7F8'
  surface-disable: '#F4F4F5'
  border-opaque: '#E1E2E4'
  border-subtle: '#EAEBEC'
  status-positive: '#00BF40'
  status-cautionary: '#FF9200'
  status-negative: '#FF4242'
  accent-lime: '#429E00'
  accent-cyan: '#0098B2'
  accent-purple: '#AD36E3'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 3.5rem
    fontWeight: '700'
    lineHeight: 4.5rem
    letterSpacing: -0.03em
  display-md:
    fontFamily: Manrope
    fontSize: 2.5rem
    fontWeight: '700'
    lineHeight: 3.25rem
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Manrope
    fontSize: 2rem
    fontWeight: '700'
    lineHeight: 2.75rem
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 1.5rem
    fontWeight: '700'
    lineHeight: 2rem
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Manrope
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: 2rem
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Manrope
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: 1.75rem
    letterSpacing: -0.01em
  title-md:
    fontFamily: Public Sans
    fontSize: 1.125rem
    fontWeight: '600'
    lineHeight: 1.625rem
    letterSpacing: 0em
  title-sm:
    fontFamily: Public Sans
    fontSize: 1rem
    fontWeight: '600'
    lineHeight: 1.5rem
    letterSpacing: 0.005em
  body-lg:
    fontFamily: Public Sans
    fontSize: 1rem
    fontWeight: '400'
    lineHeight: 1.625rem
    letterSpacing: 0.005em
  body-md:
    fontFamily: Public Sans
    fontSize: 0.9375rem
    fontWeight: '400'
    lineHeight: 1.5rem
    letterSpacing: 0.01em
  body-sm:
    fontFamily: Public Sans
    fontSize: 0.875rem
    fontWeight: '400'
    lineHeight: 1.375rem
    letterSpacing: 0.015em
  label-md:
    fontFamily: Public Sans
    fontSize: 0.875rem
    fontWeight: '500'
    lineHeight: 1.25rem
    letterSpacing: 0.015em
  label-sm:
    fontFamily: Public Sans
    fontSize: 0.8125rem
    fontWeight: '500'
    lineHeight: 1.125rem
    letterSpacing: 0.02em
  caption:
    fontFamily: Public Sans
    fontSize: 0.75rem
    fontWeight: '500'
    lineHeight: 1rem
    letterSpacing: 0.025em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.25rem
  gutter-mobile: 0.75rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system structures an intentional, high-retention review and study board workspace. Rooted in utilitarian clarity, it refines high-density information environments into structured, calm, and distraction-free cognitive spaces. The user interface prioritizes deep concentration, systematic revision tracking, and effortless reading flow across long sessions.

The aesthetic fuses modern edtech utility with crisp, architectural minimalism:
- **Clean Focus**: Pure neutral canvas backgrounds paired with calibrated structural borders eliminate extraneous visual noise.
- **Cognitive Clarity**: Semantic color codes indicate review status, active retention states, and memory intervals without cognitive overload.
- **Systematic Structure**: Precise 4px spatial units and uniform card curvatures create a dependable, predictable layout rhythm across study dashboards, flashcard decks, and revision feeds.

## Colors

The color architecture is built around calibrated tonal hierarchy to support continuous readability and unambiguous state signaling:

- **Primary (`#0054D1`)**: Anchors critical learning milestones, high-priority action buttons, and dominant interactive focus states.
- **Secondary (`#0066FF`)**: Used for active navigational states, interactive links, review badges, and responsive UI focus highlights.
- **Tertiary (`#5B37ED`)**: Serves as a distinct categorical accent for specialized topic tags, spaced-repetition indicators, and analytical milestones.
- **Neutral (`#171719`)**: The primary text foreground color, delivering crisp, high-contrast legibility against both pure white `#ffffff` canvas surfaces and secondary `#F7F7F8` container panels.

Semantic feedback tokens (`#00BF40` positive, `#FF9200` cautionary, `#FF4242` negative) communicate review accuracy, revision streaks, and pending item warnings with immediate clarity. Subtle alpha-stacked containers (`#0066FF0D` for primary tints and `#70737C14` for soft dividers) allow nested study boards to retain clear hierarchy without visual heaviness.

## Typography

The typography pairs geometric structural authority with sustained reading endurance:
- **Headlines (Manrope)**: Delivers clear, refined modern character for dashboard modules, section headers, and statistical overviews. Negative tracking tightens incrementally as size scales up, preventing sprawling headers and reinforcing architectural balance.
- **Body & Labels (Public Sans)**: Highly legible, open apertures and robust vertical metrics make Public Sans ideal for dense flashcard prompts, long-form community explanations, code snippets, and review questions.
- **Reading Variants**: Longer editorial explanations within learning boards adopt `body-lg` with an extended `1.625rem` line height, maintaining visual continuity during prolonged review sessions without eye fatigue.

## Layout & Spacing

Layout geometry follows a strict 4px coordinate base:
- **Desktop (1200px+)**: A balanced 12-column responsive fluid grid bounded by a maximum content width of 1440px. The canvas uses a standard `2rem` (32px) outer margin and `1.25rem` (20px) column gutters, organizing study decks, filtering sidebars, and review queues into clean horizontal divisions.
- **Tablet (768px – 1199px)**: A 6-column grid with a `1.5rem` (24px) outer margin and `1rem` (16px) gutters. Ancillary revision panels collapse into contextual collapsible drawers or tabbed views.
- **Mobile (0px – 767px)**: A 2-column or single-stack fluid layout with a `1rem` (16px) outer margin and `0.75rem` (12px) gutters. Complex table boards reflow into stacked, swipeable review cards.

Internal component gaps and layout flow respect the discrete spacing tiers (`space-xs` to `space-xl`) to maintain rhythmic consistency across all viewports.

## Elevation & Depth

This design system avoids heavy drop shadows in favor of crisp tonal stacking and architectural line work:

- **Surface Layering**: The primary canvas rests on `#ffffff`. Grouped study categories, card tracks, and sidebars utilize the secondary container surface `#F7F7F8` or low-opacity tinted neutral fills (`#70737C0D`).
- **Low-Contrast Outlines**: Cards and modular panels are framed by a clean `1px` border using `#E1E2E4` (or `#70737C38`), ensuring distinct separation without visual heaviness.
- **Elevated Modals & Floating Shelves**: Floating elements (flashcard overlays, popover menus, completion dialogs) sit on elevated pure white surfaces with an ultra-diffused, ambient ground shadow: `0 12px 32px -4px rgba(23, 23, 25, 0.08)`.
- **Scrim Backdrop**: Modal interactions employ an opaque backdrop scrim (`#17171985`) to instantly isolate interactive study prompts from background board content.

## Shapes

The interface maintains a disciplined curvature hierarchy rooted in roundedness tier 2:

- **Standard Cards & Modals**: Consistently shaped with a unified `12px` (`0.75rem`) border radius, framing study decks, question cards, and dashboard metrics with approachable structure.
- **Form Controls & Actionables**: Text inputs, search fields, select menus, and base buttons adopt a matching `8px`–`12px` corner curve to reinforce tactile cohesion.
- **Pills & Indicator Shapes**: Chips, status tags, pagination markers, and interactive toggles use fully rounded/pill geometries (`9999px`) to create clear semantic contrast against structural, rectangular cards.

## Components

### Buttons
- **Primary**: Background `#0054D1`, label text `#ffffff`, border radius `12px`, padding `12px 20px`. Hover transitions to `#005EEB`. Active state settles on `#0054D1` with a `2px` focus ring in `#0066FF1F`.
- **Secondary / Ghost**: Background `#ffffff`, border `1px solid #E1E2E4`, text `#171719`. Hover state shifts background to `#F7F7F8`.
- **Disabled**: Background `#F4F4F5`, text `#37383C47`, cursor not-allowed, zero shadow.

### Cards (Study / Board)
- Built on `#ffffff` with a uniform `12px` radius and a `1px solid #E1E2E4` outline.
- Padding sits at `16px` for dense question lists and `24px` for expansive editorial card boards.
- Hover states on interactive cards apply a subtle outline accentuation (`#0066FF6E`) paired with a minimal `0 4px 12px rgba(23, 23, 25, 0.04)` ambient lift.

### Input Fields & Search Bars
- Background `#ffffff`, height `48px`, border radius `12px`, border `1px solid #E1E2E4`.
- Typography is set to `body-md` (`0.9375rem`), with placeholder copy rendered in `#37383C9C`.
- Focus state brings a crisp `1px` border shift to `#0054D1` backed by a `3px` outer ring in `#0066FF1F`.

### Chips & Badges
- **Status Badges**: Pill-shaped (`9999px`), padding `4px 10px`, typography `label-sm`. Success badges use `#00BF4014` fill with `#00BF40` text; review alerts use `#FF920014` fill with `#FF9200` text.
- **Filter Chips**: Height `36px`, border radius `8px` or pill, background `#F7F7F8`, border `1px solid transparent`. Active selected chips transition to `#0066FF0D` fill with `#0054D1` text and a `#0066FF47` border.

### Checkboxes & Radio Controls
- Checkbox frames use `5px` corner radius; radio targets use full circular geometry (`9999px`).
- Inactive state: `1.5px solid #E1E2E4` fill `#ffffff`.
- Checked state: Fill `#0054D1` with `#ffffff` check icon glyph; subtle focus halo `#0066FF1F`.

### Review Board Progress Tracker
- Linear progress tracks: Background `#F4F4F5`, height `6px`, border radius `9999px`.
- Active fill: Solid `#0054D1` or milestone-based gradient transitioning into `#5B37ED`.