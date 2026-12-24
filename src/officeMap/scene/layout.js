// The office plan. Distances are in metres: x runs west to east, z runs north to south.
// Change rooms, desks and furniture here; office.js only draws what this file says.

export const WALL_HEIGHT = 2.8;
export const SIZE = { x: 9.13, z0: -2.4, z: 18.9 };

export const rooms = [
  { id: 'reception', name: 'Reception', x0: 0, z0: 4, x1: 4, z1: 18.9, stand: { x: 2, z: 10.8, yaw: 0.05 } },
  { id: 'cabin', name: 'Cabin', x0: 0, z0: -2.4, x1: 4, z1: 4, stand: { x: 3.1, z: 3.1, yaw: 0.4 } },
  { id: 'manager', name: 'Manager room', x0: 4, z0: -2.4, x1: 9.13, z1: 3.65, stand: { x: 5.5, z: 1.9, yaw: -0.85 } },
  { id: 'meeting', name: 'Office meeting room', x0: 4, z0: 3.65, x1: 9.13, z1: 11.9, stand: { x: 6.55, z: 11.4, yaw: 0.02 } },
  { id: 'work', name: 'Work area', x0: 4, z0: 11.9, x1: 9.13, z1: 18.9, stand: { x: 2.6, z: 16.7, yaw: -1.55 } },
];

// Openings are measured along the wall from its first point to the middle of the opening.
export const walls = [
  { from: [0, -2.4], to: [9.13, -2.4] },
  { from: [9.13, -2.4], to: [9.13, 18.9] },
  { from: [0, 18.9], to: [9.13, 18.9] },
  { from: [0, -2.4], to: [0, 18.9], openings: [{ at: 13.8, width: 1.7, kind: 'entrance' }] },
  { from: [0, 4], to: [4, 4], openings: [{ at: 3.35, width: 0.95, kind: 'door' }] },
  {
    from: [4, -2.4], to: [4, 11.9],
    openings: [
      { at: 1.8, width: 1.8, kind: 'window' },
      { at: 4.4, width: 1.05, kind: 'door', hinge: 'end' },
      { at: 13.65, width: 1.05, kind: 'door', hinge: 'end' },
    ],
  },
  { from: [4, 3.65], to: [9.13, 3.65] },
  { from: [4, 11.9], to: [9.13, 11.9] },
];

const row = (letter, room, face, style, places) =>
  places.map(([x, z], i) => ({ id: letter + (i + 1), room, x, z, face, style }));

const alongMeeting = [5.2, 6.5, 7.8, 9.1];
const along = [8.35, 7.05, 5.75, 4.45]; // the rows touch the east wall
// Work area desks are plain numbers, counted from the east wall.
const numbered = (first, face, z) => along.map((x, i) => ({ id: String(first + i), room: 'work', x, z, face, style: 'orange' }));

// Desks that people can be given. face: the direction the person looks while working.
export const desks = [
  { id: 'R1', room: 'reception', x: 1.18, z: 4.95, face: 'S', style: 'counter' },
  { id: 'M2', room: 'cabin', x: 1.29, z: -1.55, face: 'S', style: 'executive', drawers: -1, shared: true },
  // Sits across the desk from M2, on the chair next to the wall.
  { id: 'M3', room: 'cabin', x: 0.67, z: 0.1, face: 'N', style: 'guest' },
  { id: 'M1', room: 'manager', x: 8.23, z: -1.12, face: 'W', style: 'executive', drawers: -1 },
  ...numbered(1, 'S', 17.82),
  ...numbered(5, 'N', 15.65),
  ...numbered(9, 'S', 13.55),
];

// Shown with a chair but nobody is placed there. To seat people here, move a line into desks.
export const unusedDesks = [
  ...row('D', 'meeting', 'W', 'light', alongMeeting.map(z => [5.1, z])),
  ...row('E', 'meeting', 'E', 'light', alongMeeting.map(z => [8.03, z])),
];

const FACING = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
export const dir = d => FACING[d.face];
export const angleOf = d => Math.atan2(...dir(d));

export const roomOf = id => rooms.find(r => r.id === id);
export const deskById = id => desks.find(d => d.id === id);
