---
name: "StagePass"
description: "An editorial, tonal-layered design system for live event discovery, instant ticket booking, and venue administration."
---

## Overview

StagePass is a modern live-event ticketing platform built for concertgoers, conference attendees, sports fans, and venue administrators. The interface balances editorial warmth with transactional clarity: a calm, sage-tinted off-white canvas lets event photography and category accents breathe, while rich emerald primary actions and crisp monospace event codes keep pricing, seat counts, and booking statuses scannable at a glance across desktop and mobile viewports.

## Colors

The palette pairs a deep forest emerald primary (`#005230` / `#146C43`) for primary booking actions with a warm marigold accent (`#E59F1A`) for featured highlights and low-seat alerts, grounded on a soft sage-tinted off-white surface (`#F7FAF8`).

- **Primary:** Anchors primary calls to action ("Book Tickets", "Sign In", "Create Event") and active navigation states.
- **Secondary / Accent:** Highlights featured events, active filter counts, and scarcity warnings.
- **Tertiary / Error:** Communicates sold-out states, past events, and destructive actions like booking cancellations or event deletion.

```yaml
colors:
  accent: "#E59F1A"
  success: "#146C43"
  warning: "#C28400"
  light:
    primary: "#005230"
    on-primary: "#FFFFFF"
    primary-container: "#146C43"
    on-primary-container: "#98EAB7"
    secondary: "#805600"
    on-secondary: "#FFFFFF"
    secondary-container: "#FCB331"
    on-secondary-container: "#6C4800"
    tertiary: "#782E35"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#96454B"
    on-tertiary-container: "#FFCCCD"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF8"
    on-background: "#181C1B"
    surface: "#F7FAF8"
    surface-dim: "#D7DBD9"
    surface-bright: "#F7FAF8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F2"
    surface-container: "#EBEFED"
    surface-container-high: "#E6E9E7"
    surface-container-highest: "#E0E3E1"
    on-surface: "#181C1B"
    surface-variant: "#DBE5DB"
    on-surface-variant: "#3F4941"
    outline: "#6F7A71"
    outline-variant: "#BFC9BF"
    inverse-surface: "#2D3130"
    inverse-on-surface: "#EEF1EF"
    inverse-primary: "#86D8A5"
  dark:
    primary: "#86D8A5"
    on-primary: "#00391F"
    primary-container: "#146C43"
    on-primary-container: "#98EAB7"
    secondary: "#FFBA46"
    on-secondary: "#442C00"
    secondary-container: "#D49000"
    on-secondary-container: "#4A3000"
    tertiary: "#FFB3B5"
    on-tertiary: "#5B1820"
    tertiary-container: "#96454B"
    on-tertiary-container: "#FFCCCD"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101413"
    on-background: "#E0E3E1"
    surface: "#101413"
    surface-dim: "#101413"
    surface-bright: "#363A39"
    surface-container-lowest: "#0B0F0E"
    surface-container-low: "#181C1B"
    surface-container: "#1C201F"
    surface-container-high: "#272B2A"
    surface-container-highest: "#313635"
    on-surface: "#E0E3E1"
    surface-variant: "#3F4941"
    on-surface-variant: "#BFC9BF"
    outline: "#89938A"
    outline-variant: "#3F4941"
    inverse-surface: "#E0E3E1"
    inverse-on-surface: "#2D3130"
    inverse-primary: "#146C43"
```

## Typography

StagePass pairs **Space Grotesk** for expressive, geometric event headlines with **Instrument Sans** for crisp, legible UI copy and **Space Mono** for event codes, ticket counts, and tabular prices. Every display or headline level above `32px` defines a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.25px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.25px
```

## Layout & Spacing

The layout uses a **Fluid Grid** on mobile (`390px`, 16px page margins, single-column event stack) and a **Fixed-Max-Width 12-Column Grid** (`max-w-7xl` / `1280px`, 24px gutters, 32px page margins) on desktop, collapsing smoothly across `sm:`, `md:`, and `lg:` breakpoints. A strict `4px` / `8px` spacing scale keeps card internals (`16px`–`24px`) distinct from section rhythm (`32px`–`48px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** rather than heavy drop shadows or harsh outlines. The page ground sits on `surface` (`#F7FAF8`), filter bars and secondary panels step to `surface-container-low` (`#F1F4F2`), and interactive event cards or booking sheets rest on `surface-container-lowest` (`#FFFFFF`) with subtle `1px` `outline-variant` hairlines only where inputs or tables need crisp separation.

## Shapes

StagePass uses soft `16px` (`lg`) corners on event cards and modals, paired with pill-shaped (`full`) buttons, category chips, and status badges to create an approachable, tactile ticketing feel. Form inputs and table cells use `8px` (`DEFAULT`) corners.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and purposeful. Button hovers and filter chip toggles respond within `120ms`, while booking sheets and confirmation modals decelerate smoothly over `240ms`. All transitions animate `transform`, `opacity`, and color only, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, energetic, and trustworthy—never hype-driven or vague.
- **Capitalisation:** Sentence case for headlines, form labels, and table headers; Title Case for event names and venue titles.
- **Button and action labels:** Action-oriented verb phrases (`Book Tickets`, `Cancel Booking`, `Add Seats`, `Save Event`, `Create Account`) rather than generic `Submit` or `OK`.
- **Numbers, dates, and codes:** Always use `tabular-nums` for prices (`$48.00`), seat counts (`14 seats left`), and timestamps (`Oct 18, 2026 · 7:30 PM`). Event codes appear in uppercase monospace (`CON-2026-01`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
