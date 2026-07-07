/**
 * Mantra sound layer — fully synthesized (no samples, nothing copyrighted).
 *
 * - Drone: a tanpura-ish bed — three detuned oscillators on Sa–Pa–Sa
 *   through a slow-breathing lowpass filter, very quiet.
 * - chime(): a soft pentatonic strike for node interactions.
 * - omSwell(): a low fundamental that blooms and fades, for deity pages.
 *
 * Muted by default. State persists in localStorage. The AudioContext is
 * only ever created/resumed inside a user gesture (browser autoplay rules).
 */

const KEY = 'brahmanda-sound';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let droneNodes: { stop(): void } | null = null;
let enabled = false;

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
  const out = ac.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(0.05, ac.currentTime + 4); // slow fade in

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 340;
  filter.Q.value = 0.8;
  filter.connect(out);
  out.connect(master!);

  // Sa (A2), Pa, Sa' — the tanpura's open strings, slightly detuned pairs
  const oscs: OscillatorNode[] = [];
  for (const [freq, detune, level] of [
    [110, 0, 0.5], [110, 6, 0.35], [164.81, -4, 0.3], [220, 3, 0.22],
  ] as const) {
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = freq;
    o.detune.value = detune;
    const g = ac.createGain();
    g.gain.value = level;
    o.connect(g).connect(filter);
    o.start();
    oscs.push(o);
  }

  // the filter "breathes" — this is what makes it feel alive, not a buzz
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 130;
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

/** Soft strike for hovers/clicks. Pentatonic over A, gentle and short. */
export function chime(step?: number) {
  if (!enabled || !ctx) return;
  const ac = ctx;
  const PENTA = [0, 2, 4, 7, 9];
  const semis = PENTA[step != null ? step % 5 : Math.floor(Math.random() * 5)] + 12 * 3;
  const f = 110 * Math.pow(2, semis / 12);
  const o = ac.createOscillator();
  o.type = 'sine';
  o.frequency.value = f;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.06, ac.currentTime + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
  o.connect(g).connect(master!);
  o.start();
  o.stop(ac.currentTime + 1);
}

/** A low Om-like bloom: fundamental + octave + a whisper of the twelfth. */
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
 * Wire a toggle button (any element). Updates its text, persists state,
 * and starts/stops the drone. Call once per page.
 */
export function initSound(toggle: HTMLElement) {
  enabled = localStorage.getItem(KEY) === 'on';
  const label = () => (toggle.textContent = enabled ? 'sound · on' : 'sound · off');
  label();

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem(KEY, enabled ? 'on' : 'off');
    label();
    if (enabled) { ensureCtx(); startDrone(); chime(2); }
    else stopDrone();
  });

  // if the user had sound on last visit, begin on their first gesture
  if (enabled) {
    const kick = () => { ensureCtx(); startDrone(); removeEventListener('pointerdown', kick); };
    addEventListener('pointerdown', kick, { once: true });
  }
}
