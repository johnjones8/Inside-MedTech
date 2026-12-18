# Inside MedTech design notes (December 2026 redesign)

## Point of view

The site looks like the **service documentation for a medical device**: a datasheet or a
service manual. That is the real paper world of biomedical engineering, and it already has
the qualities this site needs: it is precise, dense without being crowded, honest about
limits ("CAUTION"), and organized into numbered sections, figures, and tables.

It is a manual for learners, so the type is larger and the sentences are plainer than a real
datasheet. The structure, the ink, and the discipline are borrowed directly.

## Ink

Two-color printing: black plus one spot color. Every color has one job.

| Token | Value | Job |
|---|---|---|
| `--ink` | `#000000` | Text, rules, frames, controls |
| `--paper` | `#FFFFFF` | Page |
| `--g1` | `#4A4A4A` | Secondary text |
| `--g2` | `#6E6E6E` | Captions, small print (4.5:1 on white) |
| `--line` | `#BDBDBD` | Light rules inside tables and lists |
| `--shade` | `#EDEDED` | Table header rows, the bench under an instrument |
| `--red` | `#C8201E` | The spot color: section numbers, the current stage, the red LED, blood with oxygen |
| `--caution` | `#FFCC00` | Only the CAUTION / simulated-data label |

In charts: blood with oxygen and the red LED are red; blood without oxygen and the infrared
LED are black. No other hues.

## Type

TeX Gyre Heros (a free Helvetica-style family, GUST Font License), served from `assets/fonts`.

- **Heros Condensed Bold, capitals**: page titles and numbered section headings only. This is
  the voice of a manual's headings. Nowhere else is set in capitals.
- **Heros Condensed**: navigation, labels, table headers, figure titles.
- **Heros**: all reading text, at 17px, line height 1.55, measure under 70 characters.
- Numbers use tabular figures. There is no monospace face.

## Shape

- Square corners everywhere. Frames are 1px or 2px black lines, never shadows.
- Buttons: 2px black border. Primary is black with white text. A pressed toggle is black.
- Tables look like datasheet tables: shaded header row, ruled cells.

## Structure

- Every laboratory is a **numbered section** of the Pulse Oximeter manual (Section 1 to 5;
  the device explorer is Section 0). Headings inside are numbered 3.1, 3.2, and figures
  Figure 3-1, 3-2, because the content really is a sequence.
- A page opens with a **title block**, like the corner of an engineering drawing: the big red
  section number, the title, the purpose, and what you will learn.
- The simulator is a **front panel**: one 2px frame holding the display, the controls, and the
  readouts, with a header strip that says it is a simulator.

## The one bold element

The **block diagram**. The measurement chain is drawn as a signal-flow block diagram: boxes
joined by arrows, from the device to the oxygen estimate. Each box is a laboratory. It is the
homepage's main figure and it opens every laboratory with the current block filled black.

## Rules

- No cards, no shadows, no gradients, no rounded corners, no tinted blues.
- Capitals only for numbered section headings and page titles.
- Numbering only where the content is a real sequence (sections, figures, procedure steps).
- Every simulated number sits inside a front panel marked "Simulated" with the caution label.
- Motion only in response to the user (the homepage figure animation can be paused and stops
  for reduced motion).
- Plain copy, sentence case, American spelling.
