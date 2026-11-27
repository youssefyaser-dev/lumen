import { v, add, sub, mul, hadamard, dot, norm, reflect, len, cross } from './vec.js';
import { nearest } from './shapes.js';

export function camera(from, at, fovDeg, aspect) {
  const fwd = norm(sub(at, from));
  const right = norm(cross(fwd, v(0, 1, 0)));
  const up = cross(right, fwd);
  const h = Math.tan((fovDeg * Math.PI) / 360), w = h * aspect;
  return (px, py) => norm(add(fwd, add(mul(right, px * w), mul(up, py * h))));
}

function checker(p, m) {
  if (!m.checker) return m.color;
  const k = (Math.floor(p.x) + Math.floor(p.z)) & 1;
  return k ? m.color : m.checker;
}

export function trace(scene, o, d, depth = 0) {
  const hit = nearest(scene.shapes, o, d);
  if (!hit) {
    const t = 0.5 * (d.y + 1);
    return add(mul(scene.sky[0], 1 - t), mul(scene.sky[1], t));
  }
  const m = hit.shape.material, base = checker(hit.point, m);
  let color = mul(base, scene.ambient);
  for (const light of scene.lights) {
    const toL = sub(light.pos, hit.point), dist = len(toL), l = norm(toL);
    const blocker = nearest(scene.shapes, hit.point, l);
    if (blocker && blocker.t < dist) continue;
    const diff = Math.max(0, dot(hit.normal, l));
    const spec = m.shine ? Math.pow(Math.max(0, dot(reflect(mul(l, -1), hit.normal), mul(d, -1))), m.shine) : 0;
    color = add(color, add(mul(hadamard(base, light.color), diff), mul(light.color, spec * (m.specular ?? 0.5))));
  }
  if (m.reflect && depth < scene.maxDepth) {
    const r = trace(scene, hit.point, norm(reflect(d, hit.normal)), depth + 1);
    color = add(mul(color, 1 - m.reflect), mul(r, m.reflect));
  }
  return color;
}

export function render(scene, cam, width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  const g = (c) => Math.round(255 * Math.pow(Math.min(1, Math.max(0, c)), 1 / 2.2));
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const d = cam((2 * (x + 0.5)) / width - 1, 1 - (2 * (y + 0.5)) / height);
    const c = trace(scene, scene.eye, d);
    const i = (y * width + x) * 4;
    data[i] = g(c.x); data[i + 1] = g(c.y); data[i + 2] = g(c.z); data[i + 3] = 255;
  }
  return data;
}
