/**
 * The mandala's zoom-state machine + history.
 *
 * States: mandala ⇄ god:<id> (lens kin | world) ⇄ lokas.
 * Back always means zoom out (DESIGN-LANGUAGE.md §1): every in-experience
 * move is a pushState; popstate re-applies the previous state spatially.
 * URLs are real static routes (/religion/mandala/<god>), so refresh and
 * deep links restore any state.
 */

export type Lens = 'kin' | 'world';
export type MandalaState =
  | { kind: 'mandala' }
  | { kind: 'god'; id: string; lens: Lens }
  | { kind: 'sat'; god: string; sat: string } // level 3: a form or a deep satellite (stories/temples/mantras)
  | { kind: 'lokas' };

const BASE = '/religion/mandala';

export function parseState(pathname: string, search: string): MandalaState {
  const rest = pathname.replace(new RegExp(`^${BASE}/?`), '').replace(/\/$/, '');
  if (!rest) return { kind: 'mandala' };
  if (rest === 'lokas') return { kind: 'lokas' };
  const [god, sat] = rest.split('/');
  if (sat) return { kind: 'sat', god, sat };
  const lens = new URLSearchParams(search).get('lens') === 'kin' ? 'kin' : 'world';
  return { kind: 'god', id: god, lens };
}

export function statePath(s: MandalaState): string {
  if (s.kind === 'mandala') return BASE;
  if (s.kind === 'lokas') return `${BASE}/lokas`;
  if (s.kind === 'sat') return `${BASE}/${s.god}/${s.sat}`;
  return `${BASE}/${s.id}${s.lens === 'kin' ? '?lens=kin' : ''}`;
}

export function sameState(a: MandalaState, b: MandalaState): boolean {
  return statePath(a) === statePath(b);
}

/**
 * Wire history. `apply` performs the choreography (camera + DOM) for a state.
 * Returns `go` (push + apply) and `swap` (replace + apply — used for lens
 * changes, which are sub-states, not new places).
 */
export function initHistory(apply: (s: MandalaState) => void) {
  let current = parseState(location.pathname, location.search);
  history.replaceState(null, '', statePath(current));

  addEventListener('popstate', () => {
    current = parseState(location.pathname, location.search);
    apply(current);
  });

  return {
    get current() { return current; },
    go(s: MandalaState) {
      if (sameState(s, current)) return;
      current = s;
      history.pushState(null, '', statePath(s));
      apply(s);
    },
    swap(s: MandalaState) {
      current = s;
      history.replaceState(null, '', statePath(s));
      apply(s);
    },
  };
}
