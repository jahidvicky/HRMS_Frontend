import * as THREE from 'three';
import { Batch } from './geometry.js';

const SKIN = ['#f0c39b', '#dda577', '#c98d5e', '#b0754a', '#e6b588'];
const HAIR = ['#1d1716', '#2b1d18', '#3a251b', '#17181d'];
const TOPS = {
  male: ['#3f7fc1', '#4e9b7a', '#8b98a8', '#c9573c', '#e9e4d8', '#54607a', '#d8a13a'],
  female: ['#c23b6b', '#7a5cc0', '#e08a3c', '#2f9a94', '#d9566b', '#5b8a3c', '#3f6fc4'],
};
const LEGS = ['#2f3e5c', '#3b3b45', '#5a4a3c', '#26324a'];

const ramp = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat);
ramp.needsUpdate = true;
const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
const outline = new THREE.MeshBasicMaterial({ color: '#33211c', side: THREE.BackSide });
outline.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.0055;');
};

function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

export function mesh(batch) {
  const g = batch.geometry(), group = new THREE.Group(), body = new THREE.Mesh(g, toon);
  body.castShadow = true;
  group.add(body, new THREE.Mesh(g, outline));
  return group;
}

export function buildChair(color = '#25262b') {
  const b = new Batch();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    b.limb(0.018, [0, 0.1, 0], [Math.sin(a) * 0.26, 0.06, Math.cos(a) * 0.26], '#3a3b42');
    b.ball(0.032, '#17181c', Math.sin(a) * 0.26, 0.034, Math.cos(a) * 0.26);
  }
  b.tube(0.03, 0.03, 0.32, '#4a4b54', 0, 0.25, 0);
  b.box(0.48, 0.08, 0.46, '#25262b', 0, 0.44, 0, { r: 0.035 });
  b.box(0.44, 0.56, 0.06, color, 0, 0.82, -0.25, { r: 0.03, rx: -0.1 });
  b.limb(0.022, [0, 0.42, -0.2], [0, 0.66, -0.27], '#3a3b42');
  for (const s of [-1, 1]) {
    b.limb(0.018, [s * 0.25, 0.44, -0.04], [s * 0.27, 0.64, -0.04], '#3a3b42');
    b.box(0.055, 0.035, 0.26, '#1c1d21', s * 0.27, 0.655, 0.0, { r: 0.016 });
  }
  return mesh(b);
}

const RISE = 0.27; // how much higher the body is when standing

// A cartoon person that looks towards +z, seated or standing with legs that can walk.
// The look is chosen from the name, so the same person always gets the same hair, skin and clothes.
export function buildPerson({ name, gender: kind, shirt }, { standing = false, carrying = false } = {}) {
  const h = hash(name);
  const pick = (list, shift) => list[(h >>> shift) % list.length];
  const skin = pick(SKIN, 0), hair = pick(HAIR, 4), top = shirt || pick(TOPS[kind], 8), legs = pick(LEGS, 12);
  const style = (h >>> 16) % 3, glasses = (h >>> 19) % 3 === 0;

  const root = new THREE.Group(), upper = new THREE.Group();
  root.add(upper);
  upper.position.y = standing ? RISE : 0;
  const shoe = kind === 'female' ? '#8f3f4d' : '#2a2422';
  const body = new Batch();
  if (!standing) for (const s of [-1, 1]) {
    body.limb(0.082, [s * 0.09, 0.545, 0.1], [s * 0.105, 0.55, 0.36], legs);
    body.limb(0.062, [s * 0.105, 0.53, 0.37], [s * 0.11, 0.16, 0.36], legs);
    body.box(0.11, 0.09, 0.22, shoe, s * 0.11, 0.05, 0.41, { r: 0.04 });
  }
  body.add(new THREE.CapsuleGeometry(0.165, 0.25, 8, 20), top, 0, 0.8, -0.02, { sx: kind === 'male' ? 1.2 : 1.05, sz: 0.85 });
  if (kind !== 'female') body.add(new THREE.CapsuleGeometry(0.15, 0.08, 6, 18), legs, 0, 0.6, 0, { sx: 1.2, sz: 0.9 });
  if (kind !== 'female') body.tube(0.172, 0.172, 0.06, '#2a211d', 0, 0.672, -0.01, { sx: 1.2, sz: 0.9 });
  body.tube(0.055, 0.065, 0.12, skin, 0, 1.06, -0.01);
  if (kind === 'female') {
    body.add(new THREE.CapsuleGeometry(0.17, 0.05, 6, 20), top, 0, 0.6, 0.02, { sx: 1.15, sz: 1.1 });
    if (standing) body.tube(0.17, 0.235, 0.36, top, 0, 0.45, 0, { sz: 0.8 });
    else {
      body.box(0.41, 0.13, 0.32, top, 0, 0.6, 0.15, { r: 0.06, rx: 0.04 });
      body.box(0.412, 0.025, 0.02, '#f3dfb0', 0, 0.575, 0.308, { r: 0.008 });
    }
    body.add(new THREE.TorusGeometry(0.085, 0.02, 8, 24), '#f3dfb0', 0, 1.015, 0.02, { rx: 1.25 });
  } else {
    for (const s of [-1, 1]) body.box(0.09, 0.035, 0.05, '#ffffff', s * 0.045, 1.0, 0.085, { r: 0.012, rz: s * 0.6, rx: 0.4 });
    for (const y of [0.92, 0.83, 0.74]) body.ball(0.011, '#ffffff', 0, y, 0.123);
  }
  upper.add(mesh(body));

  const head = new Batch();
  head.add(new THREE.SphereGeometry(0.185, 28, 22), skin, 0, 0.17, 0, { sx: 0.96, sy: 1.04, sz: 0.95 });
  for (const s of [-1, 1]) {
    head.ball(0.04, skin, s * 0.178, 0.15, 0, { sx: 0.6 });
    head.ball(0.034, '#ffffff', s * 0.066, 0.185, 0.151, { sy: 1.2, sz: 0.5 });
    head.ball(0.021, '#1a1412', s * 0.063, 0.183, 0.166, { sy: 1.25, sz: 0.5 });
    head.ball(0.007, '#ffffff', s * 0.063 + 0.008, 0.195, 0.177);
    head.box(0.062, 0.014, 0.014, hair, s * 0.068, 0.247, 0.157, { r: 0.006, rz: -s * 0.12, ry: s * 0.35 });
    head.ball(0.026, '#e98e7c', s * 0.105, 0.115, 0.13, { sz: 0.35, sy: 0.7, ry: s * 0.6 });
    if (kind === 'female') {
      head.ball(0.013, '#f2c14e', s * 0.185, 0.095, 0.01);
      head.box(0.03, 0.01, 0.01, '#1a1412', s * 0.1, 0.214, 0.15, { r: 0.004, rz: s * 0.5 });
    }
    if (glasses) {
      head.add(new THREE.TorusGeometry(0.048, 0.007, 8, 24), '#1b1b22', s * 0.066, 0.183, 0.18, { ry: s * 0.2 });
      head.limb(0.006, [s * 0.112, 0.19, 0.165], [s * 0.18, 0.18, 0.02], '#1b1b22');
    }
  }
  if (glasses) head.box(0.03, 0.01, 0.01, '#1b1b22', 0, 0.19, 0.188, { r: 0.004 });
  head.ball(0.021, skin, 0, 0.14, 0.178);
  head.add(new THREE.TorusGeometry(0.042, 0.0075, 8, 18, Math.PI), kind === 'female' ? '#b5314a' : '#7c3a30', 0, 0.105, 0.162, { rz: Math.PI, rx: 0.2 });

  const cap = (r, reach, tilt) => head.add(new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, reach), hair, 0, 0.18, -0.006, { rx: tilt });
  if (kind === 'male') {
    cap(0.2, 1.6, -0.5);
    if (style === 0) for (let i = -2; i <= 2; i++) head.ball(0.055, hair, i * 0.05, 0.335 - Math.abs(i) * 0.012, 0.1, { sz: 1.3 });
    if (style === 1) head.ball(0.12, hair, 0.045, 0.33, 0.03, { sy: 0.5, sx: 1.25, rz: -0.25 });
    if (style === 2) for (let i = 0; i < 11; i++) head.ball(0.05, hair, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i * 2), 0.36 - i * 0.004, Math.cos(i * 2.4) * 0.03 * Math.sqrt(i * 2));
    if ((h >>> 22) % 2) head.add(new THREE.SphereGeometry(0.187, 24, 10, 0, Math.PI, 2.2, 0.62), hair, 0, 0.168, 0.002, { ry: 0, sx: 0.97, sz: 0.96 });
  } else {
    cap(0.202, 1.72, -0.55);
    for (const s of [-1, 1]) head.ball(0.075, hair, s * 0.1, 0.3, 0.09, { sy: 0.6, rz: -s * 0.75 });
    if (style === 0) {
      head.add(new THREE.CapsuleGeometry(0.13, 0.22, 8, 18), hair, 0, 0.02, -0.09, { sx: 1.3, sz: 0.62 });
      for (const s of [-1, 1]) head.limb(0.042, [s * 0.168, 0.2, -0.01], [s * 0.155, -0.06, 0.03], hair);
    } else if (style === 1) {
      head.add(new THREE.TorusGeometry(0.04, 0.018, 8, 16), '#f0592a', 0, 0.27, -0.2, { rx: 0.4 });
      head.limb(0.06, [0, 0.25, -0.24], [0, -0.06, -0.26], hair);
      head.ball(0.045, hair, 0, -0.12, -0.25);
    } else {
      head.ball(0.095, hair, 0, 0.37, -0.1);
      head.add(new THREE.TorusGeometry(0.075, 0.015, 8, 20), '#f3b83f', 0, 0.325, -0.075, { rx: 1.0 });
    }
  }
  const headGroup = mesh(head);
  headGroup.position.set(0, 1.06, 0);
  upper.add(headGroup);

  const arms = [-1, 1].map(s => {
    const a = new Batch();
    const sleeve = kind === 'male' && style === 1 ? skin : top;
    if (standing && !carrying) {
      a.limb(0.057, [0, 0, 0], [s * 0.05, -0.23, 0], top);
      a.limb(0.046, [s * 0.05, -0.23, 0], [s * 0.055, -0.42, 0.06], sleeve);
      a.ball(0.047, skin, s * 0.055, -0.47, 0.075, { sy: 1.15, sx: 0.8 });
    } else {
      a.limb(0.057, [0, 0, 0], [s * 0.035, -0.2, 0.13], top);
      a.limb(0.046, [s * 0.035, -0.2, 0.13], [-s * 0.06, -0.17, 0.34], sleeve);
      a.ball(0.047, skin, -s * 0.075, -0.165, 0.4, { sz: 1.15, sy: 0.8 });
    }
    const g = mesh(a);
    g.position.set(s * (kind === 'male' ? 0.215 : 0.19), 0.965, 0);
    upper.add(g);
    return g;
  });

  const walkingLegs = standing ? [-1, 1].map(s => {
    const l = new Batch();
    l.limb(0.08, [0, 0, 0], [0, -0.38, 0.01], legs);
    l.limb(0.062, [0, -0.38, 0.01], [0, -0.72, 0], legs);
    l.box(0.11, 0.09, 0.23, shoe, 0, -0.795, 0.045, { r: 0.04 });
    const g = mesh(l);
    g.position.set(s * 0.09, 0.84, 0);
    root.add(g);
    return g;
  }) : [];

  return { root, upper, head: headGroup, arms, legs: walkingLegs, phase: (h % 628) / 100 };
}

// A round tray with glasses of water, held in front of a person who carries.
export function buildTray(count) {
  const plate = new Batch();
  plate.tube(0.2, 0.17, 0.025, '#b8bec6', 0, 0, 0);
  const root = mesh(plate);
  root.position.set(0, 0.86, 0.42);
  const glasses = Array.from({ length: count }, (_, i) => {
    const g = buildGlass(), a = i / count * Math.PI * 2;
    g.position.set(Math.sin(a) * 0.1, 0.013, Math.cos(a) * 0.1);
    root.add(g);
    return g;
  });
  return { root, glasses };
}

export function buildGlass() {
  const b = new Batch();
  b.tube(0.036, 0.028, 0.11, '#dff1f8', 0, 0.055, 0);
  b.tube(0.032, 0.032, 0.004, '#7cc4e6', 0, 0.111, 0);
  return mesh(b);
}
