// Warm artificial lights (plan coords x, y, height z) used when lamps are on.
// r: room tag, c: colour, i: candela, d: cut-off distance (m)
const W = [1.0, 0.82, 0.62];
const W2 = [1.0, 0.85, 0.68];

export const PRACTICALS = [
  // living
  { r: 'living', x: 10.66, y: 7.38, z: 1.7, c: [1.0, 0.8, 0.58], i: 7.0, d: 7 },
  { r: 'living', x: 10.2, y: 6.1, z: 2.42, c: W2, i: 6.0, d: 7 },
  { r: 'living', x: 10.05, y: 6.95, z: 2.3, c: W, i: 3.2, d: 5 },
  { r: 'living', x: 9.1, y: 4.95, z: 2.38, c: W, i: 2.6, d: 5 },
  // dining
  { r: 'dining', x: 7.75, y: 5.85, z: 1.72, c: W, i: 5.0, d: 6 },
  { r: 'dining', x: 7.75, y: 6.4, z: 1.72, c: W, i: 5.0, d: 6 },
  { r: 'dining', x: 7.08, y: 4.36, z: 1.16, c: W, i: 3.6, d: 5 },
  // kitchen
  { r: 'kitchen', x: 4.86, y: 5.42, z: 1.86, c: W2, i: 4.6, d: 6 },
  { r: 'kitchen', x: 5.25, y: 5.42, z: 1.86, c: W2, i: 4.6, d: 6 },
  { r: 'kitchen', x: 5.64, y: 5.42, z: 1.86, c: W2, i: 4.6, d: 6 },
  { r: 'kitchen', x: 5.0, y: 7.25, z: 1.56, c: W2, i: 2.6, d: 4 },
  // bed1
  { r: 'bed1', x: 0.38, y: 8.55, z: 1.1, c: W, i: 5.5, d: 6 },
  { r: 'bed1', x: 2.84, y: 8.55, z: 1.1, c: W, i: 5.5, d: 6 },
  { r: 'bed1', x: 0.42, y: 8.66, z: 1.5, c: W2, i: 3.4, d: 5 },
  { r: 'bed1', x: 1.6, y: 7.3, z: 2.46, c: W2, i: 4.0, d: 6 },
  // bed2
  { r: 'bed2', x: 0.38, y: 1.16, z: 1.08, c: W, i: 5.5, d: 6 },
  { r: 'bed2', x: 2.84, y: 1.16, z: 1.08, c: W, i: 5.5, d: 6 },
  { r: 'bed2', x: 1.6, y: 2.2, z: 2.46, c: W2, i: 4.0, d: 6 },
  { r: 'bed2', x: 0.82, y: 3.76, z: 1.12, c: W, i: 3.4, d: 5 },
  // bed3
  { r: 'bed3', x: 11.82, y: 0.32, z: 1.1, c: W, i: 5.5, d: 6 },
  { r: 'bed3', x: 11.82, y: 2.38, z: 1.1, c: W, i: 5.5, d: 6 },
  { r: 'bed3', x: 10.4, y: 1.6, z: 2.46, c: W2, i: 4.2, d: 6 },
  // baths
  { r: 'bath1', x: 1.58, y: 5.58, z: 1.62, c: W2, i: 4.0, d: 5 },
  { r: 'bath1', x: 2.56, y: 5.58, z: 1.62, c: W2, i: 4.0, d: 5 },
  { r: 'bath1', x: 1.5, y: 4.85, z: 2.45, c: W2, i: 2.6, d: 4 },
  { r: 'bath2', x: 7.05, y: 2.0, z: 1.63, c: W2, i: 4.0, d: 5 },
  { r: 'bath2', x: 7.08, y: 2.9, z: 1.63, c: W2, i: 4.0, d: 5 },
  { r: 'bath2', x: 7.88, y: 1.6, z: 2.45, c: W2, i: 2.6, d: 4 },
  { r: 'hall', x: 3.35, y: 4.85, z: 2.03, c: W2, i: 3.8, d: 5 },
  { r: 'laundry', x: 7.88, y: 3.5, z: 2.45, c: W2, i: 2.6, d: 4 },
  // exterior
  { r: 'exterior', x: 12.5, y: 4.63, z: 2.5, c: [1.0, 0.78, 0.55], i: 9.0, d: 8 },
  { r: 'exterior', x: 12.9, y: 2.7, z: 0.55, c: [1.0, 0.76, 0.5], i: 5.0, d: 6 },
  { r: 'exterior', x: 12.9, y: 6.9, z: 0.55, c: [1.0, 0.76, 0.5], i: 5.0, d: 6 },
  { r: 'exterior', x: 5.5, y: 1.25, z: 0.5, c: [1.0, 0.76, 0.5], i: 3.2, d: 5 },
  { r: 'exterior', x: 5.6, y: 2.6, z: 2.15, c: [1.0, 0.8, 0.58], i: 4.6, d: 6 },
  { r: 'exterior', x: 16.0, y: 4.9, z: 0.5, c: [1.0, 0.78, 0.52], i: 3.0, d: 5 },
  { r: 'exterior', x: 8.0, y: 9.4, z: 0.5, c: [1.0, 0.78, 0.52], i: 2.6, d: 5 },
];
