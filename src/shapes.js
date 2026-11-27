import { sub, dot, add, mul, norm } from './vec.js';

// Each intersect returns { t, point, normal } for the nearest hit with t > eps, or null.
const EPS = 1e-4;

export function sphere(center, radius, material) {
  return {
    material,
    intersect(o, d) {
      const oc = sub(o, center);
      const b = dot(oc, d), c = dot(oc, oc) - radius * radius, disc = b * b - c;
      if (disc < 0) return null;
      const s = Math.sqrt(disc);
      let t = -b - s;
      if (t < EPS) t = -b + s;
      if (t < EPS) return null;
      const point = add(o, mul(d, t));
      return { t, point, normal: norm(sub(point, center)) };
    },
  };
}

export function plane(point, normal, material) {
  const n = norm(normal);
  return {
    material,
    intersect(o, d) {
      const denom = dot(n, d);
      if (Math.abs(denom) < 1e-9) return null;
      const t = dot(sub(point, o), n) / denom;
      if (t < EPS) return null;
      return { t, point: add(o, mul(d, t)), normal: denom < 0 ? n : mul(n, -1) };
    },
  };
}

export function nearest(shapes, o, d) {
  let best = null;
  for (const s of shapes) {
    const h = s.intersect(o, d);
    if (h && (!best || h.t < best.t)) best = { ...h, shape: s };
  }
  return best;
}
