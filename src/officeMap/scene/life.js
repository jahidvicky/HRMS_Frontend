import * as THREE from 'three';
import { angleOf, deskById } from './layout.js';
import { buildGlass, buildPerson, buildTray } from './people.js';
import { safeStorage } from '../../utils/safeStorage';

// Small everyday scenes: people take a break outside or on the sofa, and the office boy brings water.
// It is only animation. Nothing here comes from attendance or any other record.

const SPEED = 1.15;
const DOOR = { x: 0, z: 11.4 };
const OUTSIDE = { x: -1.15, z: 8.2 };             // behind the wall, out of sight from inside
const OUTING_GAP = 10 * 60 * 1000;                // from one person's return to the next one leaving
const OUTING_KEY = 'office-map-last-outing';      // kept, so that reopening the page does not start another
const SOFA = [{ x: 0.6, z: 14.37 }, { x: 0.6, z: 15.23 }];
const COOLER = { x: 1.1, z: 17.3 };               // where the office boy waits
const GLASSES = 3;

const between = (a, b) => a + Math.random() * (b - a);
const any = list => list[Math.floor(Math.random() * list.length)];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// Someone on their feet, who follows a list of points.
class Walker {
  constructor(look, options) {
    this.group = new THREE.Group();
    this.model = buildPerson(look, { standing: true, ...options });
    this.model.root.traverse(o => { o.castShadow = false; });
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), new THREE.MeshBasicMaterial({ color: '#2a1810', transparent: true, opacity: 0.22, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.014;
    this.group.add(this.model.root, shadow);
    this.carrying = !!options?.carrying;
    this.points = [];
    this.time = 0;
    this.stride = 0;
    this.held = 0;
  }

  get x() { return this.group.position.x; }
  get z() { return this.group.position.z; }

  put(x, z, angle = this.group.rotation.y) { this.group.position.set(x, 0, z); this.group.rotation.y = angle; }
  turn(angle, dt) { this.group.rotation.y += wrap(angle - this.group.rotation.y) * (1 - Math.exp(-7 * dt)); }

  // Returns true once the last point is reached. Waits a moment for a visitor who stands in the way.
  walk(dt, visitor) {
    this.time += dt;
    const next = this.points[0];
    let moving = !!next;
    if (next) {
      const dx = next.x - this.x, dz = next.z - this.z, d = Math.hypot(dx, dz), go = SPEED * dt;
      const vx = (visitor?.x ?? 99) - this.x, vz = (visitor?.z ?? 99) - this.z;
      const blocked = Math.hypot(vx, vz) < 0.75 && vx * dx + vz * dz > 0;
      this.held = blocked ? this.held + dt : 0;
      if (blocked && this.held < 3) moving = false;
      else if (d <= go) { this.put(next.x, next.z); this.points.shift(); }
      else this.put(this.x + dx / d * go, this.z + dz / d * go);
      if (d > 0.02) this.turn(Math.atan2(dx, dz), dt);
    }
    this.pose(moving, dt);
    // Never fill the visitor's view with someone's head.
    this.model.root.visible = !visitor || Math.hypot(visitor.x - this.x, visitor.z - this.z) > 0.4;
    return !this.points.length;
  }

  pose(moving, dt) {
    const { upper, head, arms, legs } = this.model;
    this.stride += ((moving ? 1 : 0) - this.stride) * (1 - Math.exp(-9 * dt));
    const swing = Math.sin(this.time * 7.2) * 0.5 * this.stride;
    legs[0].rotation.x = swing;
    legs[1].rotation.x = -swing;
    if (!this.carrying) { arms[0].rotation.x = -swing * 0.8; arms[1].rotation.x = swing * 0.8; }
    upper.rotation.x = 0.03 * this.stride;
    head.rotation.y = (1 - this.stride) * Math.sin(this.time * 0.7) * 0.45;
  }
}

export class OfficeLife {
  constructor(map) {
    this.map = map;
    this.breaks = new Map();     // desk id -> { walker, stage, ... }
    this.served = [];            // glasses standing on desks
    this.nextRest = 20;
    this.nextOuting = 6;
    this.nextRound = 14;

    this.boy = new Walker({ name: 'office boy', gender: 'male', shirt: '#6d86a0' }, { carrying: true });
    this.tray = buildTray(GLASSES);
    this.boy.model.upper.add(this.tray.root);
    this.boy.put(COOLER.x, COOLER.z, Math.PI / 2);
    this.showTray(0);
    this.stops = null;
    map.scene.add(this.boy.group);
  }

  // Someone outside is neither shown nor pointed out.
  inside() { return [...this.breaks.values()].filter(b => b.stage !== 'outside'); }
  walkers() { return [this.boy, ...this.inside().map(b => b.walker)]; }
  targets() { return this.inside().map(b => b.hit); }

  // Where someone on a break is, or null when they sit at their desk or are outside.
  whereIs(id) {
    const b = this.breaks.get(id);
    return b && b.stage !== 'outside' ? { x: b.walker.x, z: b.walker.z, height: b.stage === 'sofa' ? 1.62 : 1.86 } : null;
  }

  /* ---------- breaks ---------- */

  startBreak(id, kind) {
    const { map } = this, seat = map.seats.get(id);
    if (!seat?.model || this.breaks.has(id)) return false;
    const taken = [...this.breaks.values()].map(b => b.spot);
    const spot = (kind === 'sofa' ? SOFA : [OUTSIDE]).find(s => !taken.includes(s));
    if (!spot) return false;
    if (kind === 'outside') safeStorage.setItem(OUTING_KEY, String(Date.now()));

    const walker = seat.walker ||= new Walker(seat.person), d = deskById(id);
    walker.put(d.x, d.z, seat.group.rotation.y);
    walker.points = this.wayTo(d, kind, spot);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.75, 0.6), new THREE.MeshBasicMaterial());
    hit.position.y = 0.88;
    hit.visible = false;
    hit.userData.desk = id;
    walker.group.add(hit);
    map.scene.add(walker.group);
    seat.model.root.visible = false;
    map.renderer.shadowMap.needsUpdate = true;
    this.breaks.set(id, { id, seat, walker, hit, kind, spot, stage: 'going', wait: kind === 'sofa' ? between(14, 26) : between(40, 90) });
    return true;
  }

  wayTo(from, kind, spot) {
    if (kind === 'sofa') return [...this.map.route(from, { x: 1.3, z: spot.z }), { x: 1.15, z: spot.z }];
    return [...this.map.route(from, { x: 0.5, z: DOOR.z }), { x: 0.4, z: DOOR.z }, { x: -1.15, z: DOOR.z }, spot];
  }

  // The same way in the other direction.
  wayBack({ kind, id }) {
    const d = deskById(id);
    const start = kind === 'sofa' ? [{ x: 1.15, z: this.breaks.get(id).spot.z }] : [{ x: -1.15, z: DOOR.z }, { x: 0.4, z: DOOR.z }];
    return [...start, ...this.map.route(start.at(-1), d), { x: d.x, z: d.z }];
  }

  // Someone who is looked for at the desk comes back sooner.
  callBack(id) { const b = this.breaks.get(id); if (b) b.wait = 0; }

  sitOnSofa(b) {
    const { model } = b.seat;
    b.stage = 'sofa';
    b.walker.put(b.spot.x, b.spot.z, Math.PI / 2);
    b.walker.model.root.visible = false;
    model.root.position.y = 0.05;
    model.root.visible = true;
    b.walker.group.add(model.root);
  }

  leaveSofa(b) {
    b.walker.model.root.visible = true;
    this.returnModel(b);
    b.seat.model.root.visible = false;
  }

  returnModel({ seat }) {
    seat.model.root.position.y = 0;
    seat.group.add(seat.model.root);
  }

  endBreak(id) {
    const b = this.breaks.get(id);
    if (!b) return;
    this.returnModel(b);
    b.seat.model.root.visible = true;
    b.walker.group.remove(b.hit);
    b.hit.geometry.dispose();
    b.hit.material.dispose();
    b.walker.model.root.visible = b.walker.group.visible = true;
    if (b.kind === 'outside') safeStorage.setItem(OUTING_KEY, String(Date.now()));
    this.map.scene.remove(b.walker.group);
    this.breaks.delete(id);
    this.map.renderer.shadowMap.needsUpdate = true;
  }

  // Called when the person at a desk changes.
  forget(id) {
    const seat = this.map.seats.get(id);
    this.endBreak(id);
    seat.walker?.group.traverse(o => o.geometry?.dispose());
    seat.walker = null;
  }

  stepBreak(b, dt, visitor) {
    const { walker } = b;
    if (b.stage === 'going') {
      if (!walker.walk(dt, visitor)) return;
      if (b.kind === 'sofa') this.sitOnSofa(b);
      else { b.stage = 'outside'; walker.group.visible = false; }
    } else if (b.stage === 'back') {
      if (walker.walk(dt, visitor)) this.endBreak(b.id);
    } else {
      if (b.stage === 'sofa') {
        const { head } = b.seat.model;
        walker.time += dt;
        head.rotation.y = Math.sin(walker.time * 0.6) * 0.5;
        head.rotation.x = 0;
      }
      if ((b.wait -= dt) > 0) return;
      if (b.stage === 'sofa') this.leaveSofa(b);
      walker.group.visible = true;
      walker.points = this.wayBack(b);
      b.stage = 'back';
    }
  }

  /* ---------- office boy ---------- */

  showTray(full) {
    this.tray.root.visible = full > 0;
    this.tray.glasses.forEach((g, i) => { g.visible = i < full; });
    this.left = full;
    for (const arm of this.boy.model.arms) arm.rotation.x = full ? 0 : 0.75;
  }

  startRound(ids = this.seated().sort(() => Math.random() - 0.5).slice(0, GLASSES)) {
    if (this.stops || !ids.length) return false;
    this.showTray(ids.length);
    this.stops = ids;
    this.pause = 0;
    this.boy.points = this.map.route(this.boy, deskById(ids[0]));
    return true;
  }

  stepRound(dt, visitor) {
    const { boy, map } = this;
    const arrived = boy.walk(dt, visitor);
    if (!this.stops) { boy.turn(Math.PI / 2, dt); return; }
    if (!arrived) return;
    const id = this.stops[0];
    if (!id) {
      this.stops = null;
      this.showTray(0);
      this.nextRound = between(30, 50);
      return;
    }
    const d = deskById(id);
    boy.turn(Math.atan2(d.x - boy.x, d.z - boy.z), dt);
    this.pause += dt;
    if (this.pause < 1.6) return;
    this.pause = 0;
    this.stops.shift();
    this.serve(id);
    boy.points = this.stops.length ? map.route(boy, deskById(this.stops[0])) : [...map.route(boy, COOLER), COOLER];
  }

  serve(id) {
    const glass = buildGlass(), d = deskById(id), angle = angleOf(d);
    this.tray.glasses[--this.left].visible = false;
    glass.position.set(0.34, 0.768, 0.58).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    glass.position.x += d.x;
    glass.position.z += d.z;
    glass.traverse(o => { o.castShadow = false; });
    this.map.scene.add(glass);
    this.served.push({ glass, left: 40 });
  }

  /* ---------- every frame ---------- */

  seated() { return [...this.map.seats.values()].filter(s => s.model && !this.breaks.has(s.desk.id)).map(s => s.desk.id); }

  step(dt) {
    const { map } = this;
    if (map.calm.matches) {
      for (const id of [...this.breaks.keys()]) this.endBreak(id);
      return;
    }
    const visitor = map.mode === 'walk' ? map.me : null;
    // The person whose card is open stays where they are.
    const free = () => this.seated().filter(id => id !== map.selected);
    if ((this.nextRest -= dt) <= 0) {
      this.nextRest = between(30, 60);
      this.startBreak(any(free()), 'sofa');
    }
    if ((this.nextOuting -= dt) <= 0) {
      this.nextOuting = 5;
      const out = [...this.breaks.values()].some(b => b.kind === 'outside');
      const last = Number(safeStorage.getItem(OUTING_KEY)) || 0;
      if (!out && Date.now() - last >= OUTING_GAP) this.startBreak(any(free()), 'outside');
    }
    if (!this.stops && (this.nextRound -= dt) <= 0) this.startRound();
    for (const b of [...this.breaks.values()]) this.stepBreak(b, dt, visitor);
    this.stepRound(dt, visitor);
    this.served = this.served.filter(s => {
      if ((s.left -= dt) > 0) return true;
      map.scene.remove(s.glass);
      s.glass.traverse(o => o.geometry?.dispose());
      return false;
    });
  }
}
