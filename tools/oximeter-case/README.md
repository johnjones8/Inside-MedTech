# Pulse oximeter part builder

`build.mjs` makes the detailed molded and machined parts of the 3D pulse oximeter model and saves them,
compressed, to `assets/devices/pulse-oximeter-case.js`:

- the two case halves: hollow 1.5 mm walls, domed and sloped tops, filleted edges, the parting seam,
  the display window and lens recess, the button hole, the finger entry, hinge lugs with a spring pocket,
  and inside: screw bosses, display locating ribs, battery cradles and contact retainers
- the battery cover (grip grooves, raised arrow, inner rib)
- the two silicone finger pads (finger-shaped channel, retaining flange, light windows)
- the rubber button (raised power symbol, flange, plunger)
- an AAA cell (label wrap with a crimp groove, metal ends) and a pan-head screw

The website does not run this script. Visitors download only the finished, compressed shapes.
Run it again only if you change one of these parts.

## How it works

Each part is a signed distance field (`sdf.mjs`): a function that is negative inside the part and positive
outside. Shapes are combined with smooth unions and subtractions, which produce the rounded edges and
fillets that real molded parts have. The script samples each field on a fine grid (0.04 to 0.2 mm),
extracts the surface, snaps it onto the exact shape, simplifies it with meshoptimizer while keeping it
within about 0.02 mm of the detailed surface, and compresses it.

## How to run it

You need Node.js 18 or newer. Nothing else to install: meshoptimizer is in `vendor/` (MIT license).

```
node tools/oximeter-case/build.mjs              # build and save every part (about 30 seconds)
node tools/oximeter-case/build.mjs button,screw # test some parts without saving
```

## Where to change things

All sizes are in millimeters. Axes: x along the device (the finger opening is at minus x), y up,
z across. The halves part at y = 0 and the hinge pin runs along z at x = 26. Each step in `build.mjs`
has a comment. If you move something here (for example the display window), also move the matching
part in `assets/devices/pulse-oximeter.js` (for example the display module).
