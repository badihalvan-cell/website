---
target: homepage (case-landing.tsx)
total_score: 25
p0_count: 0
p1_count: 3
timestamp: 2026-06-05T18-29-52Z
slug: src-components-case-landing-tsx
---
# Critique — Homepage (case-landing.tsx) + design system

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Slider progress + toasts + cart count solid; slider has no pause affordance |
| 2 | Match System / Real World | 3 | Turkish, real case types; card labels in English (CLEAR/MATTE) |
| 3 | User Control and Freedom | 3 | Manual dots + theme toggle; autoplay can't be paused, no swipe |
| 4 | Consistency and Standards | 3 | Strong tokens; homepage "brand world" diverges from glassy app pages |
| 5 | Error Prevention | 3 | Checkout/stock validation; demo payment accepts anything |
| 6 | Recognition Rather Than Recall | 3 | Labeled nav, visible options |
| 7 | Flexibility and Efficiency | 2 | No real search (icon → list), no keyboard shortcuts |
| 8 | Aesthetic and Minimalist Design | 2 | Gradient text, glass-everywhere, hero-metric, eyebrows = stacked tells |
| 9 | Error Recovery | 2 | Toast errors generic, not always near field |
| 10 | Help and Documentation | 1 | Footer FAQ/contact are dead `#` links |
| **Total** | | **25/40** | **Acceptable — solid bones, AI-tell surface** |

## Anti-Patterns Verdict
Would someone say "AI made this"? Partly yes. The real product photography and the per-slide color worlds push against it, but several impeccable-banned patterns stack on one screen.

**Deterministic scan:** gradient-text ×4 (case-landing.tsx:135/258/286, globals.css:121 `.gradient-text`). em-dash-overuse (globals.css) is a FALSE POSITIVE — it counts CSS custom-property `--` tokens, not prose dashes.

**Visual overlays:** unavailable — no browser automation in this environment.

## What's Working
1. Real, decisive product photography (7 actual printed-case shots). Brand register demands imagery; we ship it.
2. Committed type hierarchy: Bebas Neue display vs Inter body, strong scale contrast.
3. Art-direction-per-section: each hero slide is its own color world with crossfade + intentional motion.

## Priority Issues
- **[P1] Gradient text on headings/prices/stats** (impeccable absolute ban). Decorative, reads AI. Fix: solid ink color; emphasis via weight/size. → /impeccable typeset
- **[P1] Stacked tells in About/Cases**: hero-metric stat template (big gradient number + label ×3), per-section uppercase eyebrows, identical 4-card grid. Fix: rework stats into prose/inline proof, drop eyebrows, differentiate cards. → /impeccable quieter
- **[P1] Glassmorphism as global default** (`.glass` on every surface). Fix: reserve glass for nav/modals, use solid tinted surfaces elsewhere. → /impeccable quieter
- **[P2] Dead/placeholder links & fake search**: footer FAQ/contact = `#`; header search icon links to a list, promising search it doesn't have; case tags don't filter. Fix: wire real routes or remove. → /impeccable clarify
- **[P2] Slider a11y**: dot tap targets 40×4px (<44px), autoplay can't pause, no keyboard/swipe, reduced-motion doesn't stop autoplay. Fix: larger hit area, pause on hover/focus, arrow keys, stop autoplay under reduced-motion. → /impeccable audit

## Persona Red Flags
**Casey (mobile):** slider dots are a 4px-tall tap target; no swipe gesture; autoplay marches on while reading.
**Riley (stress tester):** search icon promises search, delivers `/urunler`; footer FAQ/İletişim are dead `#`; demo card field accepts any digits.
**Jordan (first-timer):** case cards labeled CLEAR/MATTE/GLOSSY in English on a Turkish site; clicking "Şeffaf" doesn't filter to clear cases.

## Minor Observations
- Theme defaults dark with no first-paint preference detection (fine, but light mode is untuned vs the dark brand world).
- Alt text is decent on product images; floats use empty alt (correct, decorative).
- "48 sa" stat label reads abbreviated; spell out.

## Questions to Consider
- What if the About stats were one specific sentence of proof instead of three gradient numbers?
- Does every surface need to be glass, or would one solid brand color carry more identity?
- If the case cards each filtered the shop by surface, would the homepage become a real entry point instead of decoration?
