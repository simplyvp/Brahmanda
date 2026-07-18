/**
 * The mandala camera — one pannable, zoomable plane.
 *
 * Touch is primary (DESIGN-LANGUAGE.md §4): one pointer pans with inertia,
 * two pointers pinch about their midpoint; wheel zooms about the cursor.
 * `glide()` is the only sanctioned way states move the camera — ~600ms
 * cubic ease-out, a new target cancels the old (motion rules).
 */

export type Cam = { tx: number; ty: number; k: number };

export interface CameraOpts {
  minK?: number;
  maxK?: number;
  /** fires after every transform change (drag, pinch, glide frame) */
  onChange?: (cam: Cam) => void;
  /**
   * fires on a true tap (pointer up with <7px travel) with the element that
   * was under the pointer at pointerdown. Needed because the stage's pointer
   * capture retargets pointerup, so child buttons never see a native click.
   */
  onTap?: (target: Element, e: PointerEvent) => void;
}

export function createCamera(stage: HTMLElement, world: HTMLElement, opts: CameraOpts = {}) {
  const minK = opts.minK ?? 0.18;
  const maxK = opts.maxK ?? 3.2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let tx = 0, ty = 0, k = 1;
  let vx = 0, vy = 0;
  let moved = 0; // pointer travel since last pointerdown — pages use this to suppress drag-clicks

  const apply = () => {
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
    opts.onChange?.({ tx, ty, k });
  };
  const clampK = (v: number) => Math.min(maxK, Math.max(minK, v));

  /* zoom about a screen point, preserving the world point under it */
  const zoomAbout = (cx: number, cy: number, nk: number) => {
    nk = clampK(nk);
    tx = cx - ((cx - tx) / k) * nk;
    ty = cy - ((cy - ty) / k) * nk;
    k = nk;
  };

  /* ---- pointers: 1 = pan, 2 = pinch ---- */
  const pointers = new Map<number, { x: number; y: number }>();
  let px = 0, py = 0, lastT = 0;
  let pinchD = 0;
  let downTarget: Element | null = null;

  const mid = () => {
    const pts = [...pointers.values()];
    return { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
  };
  const dist = () => {
    const pts = [...pointers.values()];
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
  };

  stage.addEventListener('pointerdown', (e) => {
    // content islands (scrolling blooms) opt out of camera control
    if (e.target instanceof Element && e.target.closest('[data-no-cam]')) return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gliding++; // any touch cancels an in-flight glide
    vx = vy = 0;
    if (pointers.size === 1) {
      moved = 0;
      downTarget = e.target instanceof Element ? e.target : null;
      px = e.clientX; py = e.clientY; lastT = performance.now();
      stage.classList.add('dragging');
    } else if (pointers.size === 2) {
      pinchD = dist();
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const d = dist();
      const m = mid();
      zoomAbout(m.x, m.y, k * (d / pinchD));
      pinchD = d;
      moved += 10; // a pinch is never a click
      apply();
      return;
    }
    if (pointers.size !== 1) return;

    const now = performance.now();
    const dx = e.clientX - px, dy = e.clientY - py;
    moved += Math.abs(dx) + Math.abs(dy);
    tx += dx; ty += dy;
    const dt = Math.max(now - lastT, 1);
    vx = (dx / dt) * 16; vy = (dy / dt) * 16;
    px = e.clientX; py = e.clientY; lastT = now;
    apply();
  });

  const drop = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (pointers.size === 1) {
      // pinch ended with a finger still down — re-anchor the pan
      const p = [...pointers.values()][0];
      px = p.x; py = p.y; lastT = performance.now();
      vx = vy = 0;
    }
    if (pointers.size === 0) {
      stage.classList.remove('dragging');
      const id = ++gliding;
      const coast = () => {
        if (id !== gliding || (Math.abs(vx) < 0.25 && Math.abs(vy) < 0.25)) return;
        tx += vx; ty += vy;
        vx *= 0.93; vy *= 0.93;
        apply();
        requestAnimationFrame(coast);
      };
      if (!reduced) requestAnimationFrame(coast);
      // last: a tap's handler may start a glide, which must outlive the coast id
      if (moved <= 6 && downTarget) opts.onTap?.(downTarget, e);
      downTarget = null;
    }
  };
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);

  stage.addEventListener('wheel', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-no-cam]')) return; // let blooms scroll
    e.preventDefault();
    gliding++;
    zoomAbout(e.clientX, e.clientY, k * Math.exp(-e.deltaY * 0.0015));
    apply();
  }, { passive: false });

  /* ---- glide: the one sanctioned camera move ---- */
  let gliding = 0;
  function glide(target: Cam, ms = 620): Promise<void> {
    if (reduced) ms = 0;
    target = { ...target, k: clampK(target.k) };
    const id = ++gliding;
    const s: Cam = { tx, ty, k };
    const t0 = performance.now();
    return new Promise((resolve) => {
      const step = () => {
        if (id !== gliding) return resolve();
        const u = ms === 0 ? 1 : Math.min(1, (performance.now() - t0) / ms);
        const e = 1 - Math.pow(1 - u, 3);
        tx = s.tx + (target.tx - s.tx) * e;
        ty = s.ty + (target.ty - s.ty) * e;
        k = s.k + (target.k - s.k) * e;
        apply();
        u < 1 ? requestAnimationFrame(step) : resolve();
      };
      requestAnimationFrame(step);
    });
  }

  return {
    get: (): Cam => ({ tx, ty, k }),
    set(c: Cam) { tx = c.tx; ty = c.ty; k = clampK(c.k); apply(); },
    glide,
    /** pointer travel since the last pointerdown — >6 means it was a drag, not a click */
    movedSince: () => moved,
  };
}
