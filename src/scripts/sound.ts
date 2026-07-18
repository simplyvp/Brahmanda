/**
 * Mantra sound layer — fully synthesized (no samples, nothing copyrighted).
 *
 * Each realm has its own voice, chosen by the `mode` passed to initSound():
 *
 *  - devata   → devotional, surrendering: low and warm, a Sa–Pa–Sa tanpura
 *               over a sub-octave that grounds it; slow warm breathing;
 *               rounded komal-pentatonic chimes. It settles you downward.
 *  - darshana → curious, expansive: higher and airy, open fifths and octave
 *               plus a high shimmer; brighter, faster breathing; wide stereo;
 *               bright major-pentatonic chimes. It opens outward.
 *
 * Muted by default; state persists in localStorage; the AudioContext is only
 * created/resumed inside a user gesture (browser autoplay rules).
 */

type Mode = 'devata' | 'darshana' | 'neutral';

interface Voice { freq: number; detune?: number; level: number; type: OscillatorType; }
interface ModeCfg {
  droneGain: number;
  filterBase: number;
  filterQ: number;
  lfoRate: number;
  lfoDepth: number;
  voices: Voice[];
  spread: number; // stereo width 0..1
  chimeType: OscillatorType;
  chimeBase: number;
  chimeScale: number[]; // semitone offsets
  chimeLevel: number;
  chimeDecay: number;
}

const CFG: Record<Mode, ModeCfg> = {
  // devotional · surrendering — the ground, and the fifth above it
  devata: {
    droneGain: 0.05,
    filterBase: 300, filterQ: 0.9,
    lfoRate: 0.05, lfoDepth: 90,
    voices: [
      { freq: 55,     level: 0.34, type: 'sine' },      // sub — gravity
      { freq: 110,    level: 0.5,  type: 'sawtooth' },   // Sa
      { freq: 110,    detune: 5,  level: 0.34, type: 'sawtooth' },
      { freq: 164.81, detune: -3, level: 0.28, type: 'sawtooth' }, // Pa
      { freq: 220,    detune: 3,  level: 0.2,  type: 'sawtooth' }, // Sa'
    ],
    spread: 0.22,
    chimeType: 'sine',
    chimeBase: 220,               // A3
    chimeScale: [0, 3, 5, 7, 10], // komal pentatonic — devotional
    chimeLevel: 0.06,
    chimeDecay: 1.15,
  },
  // curious · expansive — open intervals reaching upward
  darshana: {
    droneGain: 0.044,
    filterBase: 680, filterQ: 0.5,
    lfoRate: 0.09, lfoDepth: 260,
    voices: [
      { freq: 146.83, level: 0.4,  type: 'triangle' }, // Sa (D)
      { freq: 220.0,  detune: -4, level: 0.3,  type: 'triangle' }, // Pa
      { freq: 293.66, detune: 4,  level: 0.24, type: 'triangle' }, // Sa'
      { freq: 440.0,  detune: 6,  level: 0.1,  type: 'sine' },     // shimmer
      { freq: 587.33, detune: -6, level: 0.055, type: 'sine' },    // airy partial
    ],
    spread: 0.6,
    chimeType: 'triangle',
    chimeBase: 293.66,           // D4 — brighter
    chimeScale: [0, 2, 4, 7, 9], // major pentatonic — open, curious
    chimeLevel: 0.05,
    chimeDecay: 1.45,
  },
  neutral: {
    droneGain: 0.05, filterBase: 340, filterQ: 0.8, lfoRate: 0.06, lfoDepth: 120,
    voices: [
      { freq: 110, level: 0.5, type: 'sawtooth' },
      { freq: 164.81, detune: -3, level: 0.28, type: 'sawtooth' },
      { freq: 220, detune: 3, level: 0.2, type: 'sawtooth' },
    ],
    spread: 0.3, chimeType: 'sine', chimeBase: 220, chimeScale: [0, 2, 5, 7, 9], chimeLevel: 0.06, chimeDecay: 1.1,
  },
};

const KEY = 'brahmanda-sound';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let droneNodes: { stop(): void } | null = null;
let enabled = false;
let mode: Mode = 'neutral';

function ensureCtx() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function startDrone() {
  if (droneNodes || !enabled) return;
  const ac = ensureCtx();
  const cfg = CFG[mode];

  const out = ac.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(cfg.droneGain, ac.currentTime + 4); // slow fade in

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cfg.filterBase;
  filter.Q.value = cfg.filterQ;
  filter.connect(out);
  out.connect(master!);

  const oscs: OscillatorNode[] = [];
  cfg.voices.forEach((v, i) => {
    const o = ac.createOscillator();
    o.type = v.type;
    o.frequency.value = v.freq;
    o.detune.value = v.detune ?? 0;
    const g = ac.createGain();
    g.gain.value = v.level;
    const pan = ac.createStereoPanner();
    // spread voices across the field — wider for darshana's expansiveness
    pan.pan.value = cfg.spread * (i % 2 === 0 ? -1 : 1) * (0.3 + (i / cfg.voices.length) * 0.7);
    o.connect(g).connect(pan).connect(filter);
    o.start();
    oscs.push(o);
  });

  // the filter "breathes" — the drone feels alive, not a static buzz
  const lfo = ac.createOscillator();
  lfo.frequency.value = cfg.lfoRate;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = cfg.lfoDepth;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();

  droneNodes = {
    stop() {
      out.gain.cancelScheduledValues(ac.currentTime);
      out.gain.linearRampToValueAtTime(0, ac.currentTime + 1.2);
      setTimeout(() => { oscs.forEach((o) => o.stop()); lfo.stop(); out.disconnect(); }, 1400);
    },
  };
}

function stopDrone() {
  droneNodes?.stop();
  droneNodes = null;
}

export function isSoundOn() {
  return enabled;
}

/** Soft strike for hovers/clicks, in the current realm's scale and timbre. */
export function chime(step?: number) {
  if (!enabled || !ctx) return;
  const ac = ctx;
  const cfg = CFG[mode];
  const scale = cfg.chimeScale;
  const idx = step != null ? ((step % scale.length) + scale.length) % scale.length : Math.floor(Math.random() * scale.length);
  const f = cfg.chimeBase * Math.pow(2, scale[idx] / 12);
  const o = ac.createOscillator();
  o.type = cfg.chimeType;
  o.frequency.value = f;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(cfg.chimeLevel, ac.currentTime + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + cfg.chimeDecay);
  const pan = ac.createStereoPanner();
  pan.pan.value = cfg.spread * (Math.random() * 2 - 1);
  o.connect(g).connect(pan).connect(master!);
  o.start();
  o.stop(ac.currentTime + cfg.chimeDecay + 0.1);
}

/**
 * A low Om-like bloom — fundamental + octave + a whisper of the twelfth.
 * Used on deity pages (devata); warm and enveloping.
 */
export function omSwell() {
  if (!enabled || !ctx) return;
  const ac = ctx;
  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, ac.currentTime);
  out.gain.exponentialRampToValueAtTime(0.09, ac.currentTime + 2.2);
  out.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 6.5);
  out.connect(master!);
  for (const [mult, lvl] of [[1, 1], [2, 0.3], [3, 0.12]] as const) {
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.value = 68 * mult;
    const g = ac.createGain();
    g.gain.value = lvl;
    o.connect(g).connect(out);
    o.start();
    o.stop(ac.currentTime + 7);
  }
}

/**
 * Wire a toggle button and select this page's realm voice.
 * Call once per page: initSound(button, 'devata' | 'darshana').
 */
export function initSound(toggle: HTMLElement, m: Mode = 'neutral') {
  mode = m;
  enabled = localStorage.getItem(KEY) === 'on';

  // The toggle is a SoundGlyph icon; its data-state drives the visual:
  //   off — still · on — rippling · armed — on last visit, waiting for the
  //   first gesture browsers require before audio may start.
  const running = () => !!ctx && ctx.state === 'running' && !!droneNodes;
  const setState = (s: 'off' | 'on' | 'armed') => toggle.setAttribute('data-state', s);
  const reflect = () => setState(enabled ? (running() ? 'on' : 'armed') : 'off');
  reflect();

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem(KEY, enabled ? 'on' : 'off');
    if (enabled) { ensureCtx(); startDrone(); chime(2); setState('on'); }
    else { stopDrone(); setState('off'); }
  });

  // if sound was on last visit, begin on the first user gesture anywhere —
  // the icon pulses in its "armed" state until that touch lands
  if (enabled) {
    const kick = () => { ensureCtx(); startDrone(); setState('on'); };
    addEventListener('pointerdown', kick, { once: true });
  }
}
