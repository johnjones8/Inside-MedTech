# Inside MedTech design system

How the site looks and why. Read this before changing a page, so new work stays consistent.

## Point of view

Inside MedTech is a lab manual for medical instruments. Its pages should feel like a well-made technical
publication with working instruments in it: numbered figures, a measurement chain you can follow, and
bench instruments you can operate. Every visual choice should come from that world (engineering drawings,
signal chains, monitor readouts, lab manuals), not from generic web templates.

The one bold element is the **signal chain**: the path a measurement takes through a device
(for the pulse oximeter: the device, then light and tissue, the PPG signal, noise, filtering and beats,
calibration and SpO2). It is the module's map, it appears at the top of every laboratory with the current
stage marked, and it replaces separate step lists. Everything around it stays quiet and disciplined.

## Color (unchanged palette, each color has one job)

| Token | Hex | Job |
|---|---|---|
| `--atl` navy | #0B2A5B | Headings, structural rules, the footer |
| `--ink` | #0B1B33 | Body text |
| `--cob` cobalt | #1C55B0 | Anything you can operate or follow: links, buttons, controls, live values, the current stage |
| `--steel` | #6F8FAF | Secondary lines: axes, connectors, inactive stages |
| `--rule` | #C9D3E0 | Hairlines and frames |
| `--bench` | #F4F7FB | The bench: the background band behind every working instrument |
| `--coral` | #E5604F | One meaning only: "this is a model, not a measurement" (the simulation marker) |
| red / infrared | #C23B2B / #0B2A5B | Wavelength data in charts only |

No gradients (except the functional light beam in the hero figure), no shadows, no glows, no purple.

## Type

- **Archivo Expanded**: page titles and section headings only. A wide, engineered face, like instrument lettering.
- **Archivo**: everything else, including labels. Labels are sentence case, semibold, never tracked capitals.
- **Martian Mono**: numbers that are measurements (readouts, units, axis ticks, values in tables), figure
  numbers. Never used for prose or ordinary labels.
- Scale (rem): 0.8125, 0.9375, 1.0625 (body), 1.25, 1.5, 2.25, 3.25, 4.5. Body measure 60 to 70 characters.

## Shape

- Things you can press or drag: 6 px corners.
- Things that hold content (figures, instruments, tables): square corners and hairline frames.
  Figures keep their corner registration marks, as on engineering drawings.
- No cards for the sake of cards. A list of things is a list with rules between items.

## Layout

- 12 column grid, content left aligned. Reading pages use a margin column (section heading and notes)
  beside a text column of about 65 characters.
- Rhythm comes from alternating **reading** (white, narrow measure) and **bench** bands (full width,
  `--bench` background) that hold instruments. A laboratory opens with its instrument, not with reading.
- Phones: one column, the instrument first, controls directly below the chart, no sticky panels that
  cover what you are adjusting.

## Rules

- Section labels only where they say something (for example "Laboratory 3"). No numbered eyebrows above
  every heading, no stat banners, no arrows appended to buttons.
- Numbered lists only for real sequences (stages of the chain, steps to try, quiz questions).
- Status markers ("in development") only where items differ. If everything in a list is open, say nothing.
- Every simulated number sits under the coral simulation marker. No reading is ever presented as a measurement.
- Motion only in response to a person, or to show a signal changing. Respect reduced motion.
- Copy names things by what they do, in plain words, for learners 15 and up. Buttons say exactly what happens.
