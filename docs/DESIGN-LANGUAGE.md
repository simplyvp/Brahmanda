# Brahmāṇḍa Design Language

**"One continuous world."** The site is a fractal: Brahmāṇḍa → the Devata Mandala →
one god → their forms and stories → deeper still. Every level is a zoom, never a
new place. This document is the checker — every design idea, screen, and
transition is tested against it *before* it is built.

## The five laws

1. **Every transition is spatial.** Something visible on screen must *become*
   the next screen. The camera dives, a node blooms, a disc tilts. No popups,
   no drawers-as-pages, no cold page loads inside the experience.
   Back always means *zoom out*.
2. **One idea per surface.** At any zoom level the user reads at most one
   poetic line per object. Depth is earned by zooming, not by scrolling walls
   of text. The fractal *is* the reading level: surface = wonder, deeper =
   literary, deepest = sources and variants.
3. **The type floor.** Body text ≥ 18px. Labels ≥ 13px. Mono chrome ≥ 11px.
   Nothing below the floor, ever. Cormorant is for display sizes only
   (≥ 1.4rem); body prose uses the sans stack.
4. **Touch is primary.** Pinch, drag, tap are the native verbs; mouse and
   wheel are the adaptation. Every target ≥ 44px. `touch-action` is managed
   explicitly on interactive canvases.
5. **Sound is felt, not read.** The sound control is an icon whose *motion* is
   its state (rippling = live, still = muted, pulsing = armed and waiting for
   the first touch). Never the words "sound on/off".

## Word budgets

| Surface | Budget |
|---|---|
| Node label at mandala level | name + ≤ 9-word poetic line |
| God focus (zoomed) | ≤ 2 short sentences |
| Satellite chip | name + ≤ 6 words |
| Full prose | only at the deepest register (god page content) |

## Motion rules

- Camera glides: ~600 ms, cubic ease-out. One glide at a time; a new target
  cancels the old.
- Bloom staggers: ≤ 60 ms per item, ≤ 800 ms total.
- `prefers-reduced-motion`: glides become cuts + 200 ms opacity cross-fade;
  loops (embers, breathing) stop.
- Hover states lean *toward* the user (scale ≤ 1.05, lift ≤ 6px); nothing
  jumps.

## The checklist (run before building any idea)

- [ ] Does the transition start from something already on screen?
- [ ] Does "back" zoom out to exactly where the user was?
- [ ] Is every piece of text within its word budget?
- [ ] Is all text at or above the type floor?
- [ ] Does it work with two thumbs on a tablet?
- [ ] Does it degrade to a cut under reduced motion?
- [ ] Would an eleven-year-old lean in — and would a scholar still trust it?
- [ ] Is the deep, cited register still reachable (never deleted, only nested)?

If any box is unchecked, redesign before writing code.

## Naming

- The god web is the **Devata Mandala** (`/religion/mandala`). Never
  "pantheon web".
- The vertical fourteen-worlds view is the **Loka axis**, toggled at the ॐ
  centre of the mandala.
