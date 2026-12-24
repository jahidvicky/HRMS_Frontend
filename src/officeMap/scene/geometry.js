import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Collects many small shapes and joins them into one mesh, so the whole office
// is a handful of draw calls and stays smooth on a phone.
export class Batch {
  constructor() { this.parts = []; }

  add(geometry, color, x = 0, y = 0, z = 0, o = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
      new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1),
    );
    if (o.parent) m.premultiply(o.parent);
    g.applyMatrix4(m);
    this.parts.push([g, new THREE.Color(color)]);
    return this;
  }

  box(w, h, d, color, x, y, z, o = {}) {
    const r = Math.min(o.r ?? 0.02, w / 2.01, h / 2.01, d / 2.01);
    return this.add(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), color, x, y, z, o);
  }

  ball(r, color, x, y, z, o = {}) { return this.add(new THREE.SphereGeometry(r, r > 0.05 ? 18 : 10, r > 0.05 ? 13 : 8), color, x, y, z, o); }

  tube(r0, r1, h, color, x, y, z, o = {}) { return this.add(new THREE.CylinderGeometry(r0, r1, h, 18), color, x, y, z, o); }

  limb(r, a, b, color, parent) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p);
    const e = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    const c = p.add(q).multiplyScalar(0.5);
    return this.add(new THREE.CapsuleGeometry(r, d.length(), 3, 10), color, c.x, c.y, c.z, { rx: e.x, ry: e.y, rz: e.z, parent });
  }

  geometry() {
    let n = 0;
    for (const [g] of this.parts) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let i = 0;
    for (const [g, c] of this.parts) {
      const k = g.attributes.position.count;
      pos.set(g.attributes.position.array, i * 3);
      nor.set(g.attributes.normal.array, i * 3);
      uv.set(g.attributes.uv.array, i * 2);
      for (let j = i; j < i + k; j++) c.toArray(col, j * 3);
      i += k;
      g.dispose();
    }
    this.parts = [];
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return out;
  }
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
