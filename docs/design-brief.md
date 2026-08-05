# Design Brief — threads-scheduler

## Visual style

Calm productivity tool. Quiet, functional, no marketing gloss — this is a personal utility, not a product landing page. Closest reference: a plain internal dashboard (think Linear's settings pages, not Linear's marketing site).

## Color palette

Neutral surfaces (white/`#F9FAFB` background, `#E5E7EB` borders) with a single blue accent (`#2563EB`) for primary actions (Schedule, Connect). Status colors: emerald for published/success, red for failed/danger. See [`src/config/brand-tokens.ts`](../src/config/brand-tokens.ts).

## Typography

System font stack (Geist via `next/font`, falls back to system-ui). No display/decorative fonts needed.

## Layout structure

Single-column, max-width `3xl` (768px), centered. Top nav bar (Compose / History / Settings / Log out) + environment badge. No sidebar — the feature set is small enough that a flat nav is clearer than a nested one.

## Navigation model

Three flat routes behind the passphrase gate: `/` (compose + queue), `/history`, `/settings`. `/login` is the only public route (plus the OAuth callback and cron endpoints, which aren't pages).

## Component style

Plain Tailwind utility classes, hand-rolled components (no shadcn/ui installed for MVP — deferred, see `decision-log.md`). Cards: white surface, `1px` neutral border, `rounded-lg`, small shadow. Buttons: solid blue for primary actions, outlined neutral for secondary, red-text outlined for destructive.

## Spacing and density

Comfortable, not dense — this is a single-user tool used a few times a day, not a data-dense ops dashboard.

## Responsive behavior

Single column already collapses cleanly to mobile widths since there's no sidebar to collapse. Composer textarea and buttons stack naturally under `max-w-3xl`. Verified via Tailwind's default mobile-first flow (no custom breakpoints needed for MVP).

## Interface states

- **Empty**: "Nothing scheduled yet." / "No drafts." / "Nothing published yet." in muted gray.
- **Loading**: not applicable for MVP — pages are server-rendered (`force-dynamic`), no client-side loading spinners needed for the initial fetch.
- **Error**: failed publishes show inline with the actual error message from the Threads API; login shows "Incorrect passphrase."
- **Disabled**: N/A for MVP (no multi-step forms with disabled intermediate states).
- **First-time**: Settings page prompts "Connect Threads account" when none is connected yet — this is effectively the onboarding state.
