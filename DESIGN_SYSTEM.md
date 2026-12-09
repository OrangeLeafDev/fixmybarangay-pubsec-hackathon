# Design System — Barangay Digital Services

> Working title only (`NEXT_PUBLIC_APP_NAME`); final branding undecided. Built for **Challenge 02: Fix My Barangay**. All UI copy, synthetic residents, and generated documents are fictional demo artifacts.

## 1. Visual Direction & Brand Tokens

The interface establishes a calm, trustworthy, citizen-first Philippine civic service aesthetic — avoiding generic chatbot UIs and unmodified starter templates while strictly prohibiting real government seals, official logos, or signatures.

### Color Palette

| Token | Hex | Usage |
| --- | --- | --- |
| Primary Navy (`--color-navy`) | `#0F3B7A` | Primary headings, primary CTA buttons, active nav pills, civic brand emblem |
| Navy Dark (`--color-navy-dark`) | `#0A2956` | Primary button hover states |
| Secondary Civic Blue (`--color-civic-blue`) | `#2563EB` | Secondary actions, focus-visible rings (`3px solid #2563EB`), inline links, requirement check icons |
| Accent Orange (`--color-accent-orange`) | `#F97316` | Kiosk "End Session" CTA, assistance lane highlights, synthetic compliance icon |
| Accent Yellow (`--color-accent-yellow`) | `#FBBF24` | Civic sun-accent motif, priority lane highlight, warning badges |
| Neutral Background (`--color-surface-muted`) | `#F3F4F6` | Application canvas background |
| Card Surface | `#FFFFFF` | Elevated cards (`rounded-xl`, `border-slate-200`) |
| Primary Text | `#0F172A` (`slate-900`) | Body copy and form input text (high contrast against `#FFFFFF` and `#F3F4F6`) |
| Muted Text | `#475569` (`slate-600`) | Supporting descriptions and metadata |

### Subtle Filipino-Inspired Civic Accents

- **Tri-Tone Top Ribbon (`CivicShell`)**: A clean `6px` (`h-1.5`) horizontal civic band (`50% #0F3B7A`, `25% #FBBF24`, `25% #F97316`) across the top of every page.
- **Civic Emblem**: A geometric `Sun` icon inside a rounded `#0F3B7A` badge with `#FBBF24` foreground — evoking warmth and public service without imitating any official barangay seal or national coat of arms.

## 2. Typography Hierarchy

- **Font Stack**: `"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (offline-safe CSS stack so builds never block on remote font downloads).
- **Page Title (`h1`)**: `text-2xl sm:text-3xl` (landing hero `text-3xl sm:text-4xl`), `font-bold` / `font-extrabold`, `tracking-tight`, `#0F3B7A`.
- **Card / Section Heading (`h2`)**: `text-lg` to `text-xl`, `font-bold`, `#0F3B7A`.
- **Body & Labels**: `text-sm` (`14px`) to `text-base` (`16px`), `leading-relaxed`; form labels use `font-semibold text-slate-800`.
- **Monospace**: Used strictly for contract references, ticket numbers, and queue monitor readouts (`font-mono`).

## 3. Spacing, Layout & Responsive Conventions

- **Container**: Centered `max-w-6xl` (`1152px`) with `px-4 sm:px-6` horizontal padding and `py-6 sm:py-8` vertical rhythm.
- **Grid**: Mobile-first stacked layout scaling to `md:grid-cols-2` for service cards and `lg:grid-cols-3` for persona/dashboard panels.
- **Shell Modes (`src/components/shared/civic-shell.tsx`)**:
  - **Standard (`minimal={false}`)**: Skip link, tri-tone civic bar, persistent `SYNTHETIC DEMO ONLY` banner, primary navigation header, language toggle (`EN | FIL`), session badge/sign-out, and compliance footer.
  - **Minimal (`minimal={true}`)**: Used on `/kiosk` and `/display` to remove header navigation distractions while preserving the synthetic notice, skip link, and footer watermark reminder.

## 4. Component Standards (`src/components/ui` & `src/components/shared`)

- **Buttons (`button.tsx`)**:
  - Standard touch target: `min-h-10` (`40px`) or `min-h-11` (`44px`, `size="lg"`).
  - Kiosk touch target: `min-h-14` (`56px`, `size="kiosk"`, `text-lg`) for `/kiosk` and large call-to-action controls.
- **Accessible Native Controls (`input.tsx`, `textarea.tsx`, `select.tsx`, `label.tsx`)**:
  - Built on native HTML `<input>`, `<textarea>`, and `<select>` elements (`min-h-11`) paired with explicit `<Label htmlFor=...>` bindings.
- **Status Badges (`status-badge.tsx`)**:
  - `ApplicationStatusBadge`, `TicketStateBadge`, and `LaneBadge` ALWAYS pair a `lucide-react` outline icon (`aria-hidden="true"`) with translated text (`en` / `fil`) — never relying on color alone.
- **Feedback States (`state-feedback.tsx`)**:
  - Every async view should use `LoadingState` (skeleton with `aria-busy="true"`), `EmptyState`, and `ErrorState` (`role="alert"` with retry button).
- **Icons**: Exclusively `lucide-react` outline icons with `aria-hidden="true"` when decorative or accompanied by visible text.

## 5. Accessibility & Trust Requirements (WCAG 2.2 AA & Privacy-by-Design)

- **Keyboard & Focus**: Global `*:focus-visible` `3px solid #2563EB` outline with `2px` offset, plus skip-to-content link (`#main-content`).
- **Bilingual Toggle (`src/lib/i18n/`)**: Instant client-side `EN` / `FIL` switch via React Context so partially entered citizen form fields are never lost on language change.
- **No Fabricated ETAs**: Never display invented wait-time minutes; derive timings from measured demo timestamps or omit.
- **Kiosk Hygiene**: `/kiosk` provides a prominent high-contrast `End Kiosk Session` button (`variant="accent"`, `size="kiosk"`) that signs out and clears transient session state.
- **Sanitized Public Display**: `/display` must render ONLY ticket numbers, counter labels, and queue states — never applicant names, addresses, purposes, or internal UIDs.
