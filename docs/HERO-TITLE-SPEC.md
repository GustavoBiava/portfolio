# Spec — Hero Title Animation & Hover Effect (`Gustavo Biava`)

**Status:** Approved — Revision 3 (`develop` @ `2df82d0`)  
**Owner:** Arrascaeta (PM) → Gabigol (Frontend) → Leo Pereira (QA)  
**Scope:** Only `<h1>` in `src/components/HeroSection.tsx` (`/pt` and `/en`).

## Decisions

### Entry Animation (kept from `2df82d0`)
1. **Scope:** Apply full effect **only** to the Hero `<h1>` (`HeroSection.tsx`, routes `/pt` and `/en`). Keep `LanguageGate.tsx` (`/`) and `AnimatedHeading.tsx` untouched.
2. **Entry Signature:** **ASCII decode/scramble on mount** (`~0.8s`, initial delay `0.05s`). Charset `01{}[]/<>#=*+_-`, active glyphs in `#1d5eae` / `#60a5fa`, locking progressively left-to-right into `#F4F4F5`. Never scramble spaces.
3. **Zero-CLS Width Lock:** Fixed-width slot per character derived from the final character (invisible spacer + overlaid glyph). Zero horizontal jitter during decode.
4. **Idle vs Interaction:** **Static in idle** after decode completes (no continuous `rAF` loop). Reacts **only** on mouse pointer movement over the `<h1>`.
5. **Stack & A11y:** Zero new dependencies (native `requestAnimationFrame` + 2D `<canvas>` + CSS). Preserve `aria-label={text}` on `<h1>` and respect `prefers-reduced-motion: reduce` (render final solid `#F4F4F5` text immediately, no decode and no disintegration).

### Hover Effect — Revision 3 (localized text disintegration, replaces spotlight & overlay trail)
6. **Engine (`Q1`):** Crisp DOM text in idle (`#F4F4F5`, selectable). On desktop mouse hover (`pointer: fine` & `e.pointerType === 'mouse'` after `data-ready="true"`), switch visual rendering to a local `<canvas aria-hidden="true">` sampled from the **actual rendered `Gustavo Biava` text** (offscreen canvas + `getImageData`, sampling step `2–3px`, pixel/particle size `2–3px`). Keep the underlying DOM text selectable/accessible (e.g., `text-transparent` / `opacity-0` **only** while canvas is active — restore crisp DOM text immediately once all particles settle back to rest).
7. **Localized & Subtle Disintegration (`Q2`):** Disintegrate **where the pointer is** — **never** blow apart the whole name or repel far:
   - Interaction radius around cursor: **`~60px`**
   - Max particle displacement: **`~10px`** (subtle scatter; letterforms remain clearly recognizable)
   - Spring return smoothly back to each pixel's exact origin when the pointer moves away or leaves (`pointerleave`).
   - Do **not** overlay extra floating particles on top of intact text — the text's own sampled pixels are what break apart.
8. **Color Shift (`Q3`):** Resting sampled pixels are `#F4F4F5`. Displaced pixels shift lightly toward `#60a5fa` / `#1d5eae` proportional to displacement distance and blend back to `#F4F4F5` as they settle. Zero `shadowBlur` or expensive filters.
9. **Performance Budget:**
   - Start `rAF` **only** while pointer is interacting or any particle is displaced/settling.
   - Once all particles settle within rest threshold (e.g., `< 0.15px` from origin), cancel `rAF`, clear canvas, and restore crisp DOM text (zero CPU in idle).
   - Cancel `rAF` on unmount.
   - Handle `devicePixelRatio` (capped at `2`) and window/element resize/font load cleanly (re-sample offscreen text lazily when dimensions/font change).
10. **Touch / Mobile & Reduced Motion:**
    - `pointer: coarse` / non-mouse pointers (`e.pointerType !== 'mouse'`): decode runs normally on entry; **no** hover disintegration.
    - `prefers-reduced-motion: reduce`: no decode and no hover disintegration; solid `#F4F4F5` immediately.
    - `pointer-events: none` on the canvas so text selection and pointer hit-testing stay intact.
    - Account for canvas padding (e.g., `12–16px` bleed around `<h1>` via negative inset) so `~10px` displaced edge pixels never clip sharply at the bounding box, without causing horizontal overflow (`overflowX: 0`).

## Implementation Notes

- Replace the uncommitted overlay-trail draft in `src/components/HeroNameTitle.tsx`:
  - Keep decode loop and zero-CLS slot logic untouched.
  - Keep `aria-label={text}` on `<h1>`, `aria-hidden="true"` on `<canvas>`.
  - Sample `Gustavo Biava` into an offscreen 2D canvas using computed `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`, and `lineHeight` of the `<h1>` (aligned precisely with the DOM text baseline/position so the DOM ↔ canvas swap has zero visual jump). Wait for `document.fonts?.ready` if needed before locking the sample.
  - Render DOM text invisible only while `data-disintegrating="true"` (e.g., CSS color transparent via attribute or ref toggle, avoiding per-frame React re-renders). Restore crisp DOM `#F4F4F5` text when settled.
  - In `src/app/globals.css`: remove `.hero-name-title[data-ready="true"][data-hover="true"]` spotlight rules (already removed in working tree) and keep `.hero-name-title { color: #F4F4F5; }` (plus `.hero-name-title[data-disintegrating="true"] { color: transparent; }` if clean, preserving `::selection` usability).
- Do **not** touch `LanguageGate.tsx`, `AnimatedHeading.tsx`, or `HeroSection.tsx`.

## Acceptance Criteria (QA)

1. `npm.cmd run lint` (exit 0), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run build` (exit 0).
2. `/pt` and `/en` (`1280px` and `375px`):
   - `0` console / hydration / 404 errors.
   - ASCII decode runs on entry (~`0.85s`) with zero CLS (`widthDelta = 0`, `heightDelta = 0`) and locks into solid `#F4F4F5` `Gustavo Biava`.
   - Hover spotlight **removed**: `<h1>` has `backgroundImage: none`.
   - **Idle**: `data-disintegrating` unset, DOM text crisp `#F4F4F5`, canvas cleared/idle, zero continuous `rAF` loop.
   - **Desktop mouse hover (`1280px`, `pointer: fine`)**: moving cursor over a region of `Gustavo Biava` sets `data-disintegrating="true"` (DOM text hidden so there is NO duplicate/overlay look) and draws the sampled glyph pixels breaking apart locally around the cursor (`~60px` radius, `~10px` max displacement, `#F4F4F5` → `#60a5fa` / `#1d5eae`). Farther letters stay in place. On `pointerleave`, particles spring back to origin, `rAF` stops, canvas clears, and `data-disintegrating` is removed (DOM text restored crisp `#F4F4F5`).
   - **Mobile (`375px` / `pointer: coarse`)**: no disintegration on tap, solid `#F4F4F5`, `overflowX: 0`.
   - **`prefers-reduced-motion: reduce`**: immediate `#F4F4F5`, no decode, no disintegration on mouse move.
   - **`/` (`LanguageGate.tsx`)**: unchanged.
