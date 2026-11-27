# Lumen

A small ray tracer in plain JavaScript. It draws spheres on a checker floor with shadows, shiny highlights and mirror bounces, and shows the result on a canvas.

![Lumen](docs/screenshots/render.png)

## Layout
- `src/vec.js` three component vector maths.
- `src/shapes.js` sphere and plane intersection, and a nearest hit search.
- `src/render.js` the camera, the shading (ambient, diffuse, specular, shadow rays, reflection) and the pixel loop.
- `src/scene.js` the scene shown in the page.

## Tests
They check the maths directly: ray and sphere hits from outside and inside, misses, hits behind the origin, plane normals, the camera centre ray, a shadowed floor point against an open one, and that rendering is deterministic.

## Run
```
npm test
npm start   # http://localhost:8799
```
Change the resolution, how mirror-like the red sphere is, or the camera height, then press Render.
