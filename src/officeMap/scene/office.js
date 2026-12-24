import * as THREE from 'three';
import { Batch, canvasTexture } from './geometry.js';
import { buildChair, buildPerson } from './people.js';
import { WALL_HEIGHT, SIZE, rooms, walls, desks, unusedDesks, deskById } from './layout.js';

const FACING = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const CUT = 1.1;            // walls are cut at this height in the top view
const EYE = 1.52;
const BODY = 0.2;           // how close the visitor can get to things
const CELL = 0.2;           // path-finding grid
const WHITE = '#f7f5f0', DARK = '#3b2620', ORANGE = '#f0731f', WOOD = '#8a5232', PALE = '#e6c99a';
const FONT = '"Baloo 2", "Trebuchet MS", sans-serif';

const dir = d => FACING[d.face];
const angleOf = d => Math.atan2(...dir(d));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

export class OfficeMap extends EventTarget {
  constructor(container) {
    super();
    this.container = container;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.canvas = this.renderer.domElement;
    container.append(this.canvas);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#bfe0ea');
    this.camera = new THREE.PerspectiveCamera(64, 1, 0.05, 120);
    this.camera.rotation.order = 'YXZ';
    this.inside = new THREE.Group();   // upper walls and ceiling, hidden in the top view
    this.above = new THREE.Group();    // things that only the top view shows
    this.scene.add(this.inside, this.above);

    this.blocks = [];
    this.seats = new Map();
    this.keys = new Set();
    this.pad = { x: 0, z: 0 };
    this.mode = 'walk';
    this.selected = null;
    this.hovered = this.mouse = null;
    this.path = null;
    this.me = { ...rooms[0].stand, pitch: -0.05 };
    this.orbit = { x: 4.57, z: 9.2, yaw: 0, tilt: 1.12, dist: 21.5 };

    this.light();
    this.buildRooms();
    this.buildFurniture();
    this.buildWhiteboard();
    this.buildDesks();
    this.buildTopView();
    this.buildGrid();
    this.setPeople({});
    this.setMode('walk');
    this.listen();

    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(container);
    this.resize();
    this.clock = new THREE.Clock();
    this.start();
  }

  start() { this.renderer.setAnimationLoop(() => { this.step(Math.min(this.clock.getDelta(), 0.1)); this.render(); }); }
  stop() { this.renderer.setAnimationLoop(null); }
  render() { this.renderer.render(this.scene, this.camera); }

  // Frees the graphics memory and the page's key listeners when the visitor leaves the page.
  destroy() {
    this.stop();
    this.listeners.abort();
    this.resizer.disconnect();
    this.scene.traverse(o => {
      o.geometry?.dispose();
      for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); }
      o.shadow?.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 76 : 62;
    this.camera.updateProjectionMatrix();
    this.fit = Math.max(1, 0.8 / this.camera.aspect);
  }

  /* ---------- building the office ---------- */

  light() {
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#e6dcd2', 2.75));
    const sun = new THREE.DirectionalLight('#fff6e8', 1.35);
    sun.position.set(9.1, 16, 14.85);
    sun.target.position.set(5.1, 0, 8.25);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12.5, bottom: -12.5, near: 1, far: 40 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 5;
    this.scene.add(sun, sun.target);
  }

  put(batch, parent = this.scene, options = {}) {
    if (!batch.parts.length) return null;
    const { shadow = true, basic, ...material } = options;
    const Material = basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
    const m = new THREE.Mesh(batch.geometry(), new Material({ vertexColors: true, ...material }));
    m.castShadow = shadow;
    m.receiveShadow = !basic;
    parent.add(m);
    return m;
  }

  block(x0, z0, x1, z1) { this.blocks.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); }

  picture(texture, w, h, x, y, z, ry, parent = this.inside) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    parent.add(m);
    return m;
  }

  buildRooms() {
    const planks = canvasTexture(1024, 1024, (c, w, h) => {
      const tones = ['#a4694a', '#9a6142', '#ad7352', '#93593c', '#a66d4c'];
      for (let r = 0; r < 12; r++) for (let i = -1; i < 4; i++) {
        c.fillStyle = tones[(r * 7 + i * 3 + 10) % 5];
        c.fillRect(i * 300 + (r * 137) % 300, r * h / 12, 300, h / 12);
        c.fillStyle = 'rgba(60,28,14,.28)';
        c.fillRect(i * 300 + (r * 137) % 300, r * h / 12, 3, h / 12);
        c.fillRect(0, r * h / 12, w, 2);
      }
    });
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
    const floor = new Batch(), ceiling = new Batch(), lamps = new Batch();
    for (const r of rooms) {
      const w = r.x1 - r.x0, d = r.z1 - r.z0, g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.4, uv.getY(i) * d / 2.4);
      floor.add(g, '#ffffff', (r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2, { rx: -Math.PI / 2 });
      ceiling.add(new THREE.PlaneGeometry(w, d), '#f3f1ec', (r.x0 + r.x1) / 2, WALL_HEIGHT, (r.z0 + r.z1) / 2, { rx: Math.PI / 2 });
      for (let x = r.x0 + 0.6; x < r.x1; x += 0.6) ceiling.box(0.02, 0.006, d, '#d9d5cc', x, WALL_HEIGHT - 0.003, (r.z0 + r.z1) / 2, { r: 0 });
      for (let z = r.z0 + 0.6; z < r.z1; z += 0.6) ceiling.box(w, 0.006, 0.02, '#d9d5cc', (r.x0 + r.x1) / 2, WALL_HEIGHT - 0.003, z, { r: 0 });
      const nx = Math.round(w / 2.6), nz = Math.round(d / 2.4);
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++)
        lamps.box(0.34, 0.02, 0.34, '#ffffff', r.x0 + w * (i + 0.5) / nx, WALL_HEIGHT - 0.01, r.z0 + d * (k + 0.5) / nz, { r: 0 });
    }
    this.floor = this.put(floor, this.scene, { map: planks, shadow: false });
    this.put(ceiling, this.inside, { shadow: false, emissive: '#5a5a58' });
    this.put(lamps, this.inside, { basic: true, shadow: false });

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ color: '#86b283' }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.12;
    ground.receiveShadow = true;
    const slab = new Batch();
    for (const r of rooms) slab.box(r.x1 - r.x0 + 0.16, 0.1, r.z1 - r.z0 + 0.16, '#cfc6b8', (r.x0 + r.x1) / 2, -0.056, (r.z0 + r.z1) / 2, { r: 0 });
    slab.box(2.4, 0.08, 2.1, '#d9cfbf', -1.2, -0.07, 11.4, { r: 0.02 });
    this.scene.add(ground);
    this.put(slab);

    const low = new Batch(), high = new Batch(), cap = new Batch(), glass = new Batch();
    const T = 0.06;
    for (const { from: [x0, z0], to: [x1, z1], openings = [] } of walls) {
      const flat = z0 === z1, length = flat ? x1 - x0 : z1 - z0;
      const piece = (batch, a, b, y0, y1, color, t = T, r = 0) => {
        const m = (a + b) / 2, l = b - a;
        if (l <= 0.001) return;
        batch.box(flat ? l : t, y1 - y0, flat ? t : l, color, flat ? x0 + m : x0, (y0 + y1) / 2, flat ? z0 : z0 + m, { r });
      };
      const solid = (a, b) => {
        piece(low, a, b, 0, CUT, WHITE);
        piece(low, a, b, 0, 0.1, DARK, T + 0.03);
        piece(high, a, b, CUT - 0.02, WALL_HEIGHT, WHITE);
        piece(cap, a, b, CUT, CUT + 0.03, DARK, T + 0.02);
        if (flat) this.block(x0 + a, z0 - T / 2, x0 + b, z0 + T / 2); else this.block(x0 - T / 2, z0 + a, x0 + T / 2, z0 + b);
      };
      let at = -T / 2;
      for (const o of openings) {
        const a = o.at - o.width / 2, b = o.at + o.width / 2, F = 0.07;
        solid(at, a);
        at = b;
        const isWindow = o.kind === 'window', top = isWindow ? 2.2 : 2.12;
        piece(high, a, b, top, WALL_HEIGHT, WHITE);
        piece(high, a - F, b + F, top, top + F, DARK, T + 0.06);
        for (const [p, q] of [[a - F, a + 0.012], [b - 0.012, b + F]]) {
          piece(low, p, q, isWindow ? 0.98 : 0, CUT, DARK, T + 0.06);
          piece(high, p, q, CUT, top, DARK, T + 0.06);
        }
        if (isWindow) {
          piece(low, a, b, 0, 1, WHITE);
          piece(low, a, b, 0, 0.1, DARK, T + 0.03);
          piece(low, a - F, b + F, 0.98, 1.05, DARK, T + 0.06);
          piece(high, o.at - 0.02, o.at + 0.02, CUT, top, DARK, 0.05);
          piece(glass, a, b, CUT, top, '#4d5b60', 0.02);
          this.block(x0 - T / 2, z0 + a, x0 + T / 2, z0 + b);
        } else if (o.kind === 'entrance') {
          piece(glass, a, b, 0.02, CUT, '#7fb7b0', 0.025);
          piece(high, o.at - 0.025, o.at + 0.025, CUT, top, DARK, 0.05);
          piece(low, o.at - 0.025, o.at + 0.025, 0, CUT, DARK, 0.05);
          if (flat) this.block(x0 + a, z0 - T / 2, x0 + b, z0 + T / 2); else this.block(x0 - T / 2, z0 + a, x0 + T / 2, z0 + b);
          const pane = new Batch();
          piece(pane, a, b, CUT, top, '#7fb7b0', 0.025);
          this.put(pane, this.inside, { transparent: true, opacity: 0.45, shadow: false });
          for (const s of [-0.09, 0.09]) {
            const [hx, hz] = flat ? [x0 + o.at + s, z0 - 0.06] : [x0 + 0.06, z0 + o.at + s];
            high.limb(0.014, [hx, 1.1, hz], [hx, 1.35, hz], '#c9ccd2');
          }
        } else if (o.kind !== 'gap') {
          // The door stands open, folded back against the wall.
          const isGlass = o.kind === 'glassdoor', hinge = isGlass || flat || o.hinge === 'end' ? b - 0.05 : a + 0.05, L = o.width - 0.06;
          const px = flat ? x0 + hinge : x0, pz = flat ? z0 : z0 + hinge;
          const side = flat ? -1 : 1;
          const cx = flat ? px : px + side * L / 2, cz = flat ? pz + side * L / 2 : pz;
          const size = (w, h, t) => flat ? [t, h, w] : [w, h, t];
          if (isGlass) {
            glass.box(...size(L - 0.1, 1.95, 0.02), '#8fc0b8', cx, 1.03, cz, { r: 0 });
            for (const e of [-1, 1]) low.box(...size(0.06, 2.05, 0.05), '#e7e9ec', cx + (flat ? 0 : e * (L / 2 - 0.03)), 1.04, cz + (flat ? e * (L / 2 - 0.03) : 0), { r: 0.01 });
          } else {
            low.box(...size(L, 2.05, 0.045), '#7a4429', cx, 1.04, cz, { r: 0.01 });
            low.ball(0.03, '#d8c07a', cx + (flat ? -0.05 : side * (L / 2 - 0.09)), 1.0, cz + (flat ? side * (L / 2 - 0.09) : 0.05));
          }
        }
      }
      solid(at, length + T / 2);
    }
    this.lowWalls = this.put(low);
    this.highWalls = this.put(high, this.inside, { shadow: false });
    this.put(cap, this.above, { shadow: false });
    this.put(glass, this.scene, { transparent: true, opacity: 0.5, shadow: false });
  }

  buildFurniture() {
    const b = new Batch(), up = new Batch();

    const ac = (x, z, ry) => {
      const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 2.42, z);
      up.box(1.0, 0.3, 0.22, '#fbf9f2', 0, 0, 0.11, { r: 0.05, parent: m });
      up.box(0.9, 0.035, 0.03, '#4a4a4a', 0, -0.1, 0.215, { r: 0.01, parent: m });
      up.box(0.09, 0.03, 0.01, '#35b06a', 0.38, 0.06, 0.222, { r: 0, parent: m });
    };
    ac(9.1, 14.3, -Math.PI / 2); ac(9.1, 0.3, -Math.PI / 2); ac(7.9, 3.68, 0); ac(0.03, 0.4, Math.PI / 2);

    const fan = (x, z, ry) => {
      const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 2.1, z);
      up.limb(0.03, [0, 0, 0], [0, 0.02, 0.2], '#d6d6d2', m);
      for (const r of [0.27, 0.19, 0.1]) up.add(new THREE.TorusGeometry(r, 0.008, 6, 32), '#8b8f94', 0, 0.02, 0.3, { parent: m });
      for (let i = 0; i < 12; i++) up.limb(0.004, [0, 0.02, 0.33], [Math.sin(i * Math.PI / 6) * 0.27, 0.02 + Math.cos(i * Math.PI / 6) * 0.27, 0.3], '#a5a9ad', m);
      for (let i = 0; i < 3; i++) up.ball(0.11, '#c3ccd1', Math.sin(i * 2.09) * 0.12, 0.02 + Math.cos(i * 2.09) * 0.12, 0.27, { sz: 0.08, sx: 0.8, parent: m });
      up.ball(0.045, '#5f656b', 0, 0.02, 0.32, { parent: m });
    };
    fan(9.1, 12.8, -Math.PI / 2); fan(3.97, -1.95, -Math.PI / 2); fan(4.03, 3.08, Math.PI / 2); fan(1.5, 18.87, Math.PI);

    // Work area: row A along the panelled south wall, rows B and C on both sides of a partition near the meeting room.
    const mid = 6.4, wallZ = SIZE.z - 0.03, midZ = 14.6;
    for (let x = 2.4; x < SIZE.x; x += 0.9) up.box(0.014, WALL_HEIGHT - CUT, 0.012, '#cfc9bd', x, (WALL_HEIGHT + CUT) / 2, wallZ - 0.004, { r: 0 });
    b.box(5.3, 0.5, 0.07, ORANGE, mid, 0.97, wallZ - 0.04);
    b.box(5.4, 0.05, 0.13, DARK, mid, 1.23, wallZ - 0.07);
    b.box(5.3, 1.2, 0.08, ORANGE, mid, 0.61, midZ);
    b.box(5.4, 0.05, 0.13, DARK, mid, 1.23, midZ);
    for (const [c, z, w] of [[mid, midZ, 0.084], [mid, wallZ - 0.04, 0.074]]) for (const x of [c - 1.3, c, c + 1.3]) b.box(0.012, 0.46, w, '#c95a12', x, 0.98, z, { r: 0 });
    for (const x of [mid - 2.67, mid + 2.67]) {
      b.box(0.06, 1.18, 1.5, DARK, x, 0.59, midZ);
      this.block(x - 0.03, midZ - 0.75, x + 0.03, midZ + 0.75);
      b.box(0.06, 1.18, 0.8, DARK, x, 0.59, wallZ - 0.4);
      this.block(x - 0.03, wallZ - 0.8, x + 0.03, wallZ);
    }

    // Water cooler and internet corner, at the south end of Reception.
    const cx = 0.62, cz = 18.62, blue = '#2f6fe0';
    b.box(0.36, 0.98, 0.36, '#fafafa', cx, 0.5, cz, { r: 0.04 });
    b.box(0.3, 0.36, 0.01, '#e9edf0', cx, 0.27, cz - 0.181, { r: 0 });
    b.box(0.27, 0.05, 0.07, '#3a7fd0', cx, 0.5, cz - 0.2, { r: 0.015 });
    for (const [dx, c] of [[-0.08, '#e04c3c'], [0, '#f1f1f1'], [0.08, '#3a7fd0']]) b.box(0.045, 0.05, 0.05, c, cx + dx, 0.76, cz - 0.19, { r: 0.01 });
    b.tube(0.145, 0.145, 0.32, blue, cx, 1.25, cz);
    for (const y of [1.14, 1.25, 1.36]) b.add(new THREE.TorusGeometry(0.143, 0.014, 8, 28), '#4a86ee', cx, y, cz, { rx: Math.PI / 2 });
    b.ball(0.145, blue, cx, 1.41, cz, { sy: 0.4 }); b.tube(0.145, 0.06, 0.09, blue, cx, 1.045, cz);
    b.tube(0.17, 0.125, 0.3, '#53bcd8', cx + 0.02, 0.15, cz - 0.42); b.tube(0.15, 0.15, 0.01, '#2f93b0', cx + 0.02, 0.302, cz - 0.42);
    b.add(new THREE.TorusGeometry(0.172, 0.014, 8, 28), '#6fd0e8', cx + 0.02, 0.3, cz - 0.42, { rx: Math.PI / 2 });
    this.block(0, cz - 0.62, cx + 0.22, SIZE.z);
    // Low partition that screens the corner: white panel with a dark wooden edge.
    // It stands on the fan wall, so the corner is open towards the sofa.
    const px = 1.5, pl = 1.35, ph = 1.12, pz = SIZE.z - pl / 2;
    b.box(0.09, ph, pl, WHITE, px, ph / 2, pz, { r: 0 });
    b.box(0.15, 0.06, pl + 0.04, DARK, px, ph + 0.02, pz - 0.02);
    b.box(0.15, ph, 0.06, DARK, px, ph / 2, SIZE.z - pl - 0.01);
    b.box(0.11, 0.1, pl, DARK, px, 0.05, pz, { r: 0 });
    this.block(px - 0.08, SIZE.z - pl - 0.04, px + 0.08, SIZE.z);

    up.box(0.62, 0.03, 0.34, '#a87846', 0.35, 1.84, 18.69);
    up.box(0.13, 0.24, 0.07, '#ffffff', 0.14, 1.98, 18.72, { r: 0.015 });
    up.box(0.26, 0.2, 0.07, '#f7f7f5', 0.38, 1.96, 18.72, { r: 0.02 });
    up.box(0.07, 0.03, 0.004, '#d6452f', 0.4, 2.0, 18.683, { r: 0 });
    for (const [x, lean] of [[0.24, -0.09], [0.52, 0.07]]) up.limb(0.011, [x, 1.95, 18.75], [x + lean, 2.24, 18.75], '#ffffff');
    up.box(0.2, 0.04, 0.09, '#f1f1ee', 0.54, 1.875, 18.62, { r: 0.01 }); up.box(0.06, 0.06, 0.05, '#23252a', 0.55, 1.92, 18.62, { r: 0.01 });
    up.box(0.03, 0.19, 0.13, '#ffffff', 0.05, 2.2, 18.05, { r: 0.012 }); up.box(0.02, 0.03, 0.02, '#35b06a', 0.05, 2.31, 18.08, { r: 0.004 });
    b.box(0.17, 0.1, 0.02, '#ffffff', 1.02, 1.0, 18.865, { r: 0.006 });
    const cable = (batch, color, r, ...points) => batch.add(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), points.length * 8, r, 6), color);
    const black = '#1d1e22', white = '#f4f4f0', yellow = '#e9c62f';
    for (let i = 0; i < 4; i++) cable(up, black, 0.009, [0.045, 2.06 + i * 0.02, 14.5], [0.05, 2.02 + i * 0.022, 16.5], [0.045, 2.04 + i * 0.02, 17.9], [0.06, 1.98 + i * 0.018, 18.6], [0.2, 1.93 + i * 0.01, 18.82]);
    for (let i = 0; i < 3; i++) cable(up, black, 0.009, [0.05 + i * 0.022, 2.8, 18.84], [0.06 + i * 0.02, 2.4, 18.85], [0.07 + i * 0.03, 2.05, 18.84]);
    cable(up, black, 0.01, [0.05, 2.79, 17.7], [0.05, 2.1, 17.85], [0.05, 1.62, 18.1], [0.12, 1.42, 18.6], [0.45, 1.38, 18.84], [0.75, 1.5, 18.85]);
    cable(up, white, 0.007, [0.12, 1.84, 18.6], [0.09, 1.6, 18.7], [0.2, 1.42, 18.84], [0.4, 1.56, 18.84], [0.5, 1.84, 18.7]);
    cable(up, white, 0.008, [0.6, 1.84, 18.7], [0.72, 1.55, 18.84], [1.0, 1.4, 18.85], [1.3, 1.6, 18.85], [1.42, 2.0, 18.84]);
    cable(up, yellow, 0.006, [0.08, 2.32, 18.08], [0.1, 2.2, 18.4], [0.18, 2.05, 18.65]);
    cable(up, yellow, 0.006, [0.42, 1.84, 18.65], [0.5, 1.6, 18.82], [0.68, 1.36, 18.85], [0.76, 1.5, 18.85]);
    up.box(0.08, 0.11, 0.02, '#ffffff', 0.76, 1.54, 18.86, { r: 0.006 });
    cable(b, black, 0.01, [1.02, 0.99, 18.84], [1.06, 0.7, 18.82], [0.98, 0.3, 18.8], [0.8, 0.12, 18.72]);

    // Reception: striped counter and sofa.
    const top = 1.06, rz = 5.95, rx = 1.18; // the counter touches the west wall
    b.box(2.3, 0.06, 0.42, DARK, rx, top, rz); b.box(2.2, 1.0, 0.05, '#efece6', rx, 0.52, rz + 0.03);
    for (let i = 0; i < 4; i++) b.box(2.2, 0.13, 0.05, DARK, rx, 0.18 + i * 0.25, rz + 0.08, { r: 0.01 });
    for (const x of [rx - 1.1, rx + 1.1]) b.box(0.09, 1.04, 0.62, DARK, x, 0.52, rz - 0.12);
    b.box(2.12, 0.04, 0.5, '#f7f5f0', rx, 0.74, rz - 0.23);
    this.block(0, rz - 0.48, rx + 1.15, rz + 0.2);
    const leather = '#4d3029', sz = 14.8;
    b.box(0.85, 0.3, 1.95, '#3b241f', 0.52, 0.24, sz, { r: 0.06 });
    for (const z of [sz - 0.43, sz + 0.43]) b.box(0.62, 0.18, 0.84, leather, 0.63, 0.45, z, { r: 0.07 });
    b.box(0.26, 0.78, 1.95, leather, 0.21, 0.5, sz, { r: 0.1 });
    for (const z of [sz - 0.97, sz + 0.97]) b.box(0.88, 0.58, 0.2, leather, 0.53, 0.36, z, { r: 0.09 });
    this.block(0, sz - 1.09, 0.99, sz + 1.09);

    // Small temple on the manager room wall.
    const t = new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(9.09, 1.3, 2.7), maroon = '#6e2f1f';
    const temple = (w, h, d, c, x, y, z) => up.box(w, h, d, c, x, y, z, { r: 0.01, parent: t });
    temple(0.62, 0.1, 0.3, maroon, 0, 0, 0.15); temple(0.56, 0.44, 0.03, '#e7b14c', 0, 0.27, 0.02); temple(0.66, 0.06, 0.32, maroon, 0, 0.52, 0.16);
    for (const s of [-1, 1]) up.limb(0.018, [s * 0.26, 0.05, 0.27], [s * 0.26, 0.5, 0.27], '#c98a3a', t);
    up.add(new THREE.ConeGeometry(0.17, 0.3, 4), maroon, 0, 0.7, 0.15, { ry: Math.PI / 4, parent: t });
    up.ball(0.03, '#f2c14e', 0, 0.87, 0.15, { parent: t });
    up.ball(0.08, '#f08a3c', 0, 0.16, 0.12, { parent: t }); up.ball(0.055, '#f6c79a', 0, 0.29, 0.12, { parent: t });
    for (const s of [-1, 1]) up.ball(0.03, '#ffd23e', s * 0.15, 0.09, 0.2, { parent: t });

    this.put(b);
    this.put(up, this.inside, { shadow: false });

    const sign = canvasTexture(1024, 512, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#f0592a'; c.lineWidth = 8; c.strokeRect(34, 34, w - 68, h - 68);
      c.textAlign = 'center';
      c.font = `800 100px ${FONT}`;
      c.textAlign = 'left';
      const a = c.measureText('WORLD ').width, z = c.measureText('WEBLOGIC').width, x = (w - a - z) / 2;
      c.fillStyle = '#23305f'; c.fillText('WORLD', x, 262);
      c.fillStyle = '#f0592a'; c.fillText('WEB', x + a, 262);
      c.fillStyle = '#23305f'; c.fillText('LOGIC', x + a + c.measureText('WEB').width, 262);
      c.font = `500 50px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#f0592a';
      c.fillText('give digital wings to your brand', w / 2, 346);
    });
    this.picture(sign, 1.56, 0.78, 1.18, 2.3, 4.04, 0);
    const hard = canvasTexture(512, 300, (c, w) => {
      c.textAlign = 'center'; c.fillStyle = '#24211f'; c.font = `800 140px ${FONT}`;
      c.fillText('HARD', w / 2 - 40, 130); c.fillText('WORK', w / 2 + 30, 262);
    });
    this.picture(hard, 1.5, 0.88, 9.09, 1.95, 16.3, -Math.PI / 2);
    const poster = canvasTexture(256, 340, (c, w, h) => {
      c.fillStyle = '#12161d'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f6a9c'; c.fillRect(18, 18, w - 36, h - 36);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `700 40px ${FONT}`;
      ['WORK', 'SMART', 'STAY', 'KIND'].forEach((s, i) => c.fillText(s, w / 2, 94 + i * 58));
    });
    this.picture(poster, 0.42, 0.56, 3.1, 1.85, SIZE.z0 + 0.04, 0);
  }

  // Whiteboard in the meeting room, drawn with buildFurniture's pictures.
  buildWhiteboard() {
    const board = canvasTexture(768, 480, (c, w, h) => {
      c.fillStyle = '#b9bec6'; c.beginPath(); c.roundRect(0, 0, w, h, 26); c.fill();
      c.fillStyle = '#fbfcfd'; c.fillRect(22, 22, w - 44, h - 44);
      c.textAlign = 'center'; c.fillStyle = '#23305f';
      c.font = `700 50px ${FONT}`; c.fillText('WORLD WEBLOGIC PVT. LTD.', w / 2, 150);
      c.font = `500 52px ${FONT}`; c.fillText('One Team. One Family.', w / 2, 260); c.fillText('One Bright Future.', w / 2, 330);
    });
    this.picture(board, 1.7, 1.06, 6.0, 1.75, 3.69, 0);
  }

  buildDesks() {
    const b = new Batch(), screens = new Batch();
    const seated = (m, x, z, screen = 'monitor') => {
      if (screen === 'laptop') {
        b.box(0.36, 0.018, 0.25, '#b9bdc4', x, 0.775, z, { r: 0.008, parent: m });
        b.box(0.36, 0.24, 0.014, '#b9bdc4', x, 0.89, z + 0.15, { r: 0.006, rx: 0.2, parent: m });
        screens.add(new THREE.PlaneGeometry(0.33, 0.21), '#ffffff', x, 0.892, z + 0.141, { rx: 0.2, ry: 0, rz: 0, parent: m.clone().multiply(new THREE.Matrix4()) });
        return;
      }
      b.box(0.2, 0.015, 0.15, '#222429', x, 0.775, z + 0.2, { parent: m });
      b.box(0.04, 0.14, 0.03, '#222429', x, 0.84, z + 0.21, { parent: m });
      b.box(0.54, 0.33, 0.03, '#1b1d22', x, 1.03, z + 0.19, { r: 0.012, parent: m });
      screens.add(new THREE.PlaneGeometry(0.5, 0.29), '#ffffff', x, 1.03, z + 0.173, { ry: Math.PI, parent: m });
      b.box(0.4, 0.018, 0.13, '#2b2d33', x, 0.778, z - 0.13, { r: 0.008, parent: m });
      b.ball(0.028, '#2b2d33', x - 0.27, 0.78, z - 0.13, { sy: 0.55, sz: 1.4, parent: m });
    };

    for (const d of [...desks, ...unusedDesks]) {
      const [fx, fz] = dir(d);
      // In desk space the person sits at the origin and looks along +z.
      const m = new THREE.Matrix4().makeRotationY(angleOf(d)).setPosition(d.x, 0, d.z);
      const box = (w, h, t, c, x, y, z, r) => b.box(w, h, t, c, x, y, z, { r, parent: m });
      const area = (x0, z0, x1, z1) => {
        const p = new THREE.Vector3(x0, 0, z0).applyMatrix4(m), q = new THREE.Vector3(x1, 0, z1).applyMatrix4(m);
        this.block(p.x, p.z, q.x, q.z);
      };
      let reach = 0.68;
      if (d.style === 'orange' || d.style === 'light') {
        const pale = d.style === 'light';
        box(1.3, 0.04, 0.62, pale ? PALE : '#f6f4ef', 0, 0.745, reach);
        for (const s of [-1, 1]) box(0.03, 0.73, 0.58, pale ? '#d9b985' : DARK, s * 0.63, 0.365, reach);
        box(0.34, 0.2, 0.5, pale ? '#d9b985' : DARK, 0.44, 0.61, reach + 0.03);
        seated(m, 0, reach);
        area(-0.65, 0.37, 0.65, 1.0);
      } else if (d.style === 'guest') {
        seated(m, 0, 0.62, 'laptop');
      } else if (d.style === 'counter') {
        seated(m, 0, 0.7, 'laptop');
      } else {
        reach = 0.82;
        // An L shape: the desk and its side cabinet both end at the wall, on the side given by drawers.
        const e = d.drawers;
        box(2.1, 0.05, 0.8, WOOD, 0.2 * e, 0.745, reach);
        for (const x of [-0.8, 1.2]) box(0.05, 0.72, 0.74, '#74432a', x * e, 0.36, reach);
        box(1.95, 0.5, 0.04, '#74432a', 0.2 * e, 0.46, reach + 0.32);
        box(0.42, 0.72, 0.88, WOOD, 1.04 * e, 0.36, -0.03);
        for (const y of [0.24, 0.52]) box(0.012, 0.03, 0.2, '#c9b8a0', 0.825 * e, y, -0.03);
        area(-0.86 * e, 0.42, 1.26 * e, 1.22); area(0.83 * e, -0.48, 1.26 * e, 0.42);
        seated(m, 0, 0.66, 'laptop');
        for (const s of d.shared ? [-0.3 * e] : [-0.3 * e, 0.62 * e]) {
          const v = buildChair();
          v.position.copy(new THREE.Vector3(s, 0, 1.85).applyMatrix4(m));
          v.rotation.y = angleOf(d) + Math.PI;
          this.scene.add(v);
          area(s - 0.27, 1.6, s + 0.27, 2.12);
        }
      }

      const group = new THREE.Group();
      group.position.set(d.x, 0, d.z);
      group.rotation.y = angleOf(d);
      group.add(buildChair(d.id === 'E3' ? '#c02a32' : '#2b2c33'));
      this.scene.add(group);
      this.block(d.x - 0.26, d.z - 0.26, d.x + 0.26, d.z + 0.26);
      if (unusedDesks.includes(d)) continue;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.5, 1.2), new THREE.MeshBasicMaterial());
      hit.position.set(d.x + fx * 0.25, 0.75, d.z + fz * 0.25);
      if (fx) hit.rotation.y = Math.PI / 2;
      hit.visible = false;
      hit.userData.desk = d.id;
      hit.updateMatrixWorld();
      this.scene.add(hit);
      this.seats.set(d.id, { desk: d, group, hit, person: null, model: null, turn: 0, key: null });
    }
    this.put(b);
    const page = canvasTexture(512, 300, (c, w, h) => {
      c.fillStyle = '#f7f9fc'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#23305f'; c.fillRect(0, 0, w, 34); c.fillRect(0, 34, 84, h);
      c.fillStyle = '#f0592a'; c.fillRect(14, 52, 56, 12);
      c.fillStyle = '#5e6da6'; for (let i = 0; i < 6; i++) c.fillRect(14, 82 + i * 28, 56, 8);
      ['#f7c39a', '#a9d3ee', '#b9e0c0'].forEach((s, i) => { c.fillStyle = s; c.fillRect(104 + i * 132, 54, 118, 62); });
      c.fillStyle = '#cfd6e2'; for (let i = 0; i < 6; i++) c.fillRect(104, 136 + i * 25, 382 - (i * 47) % 130, 10);
    });
    this.put(screens, this.scene, { basic: true, shadow: false, map: page, side: THREE.DoubleSide });
  }

  buildTopView() {
    for (const r of rooms) {
      const s = this.sprite(r.name.length > 14 ? 560 : 420, 96, (c, w, h) => {
        c.fillStyle = '#23305f'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 44); c.fill();
        c.fillStyle = '#fff'; c.font = `700 52px ${FONT}`; c.textAlign = 'center'; c.fillText(r.name, w / 2, 66);
      });
      s.scale.set(r.name.length > 14 ? 2.53 : 1.9, 0.434, 1);
      s.position.set((r.x0 + r.x1) / 2, 1.3, r.z0 + 0.05);
      s.material.depthTest = false;
      s.renderOrder = 6;
      this.above.add(s);
    }
    const pin = new Batch();
    pin.add(new THREE.ConeGeometry(0.2, 0.55, 4), '#f0592a', 0, 0, 0, { rx: -Math.PI / 2, sy: 1, sz: 1 });
    pin.add(new THREE.TorusGeometry(0.42, 0.05, 8, 32), '#f0592a', 0, 0, 0, { rx: Math.PI / 2 });
    this.pin = this.put(pin, this.above, { basic: true, shadow: false, depthTest: false });
    this.pin.renderOrder = 5;
    this.spot = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
    this.spot.rotation.x = -Math.PI / 2;
    this.spot.position.y = 0.012;
    this.spot.visible = false;
    this.scene.add(this.spot);
  }

  /* ---------- people ---------- */

  sprite(w, h, draw) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(w, h, draw), transparent: true, alphaTest: 0.02 }));
    return s;
  }

  label(person, id) {
    const W = 512, H = 200;
    const s = this.sprite(W, H, c => {
      const line = (text, size, weight, y, color, room) => {
        c.font = `${weight} ${size}px ${FONT}`;
        while (c.measureText(text).width > room && size > 22) c.font = `${weight} ${size -= 2}px ${FONT}`;
        while (c.measureText(text).width > room) text = text.replace(/.…?$/u, '') + '…';
        c.fillStyle = color;
        c.fillText(text, 30, y);
      };
      c.fillStyle = 'rgba(35,48,95,.2)'; c.beginPath(); c.roundRect(6, 10, W - 12, H - 14, 34); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(6, 4, W - 12, H - 14, 34); c.fill();
      c.fillStyle = '#f0592a'; c.beginPath(); c.roundRect(W - 112, 22, 90, 70, 24); c.fill();
      c.fillStyle = '#fff'; c.font = `800 50px ${FONT}`; c.textAlign = 'center'; c.fillText(id, W - 67, 75);
      c.textAlign = 'left';
      line(person.name, 56, 700, 76, '#1d2750', W - 154);
      line(person.designation, 44, 500, 146, '#5a4a45', W - 60);
    });
    s.userData.ratio = H / W;
    return s;
  }

  // What an occupied desk shows until someone points at the person.
  numberLabel(id) {
    const s = this.sprite(200, 128, (c, w, h) => {
      c.fillStyle = '#f0592a'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 34); c.fill();
      c.fillStyle = '#fff'; c.font = `800 66px ${FONT}`; c.textAlign = 'center'; c.fillText(id, w / 2, 87);
    });
    s.userData.ratio = 0.64;
    return s;
  }

  emptyLabel(id) {
    const s = this.sprite(200, 128, (c, w, h) => {
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 34); c.fill();
      c.lineWidth = 6; c.setLineDash([16, 11]); c.strokeStyle = '#8d93a8'; c.stroke();
      c.fillStyle = '#4a5273'; c.font = `700 62px ${FONT}`; c.textAlign = 'center'; c.fillText(id, w / 2, 86);
    });
    s.userData.ratio = 0.64;
    return s;
  }

  // people: { [desk]: { name, gender, designation }, ... }
  setPeople(people, redraw = false) {
    for (const [id, seat] of this.seats) {
      const person = people[id] || null;
      const key = person && JSON.stringify([person.name, person.gender, person.designation]);
      if (!redraw && seat.key === key && seat.near) continue;
      for (const s of [seat.near, seat.far]) if (s) { this.scene.remove(s); s.material.map.dispose(); s.material.dispose(); }
      if (seat.model) {
        seat.group.remove(seat.model.root);
        seat.model.root.traverse(o => o.geometry?.dispose());
        seat.model = null;
      }
      seat.key = key;
      seat.person = person;
      if (person) {
        seat.model = buildPerson(person);
        seat.group.add(seat.model.root);
        seat.near = this.label(person, id);
        seat.far = this.numberLabel(id);
      } else {
        seat.near = seat.far = null;
        seat.near = this.emptyLabel(id);
        seat.far = this.emptyLabel(id);
      }
      this.scene.add(seat.near, seat.far);
    }
    this.renderer.shadowMap.needsUpdate = true;
  }

  select(id) { this.selected = id; }

  // Keeps walking while an on-screen arrow is held down.
  push(x, z) { this.pad = { x, z }; }

  /* ---------- finding a way through the office ---------- */

  buildGrid() {
    this.gw = Math.ceil(SIZE.x / CELL); this.gh = Math.round((SIZE.z - SIZE.z0) / CELL);
    this.free = new Uint8Array(this.gw * this.gh);
    for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++)
      this.free[j * this.gw + i] = this.canStand((i + 0.5) * CELL, SIZE.z0 + (j + 0.5) * CELL) ? 1 : 0;
  }

  canStand(x, z) {
    if (!rooms.some(r => x > r.x0 - 0.1 && x < r.x1 + 0.1 && z > r.z0 - 0.1 && z < r.z1 + 0.1)) return false;
    return !this.blocks.some(b => x > b.x0 - BODY && x < b.x1 + BODY && z > b.z0 - BODY && z < b.z1 + BODY);
  }

  clear(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.05);
    for (let i = 0; i <= n; i++) if (!this.canStand(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false;
    return true;
  }

  route(from, to) {
    const cell = p => Math.min(this.gh - 1, Math.max(0, Math.floor((p.z - SIZE.z0) / CELL))) * this.gw + Math.min(this.gw - 1, Math.max(0, Math.floor(p.x / CELL)));
    const point = c => ({ x: (c % this.gw + 0.5) * CELL, z: SIZE.z0 + (Math.floor(c / this.gw) + 0.5) * CELL });
    // Search outwards from the visitor, then take the reachable cell closest to the goal.
    const dist = new Float64Array(this.free.length).fill(Infinity), prev = new Int32Array(this.free.length).fill(-1);
    let first = cell(from);
    if (!this.free[first]) {
      let best = Infinity;
      this.free.forEach((ok, c) => { if (ok) { const p = point(c), d = Math.hypot(p.x - from.x, p.z - from.z); if (d < best) { best = d; first = c; } } });
    }
    const queue = [[0, first]];
    dist[first] = 0;
    while (queue.length) {
      let k = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i][0] < queue[k][0]) k = i;
      const [d, c] = queue[k];
      queue[k] = queue[queue.length - 1]; queue.pop();
      if (d > dist[c]) continue;
      const i = c % this.gw, j = (c - i) / this.gw;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj, n = b * this.gw + a;
        if ((!di && !dj) || a < 0 || b < 0 || a >= this.gw || b >= this.gh || !this.free[n]) continue;
        if (di && dj && !(this.free[j * this.gw + a] && this.free[b * this.gw + i])) continue;
        const e = d + (di && dj ? 1.414 : 1);
        if (e < dist[n] - 1e-4) { dist[n] = e; prev[n] = c; queue.push([e, n]); }
      }
    }
    let goal = first, near = Infinity;
    dist.forEach((d, c) => { if (d < Infinity) { const p = point(c), e = Math.hypot(p.x - to.x, p.z - to.z); if (e < near) { near = e; goal = c; } } });
    const cells = [];
    for (let c = goal; c !== -1; c = prev[c]) cells.unshift(point(c));
    const out = [];
    let at = { x: from.x, z: from.z };
    for (let i = 0; i < cells.length;) {
      let j = cells.length - 1;
      while (j > i && !this.clear(at, cells[j])) j--;
      out.push(at = cells[j]);
      i = j + 1;
    }
    return out;
  }

  walkTo(point, look = null) {
    this.setMode('walk');
    const path = this.route(this.me, point);
    const end = path[path.length - 1];
    if (!end) return;
    if (this.calm.matches) {
      Object.assign(this.me, { x: end.x, z: end.z });
      if (look) this.lookAt(look);
      return;
    }
    this.spot.position.set(end.x, 0.012, end.z);
    this.path = { points: path, look };
  }

  // The best place to stand so that the person's face can be seen.
  viewpoint(id) {
    const d = deskById(id), [fx, fz] = dir(d), sx = fz, sz = -fx;
    const front = d.style === 'executive' ? 2.75 : d.style === 'counter' ? 1.9 : -1.15;
    const sides = front > 0 ? [0.7, -0.7, 0] : [0.55, -0.55, 0];
    const spots = sides.map(s => ({ x: d.x + fx * front + sx * s, z: d.z + fz * front + sz * s }));
    return spots.find(p => this.canStand(p.x, p.z)) || spots[2];
  }

  goToDesk(id) {
    const d = deskById(id);
    this.selected = id;
    this.walkTo(this.viewpoint(id), { x: d.x, y: 1.2, z: d.z });
  }

  goToRoom(id) {
    const r = rooms.find(q => q.id === id), s = r.stand;
    this.selected = null;
    this.walkTo(s, { x: s.x - Math.sin(s.yaw) * 4, y: 1.3, z: s.z - Math.cos(s.yaw) * 4 });
  }

  lookAt(p) {
    const dx = p.x - this.me.x, dz = p.z - this.me.z;
    this.me.yaw = Math.atan2(-dx, -dz);
    this.me.pitch = Math.atan2(p.y - EYE, Math.hypot(dx, dz));
  }

  setMode(mode) {
    if (mode !== 'walk') this.path = null;
    this.mode = mode;
    this.inside.visible = mode === 'walk';
    this.above.visible = mode === 'top';
    this.dispatchEvent(new CustomEvent('mode', { detail: mode }));
  }

  /* ---------- input ---------- */

  listen() {
    const moves = { KeyW: 1, KeyS: 1, KeyA: 1, KeyD: 1, KeyQ: 1, KeyE: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
    const typing = e => e.target.closest?.('input, select, textarea, button, [role=listbox]');
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    addEventListener('keydown', e => {
      if (!moves[e.code] || e.ctrlKey || e.metaKey || e.altKey || (typing(e) && !(e.target.tagName === 'BUTTON'))) return;
      e.preventDefault();
      this.keys.add(e.code);
    }, { signal });
    addEventListener('keyup', e => this.keys.delete(e.code), { signal });
    addEventListener('blur', () => this.keys.clear(), { signal });

    const touches = new Map();
    let moved = 0, pinch = 0;
    const el = this.canvas;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId);
      if (!touches.size) moved = 0;
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      pinch = 0;
    });
    el.addEventListener('pointermove', e => {
      const p = touches.get(e.pointerId);
      if (!p) {
        if (e.pointerType !== 'touch') { this.mouse = { clientX: e.clientX, clientY: e.clientY }; this.hover(); }
        return;
      }
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 6) return;
      if (touches.size === 2) {
        const [a, b] = [...touches.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) this.zoom(pinch / gap);
        pinch = gap;
        return;
      }
      el.style.cursor = 'grabbing';
      this.mouse = this.hovered = null;
      if (this.mode === 'walk') {
        const k = 2.2 / Math.max(420, el.clientHeight);
        this.me.yaw += dx * k;
        this.me.pitch = Math.min(1, Math.max(-1.1, this.me.pitch + dy * k));
        if (this.path) this.path.look = null;
        this.steer = 1;
      } else {
        const o = this.orbit, k = o.dist * this.fit / el.clientHeight * 1.2, c = Math.cos(o.yaw), s = Math.sin(o.yaw);
        o.x = Math.min(SIZE.x, Math.max(0, o.x - (dx * c + dy * s) * k));
        o.z = Math.min(SIZE.z, Math.max(SIZE.z0, o.z - (dy * c - dx * s) * k));
      }
    });
    const up = e => {
      if (!touches.delete(e.pointerId)) return;
      el.style.cursor = 'grab';
      if (e.type === 'pointerup' && moved < 6) this.click(e);
    };
    el.addEventListener('pointerleave', () => { this.mouse = this.hovered = null; });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => {
      e.preventDefault();
      if (this.mode === 'top') this.zoom(Math.exp(e.deltaY * 0.001));
      else this.walk(0, -Math.sign(e.deltaY) * 0.22);
    }, { passive: false });
  }

  zoom(k) { this.orbit.dist = Math.min(26, Math.max(5, this.orbit.dist * k)); }

  pick(e) {
    const r = this.canvas.getBoundingClientRect(), ray = this.ray ||= new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.camera);
    const solid = this.mode === 'walk' ? [this.lowWalls, this.highWalls] : [this.lowWalls];
    const seat = ray.intersectObjects([...this.seats.values()].map(s => s.hit), false)[0];
    const floor = ray.intersectObject(this.floor)[0];
    const nearest = Math.min(seat?.distance ?? Infinity, floor?.distance ?? Infinity);
    if (nearest === Infinity) return null;
    const wall = ray.intersectObjects(solid, false)[0];
    if (wall && wall.distance < nearest - 0.05) return null;
    return seat && seat.distance <= nearest ? { desk: seat.object.userData.desk } : { point: floor.point };
  }

  hover() {
    this.hovered = (this.mouse && this.pick(this.mouse)?.desk) || null;
    this.canvas.style.cursor = this.hovered ? 'pointer' : 'grab';
  }

  click(e) {
    const hit = this.pick(e);
    if (hit?.desk) this.dispatchEvent(new CustomEvent('desk', { detail: hit.desk }));
    else if (hit?.point) {
      this.selected = null;
      this.dispatchEvent(new CustomEvent('floor'));
      if (this.mode === 'walk') this.walkTo(hit.point);
    }
  }

  walk(side, ahead) {
    const m = this.me, s = Math.sin(m.yaw), c = Math.cos(m.yaw);
    const dx = -s * ahead + c * side, dz = -c * ahead - s * side;
    const stuck = !this.canStand(m.x, m.z);
    if (stuck || this.canStand(m.x + dx, m.z)) m.x += dx;
    if (stuck || this.canStand(m.x, m.z + dz)) m.z += dz;
  }

  /* ---------- every frame ---------- */

  step(dt) {
    const k = this.keys, has = (...c) => c.some(x => k.has(x)) ? 1 : 0, m = this.me;
    const side = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + this.pad.x;
    const ahead = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') + this.pad.z;
    const spin = has('KeyQ') - has('KeyE');
    if (this.mode === 'walk') {
      m.yaw += spin * 1.9 * dt;
      if (side || ahead) {
        this.path = null;
        const l = Math.max(1, Math.hypot(side, ahead));
        this.walk(side / l * 2.4 * dt, ahead / l * 2.4 * dt);
      } else if (this.path) this.follow(dt);
      this.spot.visible = !!this.path;
      this.camera.position.set(m.x, EYE, m.z);
      this.camera.rotation.set(m.pitch, m.yaw, 0);
    } else {
      const o = this.orbit, c = Math.cos(o.yaw), s = Math.sin(o.yaw), v = o.dist * 0.5 * dt;
      o.yaw += spin * 1.4 * dt;
      o.x = Math.min(SIZE.x, Math.max(0, o.x + (side * c - ahead * s) * v));
      o.z = Math.min(SIZE.z, Math.max(SIZE.z0, o.z + (-ahead * c - side * s) * v));
      const d = o.dist * this.fit;
      this.camera.position.set(o.x + s * Math.cos(o.tilt) * d, Math.sin(o.tilt) * d, o.z + c * Math.cos(o.tilt) * d);
      this.camera.lookAt(o.x, 0, o.z);
      this.pin.position.set(m.x, 0.3, m.z);
      this.pin.rotation.y = m.yaw;
      this.spot.visible = false;
    }
    this.time = (this.time || 0) + dt;
    // Walking moves people under a mouse that stands still.
    if (this.mouse && (this.hoverWait = (this.hoverWait || 0) + dt) > 0.15) { this.hoverWait = 0; this.hover(); }
    for (const seat of this.seats.values()) this.animate(seat, dt);
  }

  follow(dt) {
    const m = this.me, p = this.path, next = p.points[0];
    if (next) {
      const dx = next.x - m.x, dz = next.z - m.z, d = Math.hypot(dx, dz), go = 3 * dt;
      if (d <= go) { m.x = next.x; m.z = next.z; p.points.shift(); }
      else { m.x += dx / d * go; m.z += dz / d * go; }
      if (d > 0.3) {
        m.yaw += wrap(Math.atan2(-dx, -dz) - m.yaw) * ease(4.5, dt);
        m.pitch += (-0.04 - m.pitch) * ease(3, dt);
      }
    } else if (p.look) {
      const dx = p.look.x - m.x, dz = p.look.z - m.z;
      const turn = wrap(Math.atan2(-dx, -dz) - m.yaw), tilt = Math.atan2(p.look.y - EYE, Math.hypot(dx, dz)) - m.pitch;
      m.yaw += turn * ease(5, dt);
      m.pitch += tilt * ease(5, dt);
      if (Math.abs(turn) + Math.abs(tilt) < 0.01) this.path = null;
    } else this.path = null;
  }

  animate(seat, dt) {
    const { desk: d, near, far, model } = seat, top = this.mode === 'top', chosen = this.selected === d.id;
    const cx = this.camera.position.x - d.x, cz = this.camera.position.z - d.z, gap = Math.hypot(cx, cz);
    // The name shows only for the person under the mouse, or the one that was tapped or searched for.
    const full = !!model && (chosen || this.hovered === d.id);
    near.visible = full || (!model && !top && gap < 3.2);
    far.visible = !full && (top || (gap >= (model ? 0 : 3.2) && gap < 7));
    const wide = !full ? (top ? 0.75 : 0.3) : top ? 2.3 : Math.min(2.2, 0.42 + gap * 0.17);
    for (const s of [near, far]) {
      s.scale.set(wide, wide * s.userData.ratio, 1);
      s.position.set(d.x, model ? (top ? 1.75 : 1.58 + wide * s.userData.ratio / 2) : 1.35, d.z);
      s.material.depthTest = !top && !full;
      s.renderOrder = full ? 8 : top ? 4 : 1;
    }
    if (!model) return;

    const greet = !top && ((chosen && gap < 3.6) || gap < 1.5);
    const base = angleOf(d), toMe = wrap(Math.atan2(cx, cz) - base);
    // The chair swivels only when the visitor stands beside or behind the desk.
    const want = greet && Math.abs(toMe) > 0.9 ? toMe : 0;
    const k = this.calm.matches ? 1 : ease(5, dt);
    seat.turn += (want - seat.turn) * k;
    seat.group.rotation.y = base + seat.turn;
    const t = this.calm.matches ? 0 : this.time + model.phase, look = greet ? Math.max(-0.9, Math.min(0.9, wrap(toMe - seat.turn))) : Math.sin(t * 0.5) * 0.12;
    model.head.rotation.y += (look - model.head.rotation.y) * k;
    model.head.rotation.x += ((greet ? -0.12 : 0.1 + Math.sin(t * 0.9) * 0.03) - model.head.rotation.x) * k;
    model.root.scale.y = 1 + Math.sin(t * 1.7) * 0.004;
    const [left, right] = model.arms;
    left.rotation.x = greet ? 0.25 : Math.sin(t * 9) * 0.025;
    right.rotation.x += ((greet ? -1.75 : Math.sin(t * 9 + 2) * 0.025) - right.rotation.x) * k;
    right.rotation.z += ((greet ? 0.35 + Math.sin(t * 7) * 0.2 : 0) - right.rotation.z) * k;
  }
}
