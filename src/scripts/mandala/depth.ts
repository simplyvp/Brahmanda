/**
 * The depth layer — a WebGL sky behind the mandala that parallaxes with the
 * camera, so the world reads as space, not a flat sheet. Three star strata
 * drift at different rates as you pan and dive; a faint amber-violet nebula
 * breathes underneath.
 *
 * Fails silently to the CSS background if WebGL is unavailable, and renders
 * a single still frame under prefers-reduced-motion.
 */

import * as THREE from 'three';
import type { Cam } from './camera';

const frag = /* glsl */ `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec3 uCam; // world-space centre x, y, zoom k

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), u.x),
               mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++){ v += a * noise(p); p = rot * p * 2.03; a *= 0.5; }
    return v;
  }

  /* one stratum of stars, parallaxed by depth d (0 = infinitely far) */
  float stars(vec2 px, float d, float density, float size){
    // world offset shrinks with depth; zoom affects near strata more
    vec2 q = px + uCam.xy * d;
    q /= mix(1.0, uCam.z, d * 0.85);
    vec2 g = q * density;
    vec2 cell = floor(g);
    float on = step(0.994, hash(cell));
    vec2 off = fract(g) - 0.5 - (vec2(hash(cell + 1.3), hash(cell + 2.7)) - 0.5) * 0.72;
    float tw = 0.55 + 0.45 * sin(uTime * (0.6 + hash(cell) * 1.2) + hash(cell) * 40.0);
    return on * smoothstep(size, 0.0, length(off)) * tw;
  }

  void main(){
    vec2 px = (gl_FragCoord.xy - uRes * 0.5) / uRes.y; // centred, aspect-safe
    vec3 col = vec3(0.043, 0.035, 0.031); // just above --bg

    // nebula: two lobes, amber below, violet above, drifting very slowly
    vec2 nq = px + uCam.xy * 0.06;
    float n1 = fbm(nq * 1.7 + vec2(uTime * 0.008, 0.0));
    float n2 = fbm(nq * 2.3 - vec2(0.0, uTime * 0.006) + 7.3);
    col += vec3(0.10, 0.066, 0.028) * smoothstep(0.55, 0.95, n1) * 0.55;
    col += vec3(0.055, 0.04, 0.09) * smoothstep(0.6, 1.0, n2) * 0.5;

    // three strata of stars — far, mid, near
    col += vec3(0.75, 0.68, 0.55) * stars(px, 0.08, 26.0, 0.10) * 0.5;
    col += vec3(0.85, 0.76, 0.58) * stars(px, 0.22, 15.0, 0.12) * 0.7;
    col += vec3(0.95, 0.85, 0.62) * stars(px, 0.45, 8.0, 0.14) * 0.9;

    // vignette
    col *= 0.55 + 0.45 * smoothstep(1.25, 0.35, length(px));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function initDepth(canvas: HTMLCanvasElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  } catch {
    return { update: (_: Cam) => {} };
  }

  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uCam: { value: new THREE.Vector3(0, 0, 1) },
  };
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      fragmentShader: frag,
      vertexShader: 'void main(){ gl_Position = vec4(position, 1.0); }',
      uniforms,
    }),
  ));

  const size = () => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    renderer!.setPixelRatio(dpr);
    renderer!.setSize(innerWidth, innerHeight, false);
    uniforms.uRes.value.set(innerWidth * dpr, innerHeight * dpr);
  };
  size();
  addEventListener('resize', size);

  const clock = new THREE.Clock();
  const tick = () => {
    uniforms.uTime.value = clock.getElapsedTime();
    renderer!.render(scene, cam);
    if (!reduced) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    /** feed the mandala camera in: world centre + zoom drive the parallax */
    update(c: Cam) {
      const cx = (innerWidth / 2 - c.tx) / c.k;
      const cy = (innerHeight / 2 - c.ty) / c.k;
      uniforms.uCam.value.set(cx * 0.001, -cy * 0.001, c.k);
      if (reduced) renderer!.render(scene, cam);
    },
  };
}
