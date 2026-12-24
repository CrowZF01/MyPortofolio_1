import { butterfly } from './butterfly';
import { ease, mix, still } from './maths';
import { scroll } from './scroll';
import { onResize, skyCanvas, small, view } from './view';

const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const palette = (top: string, middle: string, bottom: string, light: string, x: number, y: number, strength: number) => [
  ...hex(top),
  ...hex(middle),
  ...hex(bottom),
  ...hex(light),
  x,
  y,
  strength,
];

/** Colours of the sky per place, then where its light stands and how strong it is. */
const SKIES = {
  opening: palette('#3A42C2', '#7B84F2', '#D987DA', '#F1F0FF', 0.62, 0.62, 0.8),
  projects: palette('#3348C4', '#6C86EE', '#A272E0', '#E4EDF9', 0.6, 0.66, 0.7),
  skills: palette('#3631AA', '#7560DA', '#BF69C9', '#CFC4FF', 0.6, 0.55, 0.5),
  road: palette('#2C7FD0', '#38AFD6', '#5B52CC', '#DFFFF8', 0.5, 0.62, 0.36),
  album: palette('#4A3FC4', '#A67CF0', '#F08FC4', '#FFE1F2', 0.6, 0.6, 0.44),
  ending: palette('#2E2A96', '#4A3FB4', '#5B49BC', '#B9A8FF', 0.5, 0.3, 0.1),
};
export type Sky = keyof typeof SKIES;

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// Clouds made of noise bent by noise, a light with rays, and a dent under the butterfly.
const FRAGMENT = `
precision highp float;
uniform vec2 size, mouse;
uniform float time, drift;
uniform vec3 top, middle, bottom, light, sun;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float clouds(vec2 p) {
  float v = 0., w = .5;
  for (int i = 0; i < 4; i++) {
    v += w * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    w *= .5;
  }
  return v;
}
void main() {
  vec2 u = gl_FragCoord.xy / size;
  float wide = size.x / size.y;
  vec2 q = vec2(u.x * wide, u.y), m = vec2(mouse.x * wide, mouse.y), e = q - m;
  float near = dot(e, e);
  q += e * exp(-near * 18.) * .16;

  vec2 bend = vec2(clouds(q * 1.7 + vec2(time * .035, drift)), clouds(q * 1.7 + vec2(5.2, -time * .03 + drift)));
  float z = clouds(q * 2.1 + bend * 1.9 + vec2(-time * .05, drift * 1.4));
  vec3 o = mix(bottom, middle, smoothstep(0., .52, u.y + (z - .5) * .35));
  o = mix(o, top, smoothstep(.42, 1., u.y + (bend.x - .5) * .4));
  o *= .55 + .85 * z;

  vec2 d = q - vec2(sun.x * wide, sun.y);
  float l = length(d) * max(1., 1.35 / wide);
  o += light * sun.z * (exp(-l * l * 7.) * .75 + exp(-l * l * 1.6) * .28) * (.6 + .8 * z);
  float angle = atan(d.x, d.y);
  float rays = noise(vec2(angle * 7. + time * .05, time * .07)) * noise(vec2(angle * 17. - time * .08, 3.));
  o += light * sun.z * rays * exp(-l * 1.7) * .5;

  o += light * exp(-near * 22.) * .20;
  o += (hash(gl_FragCoord.xy + fract(time)) - .5) / 90.;
  gl_FragColor = vec4(o, 1.);
}`;

const gl = skyCanvas.getContext('webgl', { antialias: false, alpha: false });
const program = gl && compile(gl);
let working = !!program;
const uniform = (name: string) => gl!.getUniformLocation(program!, name);
const at = program && {
  size: uniform('size'),
  mouse: uniform('mouse'),
  time: uniform('time'),
  drift: uniform('drift'),
  colours: ['top', 'middle', 'bottom', 'light', 'sun'].map(uniform),
};

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  return program;
}

skyCanvas.addEventListener('webglcontextlost', () => {
  working = false;
});

onResize(() => {
  if (!working || !gl) return;
  const k = small() ? 0.5 : 0.42;
  skyCanvas.width = view.w * k;
  skyCanvas.height = view.h * k;
  gl.viewport(0, 0, skyCanvas.width, skyCanvas.height);
  due = false; // the canvas is empty now
});

/** The sky moves slowly, so every other frame is enough. */
let due = false;

const now = SKIES.opening.slice();
let time = 0;

/**
 * Paints the sky, moving from the opening's colours to each given sky by its weight (0 to 1).
 * `hidden` says that something covers all of it. Then only its colours move on.
 */
export function drawSky(dt: number, towards: [Sky, number][], hidden: boolean) {
  due = !due;
  if (due) paintSky(dt * 2, towards, hidden);
  else if (!hidden && Math.abs(scroll.speed) > 12) paintSky(0, towards, false);
}

function paintSky(dt: number, towards: [Sky, number][], hidden: boolean) {
  const target = SKIES.opening.slice();
  for (const [name, weight] of towards)
    if (weight > 0) target.forEach((v, i) => (target[i] = mix(v, SKIES[name][i], weight)));
  const e = ease(dt, 14);
  now.forEach((v, i) => (now[i] = mix(v, target[i], e)));

  if (!working || !gl || !at) {
    // No WebGL: the same colours as a plain gradient.
    const c = (i: number) => `rgb(${now.slice(i, i + 3).map((v) => Math.floor(v * 255))})`;
    skyCanvas.style.background = `linear-gradient(${c(0)},${c(3)},${c(6)})`;
    return;
  }
  if (!still) time += dt;
  skyCanvas.style.visibility = hidden ? 'hidden' : '';
  if (hidden) return;
  gl.uniform2f(at.size, skyCanvas.width, skyCanvas.height);
  gl.uniform2f(at.mouse, butterfly.x / view.w, 1 - butterfly.y / view.h);
  gl.uniform1f(at.time, time);
  gl.uniform1f(at.drift, (scroll.y / view.h) * 0.12);
  at.colours.forEach((u, i) => gl.uniform3fv(u, now.slice(i * 3, i * 3 + 3)));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
