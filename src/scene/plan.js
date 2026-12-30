// The Alder — Residence No. 3
// Plan data reconstructed from the listing floor plan (78 px/m).
// Coordinates: x east, y north, metres. World mapping: X = x, Z = -y, Y = up.

export const PLAN = {
  title: 'The Alder',
  subtitle: 'Residence No. 3',
  H: 2.7, // ceiling height
  T: 0.15, // exterior wall thickness
  P: 0.14, // partition thickness
  footprint: [
    [0.0, 0.77, 3.96, 8.97],
    [3.81, 3.96, 11.76, 7.79],
    [6.96, 0.0, 12.23, 4.1],
  ],
  entrance: { x: 11.76, y: 4.63 },
};

// Wall runs as axis-aligned rectangles [x0, y0, x1, y1]. kind: 'ext' | 'int'
export const WALLS = [
  // ---------- exterior ----------
  { id: 'E1', kind: 'ext', rect: [0.0, 0.77, 0.15, 8.97] }, // west
  { id: 'E2', kind: 'ext', rect: [0.15, 8.82, 3.81, 8.97] }, // north-left
  { id: 'E3', kind: 'ext', rect: [3.81, 7.79, 3.96, 8.97] }, // east of closet 1
  { id: 'E4', kind: 'ext', rect: [3.81, 7.64, 11.61, 7.79] }, // north-central
  { id: 'E5', kind: 'ext', rect: [11.61, 4.1, 11.76, 7.79] }, // east
  { id: 'E6', kind: 'ext', rect: [3.81, 3.96, 12.23, 4.1] }, // south-central
  { id: 'E7', kind: 'ext', rect: [7.11, 0.0, 12.09, 0.15] }, // right wing south
  { id: 'E8', kind: 'ext', rect: [12.09, 0.0, 12.23, 3.96] }, // right wing east
  { id: 'E9', kind: 'ext', rect: [6.96, 0.0, 7.11, 3.96] }, // right wing west
  { id: 'E10', kind: 'ext', rect: [0.15, 0.77, 3.81, 0.91] }, // left wing south
  { id: 'E11', kind: 'ext', rect: [3.81, 0.77, 3.96, 3.96] }, // left wing east (lower)
  // ---------- interior partitions ----------
  { id: 'I1', kind: 'int', rect: [3.05, 6.76, 3.19, 8.82] }, // bed1 / closet1
  { id: 'I2', kind: 'int', rect: [3.05, 6.76, 3.81, 6.9] }, // closet1 south
  { id: 'I3', kind: 'int', rect: [0.15, 5.64, 3.81, 5.78] }, // bed1 south / hall north
  { id: 'I4', kind: 'int', rect: [2.73, 4.1, 2.87, 5.64] }, // bath1 / hall
  { id: 'I5', kind: 'int', rect: [0.15, 3.96, 3.81, 4.1] }, // bath1+hall south
  { id: 'I6', kind: 'int', rect: [3.05, 0.91, 3.19, 2.9] }, // bed2 / closet2
  { id: 'I7', kind: 'int', rect: [3.05, 2.9, 3.81, 3.04] }, // closet2 north
  { id: 'I8', kind: 'int', rect: [7.11, 2.9, 8.64, 3.04] }, // laundry / bath2
  { id: 'I9', kind: 'int', rect: [8.64, 0.15, 8.78, 3.96] }, // bath2+laundry / bed3
  { id: 'I10', kind: 'int', rect: [3.81, 5.03, 3.96, 7.64] }, // hall / kitchen
  { id: 'I11', kind: 'int', rect: [9.71, 3.21, 9.85, 3.96] }, // closet3 west
  { id: 'I12', kind: 'int', rect: [9.71, 3.21, 12.09, 3.35] }, // closet3 south
];

// Windows: in-wall openings with sill + head
export const WINDOWS = [
  { id: 'w_bed1', wall: 'E1', axis: 'y', at: [0.0, 6.37, 0.15, 8.22], sill: 0.9, head: 2.15 },
  { id: 'w_bath1', wall: 'E1', axis: 'y', at: [0.0, 4.59, 0.15, 5.32], sill: 0.9, head: 2.15 },
  { id: 'w_bed2', wall: 'E1', axis: 'y', at: [0.0, 1.55, 0.15, 3.37], sill: 0.9, head: 2.15 },
  { id: 'w_kitchen', wall: 'E4', axis: 'x', at: [4.79, 7.64, 5.69, 7.79], sill: 0.9, head: 2.15 },
  { id: 'w_dining', wall: 'E4', axis: 'x', at: [6.97, 7.64, 8.78, 7.79], sill: 0.9, head: 2.15 },
  { id: 'w_living', wall: 'E5', axis: 'y', at: [11.61, 5.33, 11.76, 7.15], sill: 0.9, head: 2.15 },
  { id: 'w_bath2', wall: 'E7', axis: 'x', at: [7.12, 0.0, 7.55, 0.15], sill: 0.9, head: 2.15 },
  { id: 'w_bed3', wall: 'E7', axis: 'x', at: [8.17, 0.0, 11.24, 0.15], sill: 0.9, head: 2.15 },
];

// Hinged doors. `hinge` = [x, y]; `closedDir` = unit dir the leaf points when closed; `openAngle` in radians (signed about +Y).
export const DOORS = [
  { id: 'd_bed1', wall: 'I3', rect: [2.95, 5.64, 3.74, 5.78], hinge: [3.74, 5.71], closedDir: [-1, 0], openAngle: -1.32 },
  { id: 'd_bed2', wall: 'I5', rect: [2.95, 3.96, 3.74, 4.1], hinge: [3.74, 4.03], closedDir: [-1, 0], openAngle: 1.3 },
  { id: 'd_bath1', wall: 'I4', rect: [2.73, 4.1, 2.87, 4.95], hinge: [2.8, 4.95], closedDir: [0, -1], openAngle: -1.25 },
  { id: 'd_bed3', wall: 'E6', rect: [8.83, 3.96, 9.64, 4.1], hinge: [8.83, 4.03], closedDir: [1, 0], openAngle: -1.35 },
  { id: 'd_bath2', wall: 'I9', rect: [8.64, 2.04, 8.78, 2.85], hinge: [8.71, 2.04], closedDir: [0, 1], openAngle: 1.2 },
  { id: 'd_entry', wall: 'E5', rect: [11.61, 4.18, 11.76, 5.08], hinge: [11.685, 4.18], closedDir: [0, 1], openAngle: 0.0, entry: true },
];

// Sliding openings
export const SLIDERS = [
  { id: 's_closet1', rect: [3.05, 7.05, 3.19, 8.56], axis: 'y', style: 'wardrobe', panels: 2 },
  { id: 's_closet2', rect: [3.05, 1.29, 3.19, 2.79], axis: 'y', style: 'wardrobe', panels: 2 },
  { id: 's_closet3', rect: [9.97, 3.21, 11.79, 3.35], axis: 'x', style: 'wardrobe', panels: 2 },
  { id: 's_laundry', rect: [7.15, 3.96, 8.6, 4.1], axis: 'x', style: 'slatted', panels: 2, head: 2.15 },
  { id: 's_glass', rect: [4.14, 3.96, 6.77, 4.1], axis: 'x', style: 'glass', panels: 4, head: 2.32, sill: 0.0 },
];

// Rooms: interior clear rectangles for floors, labels, cameras
export const ROOMS = [
  {
    id: 'bed1', name: 'Master bedroom', no: '01', use: 'bedroom',
    rect: [0.15, 5.78, 3.05, 8.82], extra: [[3.05, 5.78, 3.81, 6.76]],
    label: [1.6, 5.98], floor: 'oak',
    blurb: 'Quiet corner suite — oak, linen & morning light',
  },
  { id: 'closet1', name: 'Walk-in closet', no: '02', use: 'closet', rect: [3.19, 6.9, 3.81, 8.82], label: [3.5, 7.6], floor: 'oak' },
  {
    id: 'bath1', name: 'Master bath', no: '03', use: 'bath',
    rect: [0.15, 4.1, 2.73, 5.64], label: [1.45, 4.35], floor: 'terrazzo',
    blurb: 'Zellige tile, brass rain shower and a walnut vanity',
  },
  { id: 'hall', name: 'Hallway', no: '04', use: 'hall', rect: [2.87, 4.1, 3.81, 5.64], label: [3.34, 4.62], floor: 'oak' },
  {
    id: 'bed2', name: 'Bedroom 2', no: '05', use: 'bedroom',
    rect: [0.15, 0.91, 3.05, 3.96], extra: [[3.05, 3.04, 3.81, 3.96]],
    label: [1.6, 3.55], floor: 'oak', blurb: 'Guest room with garden outlook',
  },
  { id: 'closet2', name: 'Closet', no: '06', use: 'closet', rect: [3.19, 0.91, 3.81, 2.9], label: [3.5, 1.9], floor: 'oak' },
  {
    id: 'kitchen', name: 'Kitchen', no: '07', use: 'kitchen',
    rect: [3.96, 4.1, 6.78, 7.64], label: [5.35, 6.25], floor: 'stone',
    blurb: 'Oak cabinetry, travertine & brass',
  },
  {
    id: 'dining', name: 'Dining', no: '08', use: 'dining',
    rect: [6.78, 4.1, 8.78, 7.64], label: [7.78, 6.0], floor: 'oak',
    blurb: 'Six seats under a sculptural pendant',
  },
  {
    id: 'living', name: 'Living room', no: '09', use: 'living',
    rect: [8.78, 4.1, 11.61, 7.64], label: [10.2, 6.55], floor: 'oak',
    blurb: 'Walnut slats, boucle & a long evening of light',
  },
  { id: 'laundry', name: 'Laundry', no: '10', use: 'laundry', rect: [7.11, 3.04, 8.64, 3.96], label: [7.9, 3.45], floor: 'terrazzo' },
  {
    id: 'bath2', name: 'Bath', no: '11', use: 'bath',
    rect: [7.11, 0.15, 8.64, 2.9], label: [7.88, 2.35], floor: 'terrazzo',
    blurb: 'Stone soaking tub, terracotta tile and soft brass light',
  },
  {
    id: 'bed3', name: 'Bedroom 3', no: '12', use: 'bedroom',
    rect: [8.78, 0.15, 12.09, 3.21], extra: [[8.78, 3.21, 9.71, 3.96]],
    label: [10.45, 3.0], floor: 'oak', blurb: 'Garden-facing room with en-suite',
  },
  { id: 'closet3', name: 'Closet', no: '13', use: 'closet', rect: [9.85, 3.35, 12.09, 3.96], label: [10.9, 3.66], floor: 'oak' },
];

// Kitchen cabinetry (metres). Straight runs + peninsula facing the dining room.
export const KITCHEN = {
  baseH: 0.9,
  counterT: 0.04,
  // rect + which side the cabinet fronts face
  runs: [
    { id: 'north', rect: [3.96, 7.07, 5.99, 7.64], face: 'S' }, // sink run
    { id: 'west', rect: [3.96, 5.8, 4.54, 7.07], face: 'E' },
    { id: 'peninsula', rect: [4.54, 5.2, 5.96, 5.8], face: 'N' },
  ],
  fridge: [6.04, 7.02, 6.76, 7.62],
  sink: { x0: 4.72, x1: 5.42, y0: 7.26, y1: 7.58 }, // undermount, in north run
  cooktop: { x0: 4.06, x1: 4.44, y0: 6.08, y1: 6.64 },
};

export const roomById = (id) => ROOMS.find((r) => r.id === id);
