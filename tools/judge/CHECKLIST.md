# What makes a site look and feel vibe-coded, and what the judge checks

Compiled December 2026 from published research and practitioner write-ups (sources at the end), plus the
unslop, Impeccable, Taste and Emil Kowalski design-engineering skills. Items marked **auto** are checked by
`judge.py`; the rest are checked by eye in the screenshot review.

## Look
- Purple or violet gradients, gradient text, aurora washes, glowing shadows (**auto**: gradient, gradient text, colored shadow)
- Glass panels with background blur (**auto**)
- Tracked uppercase labels above every heading (**auto**)
- Three or six identical icon cards in a row; cards nested in cards (**auto**: nested panels, as info)
- Stat banners ("10,000+ users"), pill badges above the headline ("New ✨")
- The default stack: Inter, shadcn defaults, Lucide sparkle and rocket icons
- Emoji used as icons or decoration (**auto**)
- Meaningless status dots and multicolored side stripes
- Heavy 700 to 900 headline weights (**auto**)
- Centered hero with everything stacked, more than two buttons

## Craft
- Spacing drift: values that are almost but not quite on a scale (**auto**: off the 4 px grid)
- Many near-identical colors, radii and font sizes (**auto**: counts reported)
- Missing hover, focus, active and disabled states (**auto**: visible focus on every tab stop)
- Focus hidden under a sticky header (**auto**, WCAG 2.4.11)
- Z-index fights (**auto**: values reported)
- `transition: all` and looping animation on things that are not live (**auto**)
- Layouts that break at in-between widths and at 200% zoom (**auto**: 1440, 820, 390 and 320 px; sideways scroll)

## Function
- Dead buttons, links to `#`, broken links and anchors (**auto**: every button is clicked, every link is fetched)
- Console errors and failed requests (**auto**)
- Sliders whose readout never changes; quiz answers with no feedback (**auto**)
- Forms without labels, clickable divs instead of buttons (**auto**)
- Missing alt text, low contrast, small touch targets (**auto**)
- New-tab links without `rel=noopener` or without saying so (**auto**)

## Copy and metadata
- Exclamation marks, headlines ending in a period, hype words, placeholder text (**auto** for the first three types)
- Same title or description on every page, missing share image, more than one h1 (**auto**)

## Sources
- The Fountain Institute, "7 Signs a UI Has Been Vibe Coded"
- Adrian Krebs's analysis of 500 Show HN sites, summarized by GIGAZINE (April 2026)
- OverlayQA, "7 Visual Bugs AI Code Generators Always Ship"
- HustleToAI, "How to Tell If a Website Was Vibe Coded (A Developer's Checklist)"
- Smashing Magazine, "The Accessibility Debt Of Vibe Coding" (December 2026)
- Addy Osmani, web-quality-skills: accessibility (WCAG 2.2)
- Emil Kowalski, skills: emil-design-eng and break-ui
- Damir Sokolovsky, unslop (CC BY 4.0)
