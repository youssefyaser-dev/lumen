import { v } from './src/vec.js';
import { camera, render } from './src/render.js';
import { makeScene } from './src/scene.js';

const $ = (id) => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');

function go() {
  const w = +$('res').value, h = Math.round(w * 0.625);
  cv.width = w; cv.height = h;
  const scene = makeScene({ glass: $('glass').value / 100 });
  scene.eye = v(0, $('cam').value / 10, -6);
  const cam = camera(scene.eye, v(0, 0.9, 0), 45, w / h);
  $('go').textContent = $('glass').value + '%'; $('ho').textContent = ($('cam').value / 10).toFixed(1);
  $('stat').textContent = 'Rendering...';
  setTimeout(() => {
    const t = performance.now();
    ctx.putImageData(new ImageData(render(scene, cam, w, h), w, h), 0, 0);
    $('stat').textContent = `${w} x ${h}, ${(w * h).toLocaleString()} rays, ${Math.round(performance.now() - t)} ms`;
    window.__done = true;
  }, 20);
}
$('go2').onclick = go; $('res').onchange = go;
$('glass').oninput = () => { $('go').textContent = $('glass').value + '%'; }; $('cam').oninput = () => { $('ho').textContent = ($('cam').value / 10).toFixed(1); };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
go();
