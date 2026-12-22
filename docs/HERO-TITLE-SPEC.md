# Spec — Hero Title Animation & Hover Effect (`Gustavo Biava`)

**Status:** Approved (`develop` @ `dd740fa`)  
**Owner:** Arrascaeta (PM) → Gabigol (Frontend) → Leo Pereira (QA)  
**Scope:** Only `<h1>` in `src/components/HeroSection.tsx` (`/pt` and `/en`).

## Decisions (Q1–Q8)

1. **Q1 — Scope:** Apply full effect **only** to the Hero `<h1>` (`HeroSection.tsx`, routes `/pt` and `/en`). Keep `LanguageGate.tsx` (`/`) with the existing subtle `AnimatedHeading` entrance.
2. **Q2 — Visual Signature:** Hybrid **ASCII decode/scramble on entry** (~`0.8s`) + **subtle metallic `#1d5eae` spotlight gradient on hover** (`background-clip: text`).
3. **Q3 — Idle vs Interaction:** **Static in idle** after entry completes (no continuous loop, preserves P0+P1 CPU/GPU gains). Reacts **only** on pointer hover/movement.
4. **Q4 — Stack & A11y:** Zero new dependencies (reuse existing `gsap` / native `requestAnimationFrame` + CSS). Preserve `aria-label={copy.name}` on `<h1>` and respect `prefers-reduced-motion: reduce` (render final `#F4F4F5` text immediately).
5. **Q5 — Zero-CLS Width Lock:** Prevent horizontal jitter during decode in proportional font (`clamp(3.5rem, 8vw, 7.5rem)`). Render each character in a fixed-width slot derived from the final character (or invisible reference spacer + overlaid glyph) and **never** scramble spaces (`Gustavo` and `Biava` stay cleanly separated).
6. **Q6 — Decode Glyphs & Timing:** Short code/ASCII charset `01{}[]/<>#=*+_-`. Active scrambling glyphs tinted in `#1d5eae` / `#60a5fa`, progressively locking left-to-right into `#F4F4F5`. Total duration `~0.8s`, initial delay `0.05s` (aligned with Hero greeting).
7. **Q7 — Hover Effect (Desktop):** Pure CSS/GPU metallic gradient spotlight `#F4F4F5 → #60a5fa → #1d5eae` tracking cursor X/Y (`background-clip: text`, CSS custom properties `--hx`/`--hy` updated without React re-renders). No re-scramble on hover.
8. **Q8 — Touch / Mobile (`pointer: coarse`):** Run the fast decode on entry normally; disable hover spotlight effect (solid `#F4F4F5` text after entry).

## Implementation Notes

- Create a dedicated client component (e.g. `src/components/HeroNameTitle.tsx`) used by `src/components/HeroSection.tsx` for the `<h1>`.
- Keep existing `AnimatedHeading` untouched so `LanguageGate.tsx` and section headings stay identical.
- Avoid React state updates per animation frame — mutate glyph text/color via refs in the decode loop and update `--hx`/`--hy` CSS vars directly on `pointermove` (matching `HeroSection.tsx` pattern).
- Keep the final visual text cleanly selectable and accessible (`aria-label={text}`, individual glyph spans `aria-hidden="true"`).
- When `prefers-reduced-motion: reduce` is active, skip decode animation and hover spotlight entirely.

## Acceptance Criteria (QA)

1. `npm.cmd run lint` (exit 0), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run build` (exit 0).
2. `/pt` and `/en` (`1280px` and `375px`):
   - `0` console / hydration / 404 errors.
   - `<h1>` has `aria-label="Gustavo Biava"` and renders final text `Gustavo Biava` after `~0.85s` decode.
   - Zero layout shift / width jitter during decode (`CLS` / `boundingClientRect` width stable).
   - Desktop (`1280px`): hovering/moving cursor over `<h1>` shifts `#1d5eae`/`#60a5fa` metallic gradient smoothly; leaving resets cleanly to solid `#F4F4F5`.
   - Mobile (`375px` / `pointer: coarse`): solid `#F4F4F5` post-decode, `overflowX: 0`.
   - `prefers-reduced-motion: reduce`: final `#F4F4F5` text rendered immediately without scramble.
   - `/` (`LanguageGate.tsx`): unchanged (inline `LocaleFlag` + existing `AnimatedHeading`).
