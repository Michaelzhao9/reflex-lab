# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static single-file HTML/CSS/JS (user decision). One `.html` file holds the whole app: no build step, no external fonts or libraries, no network requests except loading itself. Opened directly from disk, or installed as an offline PWA from the hosted copy (a small service worker, a manifest and icons sit beside the file for that).

## Users

One person: a Valorant player who trains aim daily and wants to train attention, inhibition, working memory, and reaction speed alongside it. Sessions are short (10 to 15 minutes), usually as a warm-up before aim practice, at a desktop with mouse and keyboard. Sometimes on a phone with touch.

## Product Purpose

A personal offline cognitive-drill trainer with a durable record. Success means the user runs the drills daily, can stop and restart any drill instantly, and can see from the statistics whether they are actually improving or only fluctuating.

## Positioning

Everything in one offline file with the user's own long-term data and honest statistics. No account, no sync, no upsell, no "brain age" claims.

## Operating Context

- Opened from `file://` in a desktop browser, or installed from the hosted copy on desktop and phone. After the first load the hosted copy works with no network.
- Records live in the browser's IndexedDB for that browser and origin (the hosted copy and a file on disk keep separate records). JSON export and import are the backup and the way to move data between devices.
- Keyboard-first on desktop: `R` restarts the current drill, `Delete`/`Backspace`/`Esc` stops it, `Space` is the main response key.

## Capabilities and Constraints

- Drills: Schulte table (sizes 3 to 7; after a correct tap the cell stays, dims, or disappears), Stroop (Chinese colour words, answer the ink colour), Go/No-Go, N-back (1 to 3), simple reaction time (Human Benchmark style: wait for the colour change, then click).
- Every drill can be stopped and restarted at any moment. A stopped run is not recorded.
- Records view uses statistical methods: central tendency, spread, confidence interval, trend with significance, and a comparison of recent against earlier sessions.
- Scores from different difficulty settings (grid size, N, Schulte mark mode) are not comparable and are analysed separately.
- UI language: Simplified Chinese.
- Must work with no network at all.

## Brand Commitments

Name: Reflex Lab. Mark: a rounded square in the accent colour holding an open ring with a centre dot (a target with a gap).

User-stated binding constraint: premium, Apple-quality feel.

## Evidence on Hand

No real performance data yet. Do not fabricate sample records, norms, or percentile claims in the UI.

## Product Principles

1. Honest numbers. Show uncertainty and sample size; never claim an improvement the data does not support.
2. Zero friction to start, stop, and restart. The 3-second countdown before a run is the one deliberate pause (user-requested); it can be turned off.
3. The stimulus is the interface during a drill. Everything else recedes.
4. The user's data is theirs: local, exportable, never sent anywhere.

## Accessibility & Inclusion

Stroop depends on colour discrimination by design. All other state must not rely on colour alone. Respect reduced-motion preferences. Touch targets large enough for phone use.
