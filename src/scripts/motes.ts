/**
 * Motes — the himachal.cloud firefly pattern (DESIGN-INSPIRATION §1), as a
 * cheap 2D canvas so it can tint per abode/realm without a WebGL context.
 * Fireflies on the Devata side, star-dust on the Darshana side — same code,
 * different color and drift.
 */

type Mote = { x: number; y: number; r: number; vx: number; vy: number; ph: number };

export function initMotes(
  canvas: HTMLCanvasElement,
  { color = '232,180,92', count = 80, up = true }: { color?: string; count?: number; up?: boolean } = {},
) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const size = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  addEventListener('resize', size);

  const spawn = (anywhere: boolean): Mote => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : up ? h + 5 : -5,
    r: 0.6 + Math.random() * 1.7,
    vx: (Math.random() - 0.5) * 0.12,
    vy: (up ? -1 : 1) * (0.06 + Math.random() * 0.22),
    ph: Math.random() * Math.PI * 2,
  });
  const motes = Array.from({ length: count }, () => spawn(true));

  let t = 0;
  let raf = 0;
  const tick = () => {
    t += 0.016;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx + Math.sin(t * 0.7 + m.ph) * 0.09;
      m.y += m.vy;
      if (m.y < -6 || m.y > h + 6 || m.x < -8 || m.x > w + 8) motes[i] = spawn(false);
      const a = 0.1 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.6 + m.ph));
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},${a.toFixed(3)})`;
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(tick);
  });
  raf = requestAnimationFrame(tick);
}
