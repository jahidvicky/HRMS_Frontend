import * as THREE from 'three';
import { Batch } from './geometry.js';

const NEAR = 1.6;                  // how close someone has to be, in metres
const OPEN = 1.45;                 // how far the leaves swing, in radians

// The glass main door in the west wall. Both leaves swing outside when someone comes near.
export class AutoDoor {
  constructor(scene, { x, from, to, top, cut, frame }) {
    this.x = x;
    this.z = (from + to) / 2;
    this.open = 0;
    const width = (to - from) / 2 - 0.012, glass = { transparent: true, opacity: 0.45 };
    this.leaves = [[from, 1], [to, -1]].map(([z, way]) => {
      const leaf = new THREE.Group(), upper = new THREE.Group();
      leaf.position.set(x, 0, z);
      // The part above the cut is left out of the top view, like the walls.
      for (const [y0, y1, parent] of [[0.02, cut, leaf], [cut, top, upper]]) {
        const solid = new Batch(), pane = new Batch(), h = y1 - y0, y = (y0 + y1) / 2;
        for (const e of [0.02, width - 0.02]) solid.box(0.045, h, 0.04, frame, 0, y, way * e, { r: 0 });
        solid.box(0.045, 0.05, width, frame, 0, parent === leaf ? y0 + 0.025 : y1 - 0.025, way * width / 2, { r: 0 });
        if (parent === upper) for (const s of [-1, 1]) solid.limb(0.014, [s * 0.05, 1.12, way * (width - 0.09)], [s * 0.05, 1.4, way * (width - 0.09)], '#c9ccd2');
        pane.box(0.02, h, width - 0.04, '#7fb7b0', 0, y, way * width / 2, { r: 0 });
        parent.add(
          new THREE.Mesh(solid.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })),
          new THREE.Mesh(pane.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, ...glass })),
        );
      }
      leaf.add(upper);
      scene.add(leaf);
      return { leaf, upper, way };
    });
  }

  step(dt, visitors, topView, calm) {
    const wanted = visitors.some(p => Math.hypot(p.x - this.x, p.z - this.z) < NEAR) ? 1 : 0;
    this.open = calm ? wanted : this.open + (wanted - this.open) * (1 - Math.exp(-4 * dt));
    for (const { leaf, upper, way } of this.leaves) {
      leaf.rotation.y = -way * OPEN * this.open;
      upper.visible = !topView;
    }
  }
}
