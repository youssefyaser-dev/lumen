import { v } from './vec.js';
import { sphere, plane } from './shapes.js';

export function makeScene({ glass = 0.35 } = {}) {
  const eye = v(0, 1.6, -6);
  return {
    eye, ambient: 0.18, maxDepth: 3,
    sky: [v(1, 0.93, 0.82), v(0.35, 0.55, 0.95)],
    lights: [{ pos: v(-5, 8, -4), color: v(1, 0.96, 0.9) }, { pos: v(6, 4, -2), color: v(0.3, 0.35, 0.5) }],
    shapes: [
      plane(v(0, 0, 0), v(0, 1, 0), { color: v(0.92, 0.9, 0.85), checker: v(0.25, 0.28, 0.35), reflect: 0.18 }),
      sphere(v(0, 1, 0), 1, { color: v(0.85, 0.2, 0.15), shine: 60, specular: 0.7, reflect: glass }),
      sphere(v(-2.2, 0.7, -0.8), 0.7, { color: v(0.15, 0.55, 0.8), shine: 30, reflect: 0.1 }),
      sphere(v(1.9, 0.6, -1), 0.6, { color: v(0.95, 0.75, 0.2), shine: 80, specular: 0.9, reflect: 0.5 }),
      sphere(v(0.6, 0.3, -2.2), 0.3, { color: v(0.3, 0.75, 0.4), shine: 20 }),
    ],
  };
}
