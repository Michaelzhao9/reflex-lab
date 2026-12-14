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

## Additions (2026-12-13)

- **Glass, second pass (user-requested: Apple frosted-glass buttons):** controls are capsules. The material has five parts: a translucent body with backdrop blur, a specular line along the top, a faint shade along the bottom, a rim that catches light at the top-left and bottom-right, and one soft offset shadow. The phone tab bar and the new-version notice are floating glass capsules. Schulte cells and the stage use the highlight, edge and shadow but no blur: there can be 49 cells, and timing matters there. The sidebar has no blur because nothing scrolls under it.
- **Surfaces:** stage, lists and panels carry one soft offset shadow, plus a top light in dark themes. This replaces "surface contrast only".
- **Countdown:** a run starts with a 3-second countdown shown in tenths, with a bar that drains at constant speed. It can be turned off in settings. The drill's own clock starts when the countdown ends. Presses during the countdown do nothing.
- **Ready panel:** before a run the stage shows the last score, the best, the recent average and the last 30 runs for the current setting. With no records it says so.
- **Result:** the number counts up, the rows rise, and a mark lands on a strip of the user's own earlier scores (from 5 earlier runs on). The result takes the stage's place until the next start.
- **Motion rules, tightened:** switching views is instant. Hover never moves anything; press scales to 0.97 in 120 ms. The sidebar selection is one pill that slides between items. One easing token (`--ease`) everywhere; UI transitions stay under 300 ms except the floating bars (400 ms). Script-driven motion checks the reduced-motion setting itself.
- **Phone:** while a drill runs, the tab bar slides away and the drill picker fades, so only the stage is left. Correct and wrong taps and a new record give haptic feedback where the browser supports it.
- **Records:** the trend chart has a readout that follows the pointer or finger. A 26-week training calendar sits above the per-day table.
- **Themes:** the two aim-trainer-inspired schemes are now labelled by colour (青蓝, 橙炭). Their stored ids are unchanged.
- **New version:** when the service worker has fetched a changed page, a notice offers a reload. It never appears during a run.

## Additions (2026-12-13, interaction pass)

- **Press:** the pressed look starts on pointerdown, set by script, and stays at least 90 ms so a quick tap is always seen. Going down takes 70 ms; the release uses `--spring` (a soft overshoot), the only place that curve is allowed. A spot of light sits where the finger or cursor touches a glass button.
- **Tabs and sidebar switch on pointerdown.** Nothing there scrolls, so there is no reason to wait for the finger to lift. The drill picker scrolls sideways and still switches on click.
- **Records:** the view appears first; the statistics are computed on the next frame.
- **Swipe:** on touch, a sideways drag on a drill view follows the finger 1:1 and moves to the previous or next drill on distance or speed. The first and last drill resist. Off during a run, on buttons and selects, and within 24 px of the screen edges.
- **Scroll:** the page never rubber-bands or pulls to refresh (`overscroll-behavior: none`); it moves only when there is more to see. During a run the stage ignores zooming and sideways panning; vertical scrolling stays, because a 7x7 grid is taller than a small phone.

## Additions (2026-12-13, Liquid Glass pass)

Follows the `apple-liquid-glass` skill (xenitV1/liquid-glass-skill, MIT).

- **Two layers.** Glass is for controls and navigation only: buttons, selects, the drill picker, the tab bar, the new-version notice. Lists, panels and the stage are opaque again.
- **Regular glass recipe.** A 0.72 tint (light `252,252,254`, dark `58,58,64`), `saturate(180%) blur(28px)`, a half-pixel top highlight and inner ring, a soft sheen over the top third, and a rim that is bright upper-left, faint on the sides and brighter again lower-right. The two-tone gloss from the earlier pass is gone.
- **Colour is rationed.** Only the primary action in a bar is tinted, on its background.
- **Refraction.** In Chromium engines (desktop Chrome and Edge, Android) the rim of the tab bar, the picker chips and the start and stop buttons bends what is behind it, through the skill's `refraction.js` (inlined at the end of `index.html`). Safari, all iPhone browsers and Firefox cannot run it and show the same glass without the bend. Off under reduced transparency.
- **Light behind the glass** is lowered to a quiet level; the fields are there so the blur has something to pick up.
- **Fallbacks:** reduced transparency, and browsers with no `backdrop-filter`, get opaque fills.

## Additions (2026-12-14)

- **Today** is the landing view and the first tab: five tasks, one per group, each with the reason it was picked and a goal. The plan is computed from records made before today (see the comment above `plan()` in `index.html`), so it does not change during the day.
- **Result page** offers the next open task of the day.
- **Records overview:** one card per drill on a single page, above the per-drill detail. A card selects the drill below.
- **Groups:** attention, inhibition, flexibility, memory, speed. Sidebar, phone picker and selectors follow them.
