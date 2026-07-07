/**
 * Karma ripples — cause and effect made visible.
 *
 * Given an SVG full of <line data-from="…" data-to="…"> edges, touching a
 * node sends a pulse of light outward along its connections, hop by hop:
 * lines one hop away light first, two hops next, and so on.
 *
 * Pages provide the styling via a `.karma` class on lines; this module only
 * assigns the class and a per-depth animation delay, then cleans up.
 */

type Edge = { el: SVGLineElement; a: string; b: string };

export function initKarma(svg: SVGElement) {
  const edges: Edge[] = [...svg.querySelectorAll<SVGLineElement>('line[data-from]')].map((el) => ({
    el,
    a: el.dataset.from!,
    b: el.dataset.to!,
  }));

  const HOP_MS = 130;
  const PULSE_MS = 900;

  function ripple(fromId: string) {
    // breadth-first walk over the edge graph starting at fromId
    const depth = new Map<string, number>([[fromId, 0]]);
    const litAt = new Map<SVGLineElement, number>();
    let frontier = [fromId];
    let d = 0;
    while (frontier.length) {
      const next: string[] = [];
      for (const edge of edges) {
        if (litAt.has(edge.el)) continue;
        const hit = frontier.includes(edge.a) ? edge.b : frontier.includes(edge.b) ? edge.a : null;
        if (hit === null) continue;
        litAt.set(edge.el, d);
        if (!depth.has(hit)) {
          depth.set(hit, d + 1);
          next.push(hit);
        }
      }
      frontier = next;
      d++;
    }
    for (const [el, hop] of litAt) {
      el.style.animationDelay = `${hop * HOP_MS}ms`;
      el.classList.remove('karma'); // restart if mid-pulse
      void el.getBoundingClientRect(); // force reflow so the animation re-triggers
      el.classList.add('karma');
      setTimeout(() => el.classList.remove('karma'), hop * HOP_MS + PULSE_MS + 60);
    }
  }

  return { ripple };
}
