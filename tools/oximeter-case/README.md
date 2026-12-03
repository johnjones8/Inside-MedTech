# Pulse oximeter case builder

`build.mjs` makes the molded parts of the 3D pulse oximeter model: the two case halves (hollow, with a domed
and sloped top, a finger channel, a display window, a button hole and hinge knuckles), the two silicone finger
pads, and the battery cover. It carves simple shapes out of each other (constructive solid geometry, CSG) and
saves the finished shapes to `assets/devices/pulse-oximeter-case.js`.

The website does not run this script. Visitors only download the finished shapes, so the page stays fast.
Run it again only if you change the case design.

## How to run it

You need Node.js (version 18 or newer). From this folder:

```
npm install three@0.170.0 three-bvh-csg@0.0.17 three-mesh-bvh@0.9.1
node build.mjs
```

Then reload the explorer page to see the new shapes. The `node_modules` folder that `npm install` creates
is not part of the website and is ignored by git.

## Where to change things

All sizes are in millimeters. Axes: x along the finger (the finger enters from the minus side), y up,
z across the device. The hinge is at the back (plus x). Each step in `build.mjs` has a comment saying
what it cuts or adds. If you move a part here (for example the display window), also move the matching
part in `assets/devices/pulse-oximeter.js` (for example the display).
