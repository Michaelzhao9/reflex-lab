# Design

Mode: Operate. A personal training instrument. During a drill the stimulus is the interface and everything else recedes.

## World

Apple system-app restraint (user-pinned: "苹果质感"). Calm neutral surfaces, one accent, precise type, real depth only where chrome floats over content.

## Decisions

- **Type:** the platform system stack (`-apple-system`, SF Pro, PingFang SC). Pinned by the offline single-file constraint and the Apple brief; no web fonts. Fixed rem scale. Tabular numerals for every measurement.
- **Colour:** follows the system light/dark setting, with a manual override. Light: `#f5f5f7` ground, white surfaces, `#1d1d1f` text. Dark: black ground, `#1c1c1e` surfaces. One accent (system blue) for the primary action, current selection, and focus. Green and red are reserved for correct/wrong and go/stop, always paired with a shape or text cue.
- **Elevation:** surface contrast only. No borders plus shadows on the same element. Translucent blur only on chrome that floats over content (sidebar, phone tab bar).
- **Shape:** 16px surfaces, 10px controls, pills only for small tags.
- **Layout:** desktop is a sidebar plus one centred column. Phone is the same column with a bottom tab bar and a horizontal drill picker. Records use grouped lists, not metric cards.
- **Motion:** 150 to 250 ms state transitions. One authored moment: the result number settling in after a run. Reduced-motion users get none.
- **Stroop inks:** red, green, blue, purple, tuned per theme so each passes contrast on its surface.

## Additions (2026-12-12)

- **Themes:** seven choices, remembered between visits: follow system, light, dark, black-gold, black-white, and two aim-trainer-inspired schemes (teal on navy, orange on charcoal). Each theme overrides only ground, surface, text, and the single accent; green and red keep their meaning everywhere.
- **Glass controls (user-requested):** every button and select uses one material: translucent fill, top highlight, hairline edge, soft offset shadow, backdrop blur. Primary actions add the accent with a top sheen and a coloured shadow. Solid fallback under reduced transparency.
- **Motion rule:** stimuli never animate in. Colour and content changes that are timed appear in a single frame. Animation is for feedback (correct pop, wrong shake), results (number settles, rows rise, record tag pops), and charts (line draws, bars grow).
- **Timing rule:** a stimulus onset is the timestamp of the frame after it was drawn; a response is the input event's own timestamp. Presses under 100 ms count as anticipation.
