# Inside MedTech design system (version 3, December 2026)

How the site looks and why. Read this before changing a page, so new work stays consistent.

## Point of view

A calm, exact place to take medical devices apart. The chrome stays quiet so the working instrument on
each page, the thing you can actually change, carries the color and the attention.

- **Product:** free hands-on laboratories showing how medical devices turn the body into numbers, for learners 15 and up.
- **Character:** exact, curious, a little warm.
- **World:** the clinical sensor, its light, and the trace on a monitor.
- **The bright moment:** one per page. The live pulse waveform on the homepage, the instrument on each laboratory, the 3D model in the explorer.
- **Signature:** the coral dot. On a waveform it marks a beat the device counted; as a small square beside text it marks anything simulated.

## Color

| Token | Value | Job |
|---|---|---|
| `--ink` | `#0B1B33` | Body text |
| `--mute` | `#46576F` | Secondary text |
| `--faint` | `#5F6F86` | Small labels and meta (still 5:1 on white) |
| `--atl` | `#0B2A5B` | Headings, the one dark band on the homepage |
| `--cob` | `#1C55B0` | Links, controls, selection, the current stage |
| `--coral` | `#EE5F2A` | The one main action per page (dark text on it), counted beats, the simulation marker |
| `--n50` to `--n300` | navy-tinted greys | Bench band, hairlines, panel borders |
| `--sky`, `--blush` | pale tints | Notes and the two homepage panels |
| `--red` | `#C23B2B` | Charts only: blood with oxygen, the red LED |

No gradients, glows, colored shadows, glass blur or purple.

## Type

- Archivo Expanded for page titles and section headings (weight 560).
- Archivo for everything else. Labels in sentence case. Weights 400 to 600.
- Martian Mono only for measured values: readouts, units, axis ticks.

## Shape, space and motion

- Spacing from a 4 px scale (`--s1` 4 px to `--s24` 96 px).
- Controls 8 px corners, panels 16 px, anything nested inside a panel 4 px.
- Panels are white with a 1 px hairline. No shadows.
- Motion only answers the reader: press feedback (scale 0.97), 160 to 200 ms color changes with one ease-out curve,
  the live trace, and the signal path drawing itself once on the homepage. Everything respects reduced motion.

## Rules

- One main (coral) button per page at most.
- Numbering only where the content is a real sequence (laboratories, procedure steps, quiz questions).
- Every simulated number sits under the simulation marker.
- Copy is plain: headlines with no period, no exclamation marks, no hype words, no invented numbers.
- Run `python3 tools/judge/judge.py http://localhost:8765/` before shipping. It clicks every control and checks
  the list in `tools/judge/CHECKLIST.md`.
