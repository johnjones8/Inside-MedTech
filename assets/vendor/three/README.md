# Three.js (vendored)

A copy of the Three.js 3D library, used by the device explorer pages. Kept in the repo so the site does not depend on another server.

- Version: r170 (tag `r170` of https://github.com/mrdoob/three.js)
- Files: `three.module.min.js` (from `build/`), `OrbitControls.js` (from `examples/jsm/controls/`), `RoundedBoxGeometry.js` (from `examples/jsm/geometries/`), `RoomEnvironment.js` (from `examples/jsm/environments/`, soft studio lighting for reflections)
- License: MIT, see `LICENSE` in this folder. Copyright 2010-2024 Three.js Authors.

Also from `examples/jsm` of the same tag: `postprocessing/` (EffectComposer, RenderPass, OutputPass, GTAOPass and the passes they use), `shaders/` (the shaders those passes use), `math/SimplexNoise.js` and `utils/BufferGeometryUtils.js`. GTAOPass adds ambient occlusion, the soft shading in corners and gaps.

Pages load it through an import map, so `import * as THREE from 'three'` points at `three.module.min.js`.
To update: replace these files with the same files from a newer tag and test every explorer page.
