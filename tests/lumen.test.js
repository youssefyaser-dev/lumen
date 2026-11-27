import { test } from 'node:test';
import assert from 'node:assert/strict';
import { v, add, sub, dot, cross, len, norm, reflect, mul } from '../src/vec.js';
import { sphere, plane, nearest } from '../src/shapes.js';
import { trace, camera, render } from '../src/render.js';
import { makeScene } from '../src/scene.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('vector basics', () => {
  near(dot(v(1, 2, 3), v(4, 5, 6)), 32);
  assert.deepEqual(cross(v(1, 0, 0), v(0, 1, 0)), v(0, 0, 1));
  near(len(norm(v(3, 4, 12))), 1);
  assert.deepEqual(reflect(v(1, -1, 0), v(0, 1, 0)), v(1, 1, 0));
  assert.deepEqual(add(v(1, 1, 1), mul(v(1, 2, 3), 2)), v(3, 5, 7));
  assert.deepEqual(norm(v(0, 0, 0)), v(0, 0, 0));
});

test('ray hits sphere at the near surface', () => {
  const s = sphere(v(0, 0, 5), 1, {});
  const h = s.intersect(v(0, 0, 0), v(0, 0, 1));
  near(h.t, 4);
  assert.deepEqual(h.normal, v(0, 0, -1));
});

test('ray misses sphere and ignores hits behind', () => {
  const s = sphere(v(0, 0, 5), 1, {});
  assert.equal(s.intersect(v(0, 3, 0), v(0, 0, 1)), null);
  assert.equal(s.intersect(v(0, 0, 0), v(0, 0, -1)), null);
});

test('ray starting inside a sphere hits the far side', () => {
  const h = sphere(v(0, 0, 0), 2, {}).intersect(v(0, 0, 0), v(1, 0, 0));
  near(h.t, 2);
});

test('plane hit, parallel miss and normal faces the ray', () => {
  const p = plane(v(0, 0, 0), v(0, 1, 0), {});
  const h = p.intersect(v(0, 2, 0), norm(v(0, -1, 1)));
  near(h.point.y, 0);
  assert.equal(h.normal.y, 1);
  assert.equal(p.intersect(v(0, 2, 0), v(1, 0, 0)), null);
  assert.equal(p.intersect(v(0, -2, 0), v(0, -1, 0)), null);
  assert.equal(p.intersect(v(0, -2, 0), v(0, 1, 0)).normal.y, -1);
});

test('nearest picks the closest shape', () => {
  const a = sphere(v(0, 0, 10), 1, { id: 'far' }), b = sphere(v(0, 0, 4), 1, { id: 'near' });
  assert.equal(nearest([a, b], v(0, 0, 0), v(0, 0, 1)).shape.material.id, 'near');
  assert.equal(nearest([], v(0, 0, 0), v(0, 0, 1)), null);
});

test('camera centre ray looks at the target', () => {
  const cam = camera(v(0, 0, 0), v(0, 0, 10), 60, 1);
  const d = cam(0, 0);
  near(d.z, 1); near(d.x, 0); near(d.y, 0);
  assert.ok(cam(1, 0).x > 0 === (cam(-1, 0).x < 0));
});

test('a point under a sphere is darker than one in the open', () => {
  const mat = { color: v(1, 1, 1) };
  const scene = { eye: v(0, 5, 0), ambient: 0.1, maxDepth: 0, sky: [v(0, 0, 0), v(0, 0, 0)],
    lights: [{ pos: v(0, 10, 0), color: v(1, 1, 1) }],
    shapes: [plane(v(0, 0, 0), v(0, 1, 0), mat), sphere(v(0, 3, 0), 1, mat)] };
  const down = v(0, -1, 0);
  const shadow = trace(scene, v(0.2, 2, 0.1), down);
  const open = trace(scene, v(6, 2, 0), down);
  near(shadow.x, 0.1);
  assert.ok(open.x > 0.9);
});

test('misses return a sky gradient', () => {
  const sc = { shapes: [], sky: [v(1, 1, 1), v(0, 0, 1)] };
  assert.deepEqual(trace(sc, v(0, 0, 0), v(0, -1, 0)), v(1, 1, 1));
  assert.deepEqual(trace(sc, v(0, 0, 0), v(0, 1, 0)), v(0, 0, 1));
});

test('render fills every pixel with opaque colour', () => {
  const scene = makeScene();
  const px = render(scene, camera(scene.eye, v(0, 0.9, 0), 45, 2), 16, 8);
  assert.equal(px.length, 16 * 8 * 4);
  for (let i = 3; i < px.length; i += 4) assert.equal(px[i], 255);
});

test('render is deterministic', () => {
  const scene = makeScene();
  const cam = camera(scene.eye, v(0, 0.9, 0), 45, 1);
  assert.deepEqual(render(scene, cam, 8, 8), render(scene, cam, 8, 8));
});
