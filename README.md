# best-space-exploration-game-20261204-1200

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/zairzuab/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/zairzuab/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

VOIDWALKER: Echoes of the Unknown — an original, offline space-exploration game about
following a mysterious ancient transmission and leaving a light of your own. Fly the
Kestrel through a procedural starfield. Choose fuel-efficient or time-efficient routes,
survey six alien environments, pilot a surface skimmer between sample sites, decode ancient
memories, and upgrade your ship to cross the ancient veil. The expedition has a complete
ending, six reward-bearing missions, five achievements, and a persistent discovery journal.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3jbcqfgw&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>

## Play

Requires Node.js 22.18+ and desktop Chrome or Chromium. No install or build step.

    node serve.ts

Open http://localhost:8080. Saves stay in this browser. If browser storage is blocked, the game still works for the current session.

Controls:

- WASD / arrows: thrust or move the surface skimmer
- Mouse drag in space: steer toward the pointer
- Hold Space: brake; tap at low speed after scanning: land
- E: scan; F: collect near the selected surface beacon; R: research
- G: galaxy map; U: ship and upgrades; M: missions; J: journal
- 1: exploration; Escape / P: pause and settings
- Click a map destination, select a flight profile, then engage the jump

All controls also have visible buttons. Surface sample beacons can be selected with the mouse. The tutorial introduces movement, travel, scanning, collecting, and research.

## The expedition

Nine destinations: Wayfarer Anchorage; Veyra, an ocean world; frozen Iolith; desert Sereph; volcanic Cindrel; toxic Morrowveil; ancient Orison; the Hushed Fold anomaly; and the Listening Heart.

Fuel powers jumps. Energy powers scans and fieldwork. Minerals and crystals fund ship upgrades and repairs. Research data pays for upgrades and decoding. Ancient artifacts reveal the story and unlock its final destination. Quiet routes save fuel and reduce exposure; swift routes save time. Echo surges change with expedition time. Mapping the anomaly changes every later route.

Solar recharge, field fuel synthesis, repair, free anchorage services, and an emergency rescue prevent permanent resource softlocks. Ship upgrades affect scanner duration and gates, jump fuel, actual storage capacities, and hull protection.

## Original and self-contained

Canvas 2D procedural planets, nebulae, stars, terrain, spacecraft, and effects. WebAudio-synthesized original ambience and action sounds. No third-party game engine, remote assets, fonts, APIs, cookies, service workers, or runtime internet access. All names, lore, artwork, and game rules were written for this entry.

## Hand-in

    MAKEFUN_OUTPUT_DIR=tests/output-a node main.ts

This copies game/ and screenshots/ and builds the dossier using the unmodified kit library. main.ts has no installed dependencies and uses Node's standard library only.

The four screenshots are unedited 1280×800 JPEG browser captures. shots.json lists their deterministic playable starts. Screenshot scenes replay the real game rules and wait at a fixed frame until input resumes play.

## Verification

    node --test tests/rules.test.mjs
    node tests/capture.cjs
    node tests/playthrough.cjs
    python tests/verify.py

The capture and playthrough scripts use this VM's already-installed Playwright package and cached Chromium headless binary; neither is part of the game or grader runtime. The independent image verifier uses the locally available Pillow package. Reports are under tests/.

See HANDOFF.md for results, screenshot hashes, publication prerequisites, and parent-only submission commands. This worktree has not been submitted or published.

## License

MIT. LICENSE and vendor/makefun-game.ts are the competition kit's byte-identical copies.
