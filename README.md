# Loom Caliper

**Loom Caliper** is a 2D single-screen precision measurement and resource-management browser game set inside a warm, industrial traditional tapestry weaving workshop. Players operate a two-jaw horizontal **shuttle-weft caliper** in millimeters (`mm`) to inspect incoming woven parts, avoid moving warp threads and mechanical workshop obstacles, and route finished parts into competing **ACCEPTED** and **REJECTED** output chutes.

---

## Game Overview

Inside a wood-timbered weaving loft illuminated by overhead copper pendant lamps and drifting dust motes, textile parts—Boat Shuttles, Weft Bobbins, Reed Combs, Brass Weights, and Jacquard Cards—roll down an incoming conveyor belt from the hopper into a central brass-and-steel measurement platen.

Once a part pauses inside the fixed left anvil (`N1`), the incoming belt halts automatically while you calibrate the sliding right jaw (`N2`) to match the part's millimeter width within the allowed tolerance. Finalizing the measurement sends accurate (**PASS**) parts through the Y-junction diverter onto the upper conveyor into the **ACCEPTED** guild chest, and routes inaccurate (**FAIL**) parts onto the lower conveyor into the **REJECTED** salvage chute—all while dodging moving warp threads and brass weft tension presses.

---

## Game Objectives

- Measure incoming textile parts accurately to reach or exceed each level's **required accuracy percentage** and **accepted parts quota** before time runs out.
- Manage a **limited per-level part supply**—every collision or ruined weave consumes supply and lowers accuracy.
- Dodge moving warp thread shuttles, oscillating brass tension presses, and diverter gate blockades using **Feed Brake** holds and smart release timing.
- Unlock and master all **five workshop levels**, preserving your **Best Score** and **Best Accuracy** locally in your browser.

---

## Main Features

- **100% Procedural HTML5 Canvas Environment (`1200 × 700`)**: No external sprites or asset dependencies—all wooden beams, tapestries, rotating cogwheels, belts, parts, calipers, and chutes are drawn procedurally with smooth delta-timed animations.
- **Interactive Two-Jaw Shuttle-Weft Caliper**: Smooth exponential jaw easing (`10–80 mm`), millimeter scale markings, live `DIFF` calculation, configurable tolerance override in Settings, tolerance LED glow, and hold-to-lock detection.
- **Complete 5-Level Campaign & Sequential Progression**: Level 1 starts unlocked; Levels 2–5 unlock sequentially upon victory and persist across browser refreshes via `localStorage` (`loomCaliperProgressV1`) alongside per-level **Best Score**, **Best Accuracy**, **Next Level** flow, and **Reset Progress** confirmation.
- **Unified Collision & Hazard System**: Moving warp threads across both incoming (`x = 414`) and upper/lower exit belts, oscillating **Weft Tension Press** obstacle, structural **Chute Pillar**, and **Diverter Blade Gate** with pre-collision proximity alerts, pass-through prevention, single-count guards, and spark/rebound recovery.
- **Web Audio Synthesizer & Weaving-Loft Music**: Zero-dependency Web Audio SFX for button clicks, part entries, PASS chimes, FAIL buzzes, ACCEPTED/REJECTED chute landings, collisions, victory fanfares, and procedural background loom music (activated strictly after user interaction and controlled via **Sound ON/OFF** toggles).
- **Responsive UI & Polished Accessibility**: Consistent walnut-timber and aged-brass theme across desktop, tablet, and mobile viewports with keyboard focus rings, tooltips, Pause/Resume, Restart, How to Play, and Settings modals.

---

## Description of All Five Levels

| Level | Name | Difficulty | Part Supply | Required Accuracy | Target Quota | Duration | Categories & Hazards |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **Beginner Weaver** | Easy | `15` | `80%` | `12+` Accepted | `03:00` | Beginner-friendly widths (`20–60 mm`), tolerance `±4.0 mm`. Hazards: **None** (structural diverter/pillar collision rules active). |
| **2** | **Thread Pressure** | Medium | `20` | `85%` | `17+` Accepted | `03:00` | Widths `18–66 mm`, tolerance `±3.0 mm`, `1.25x` belt speed. Introduces incoming + upper/lower **Moving Warp Threads** and **Weft Tension Press**. |
| **3** | **Precision Workshop** | Hard | `25` | `88%` | `22+` Accepted | `03:15` | Adds **3 Part Categories** (**Narrow** `14–27 mm ±1.0`, **Medium** `30–49 mm ±1.5`, **Wide** `52–72 mm ±2.0`) with faster belts (`1.45x`) & hazards. |
| **4** | **Tangled Loom Emergency** | Very Hard | `30` | `90%` | `27+` Accepted | `03:30` | All 3 categories with tightened tolerances (`0.85x` scale, `>= 1.0 mm`), `1.55x` pace, incoming warp thread, **4 Multi-Pattern Exit Threads** (`sine`, `triangle`, `pulse`, `bounce`), and Weft Tension Press. |
| **5** | **Master Weaver Challenge** | Expert | `40` | `92%` | `37+` Accepted | `05:20` | **0.5 mm** half-millimeter widths across all 3 categories (`±0.8 mm` to `±1.6 mm`), **progressive difficulty surge** (conveyor & hazard speeds increase smoothly across the shift), all warp patterns, and a special **Master Weaver** victory screen. |

---

## Controls and Instructions

### Mouse / Pointer Controls
- **Drag Sliding Jaw (`N2`)** or **Click & Drag Along Scale Rail**: Adjust caliper measurement width (`10–80 mm`).
- **Mouse Wheel**: Scroll up/down over the workshop canvas to step caliper width by `±2 mm`.
- **Click `MEASURE PART (ENTER)`**: Finalize measurement immediately for the part currently inside the caliper.
- **Click `[B] HOLD FEED` / `[B] RESUME FEED`**: Pause or resume the incoming conveyor before incoming warp threads.
- **Click Diverter Hub**: Manually toggle the Y-junction diverter arm between Upper (`ACCEPTED`) and Lower (`REJECTED`) lanes.

### Keyboard Controls
- **`←` / `→`** or **`A` / `D`**: Move adjustable jaw `N2` left/right (`1 mm` tap step; hold for smooth glide).
- **`Shift + ←` / `→`** (or `Shift + A/D`): Fine precision adjustment (`0.5 mm` tap step and `0.32x` fine glide speed for Level 5 half-millimeter parts).
- **`Enter`**: Detect `PASS` / `FAIL` immediately for the measuring part (or hold in the green zone for `0.55s` to auto-measure).
- **`B`**: Toggle the Incoming Feed Brake (`HOLD FEED` / `RESUME FEED`).
- **`Space`**: Toggle the right-side diverter gate direction.
- **`P`**: Pause or Resume the active shift.
- **`Esc`**: Close open menu modals or return from gameplay to the Main Menu.

---

## Scoring and Measurement Rules

- **Measurement Comparison**:
  - Measured width (`currentWidthMm`, rounded to `0.1 mm`) is compared against the actual incoming part width (`widthMm`):
    `absDiffMm = |measuredMm - actualMm|`
  - **PASS** if `absDiffMm <= toleranceMm` (either category/shift default tolerance or custom Settings override).
  - **FAIL** if `absDiffMm > toleranceMm`.
- **Scoring & Accuracy Rewards**:
  - **PASS Points**: `Math.round((100 + accuracyReward + streakBonus) * shift.speedMultiplier)`
    - `accuracyReward`: `+50` if `absDiffMm <= 0.5 mm`, `+25` if `absDiffMm <= toleranceMm * 0.5`, else `0`.
    - `streakBonus`: `+10` per consecutive PASS beyond the first, capped at `+40`.
  - **FAIL Measurement Penalty**: `-40` points (floored at `0`), streak resets to `0`, routed to **REJECTED**.
  - **Collision Penalties**:
    - Hitting a **Moving Warp Thread**, **Diverter Gate**, or **Chute Pillar**: `-50` points (floored at `0`).
    - Hitting the **Weft Tension Press**: `-60` points (floored at `0`).
    - Incoming collisions consume `1` supplied part directly as failed/rejected; exit collisions spoil an `ACCEPTED` weave into `REJECTED` and decrement `correctCount`. Every collision is counted strictly once per part.
  - **Level Accuracy**: `Math.round((correctCount / partsProcessed) * 100)`. You pass when all supplied parts are processed (`partsProcessed >= totalSupply`) within the timer and `accuracy >= shift.requiredAccuracy`.

---

## Technologies Used

- **HTML5** — Semantic game shell, HUD, level overlays, and accessible modals.
- **CSS3** — Custom properties theme, Grid/Flexbox responsive layout, button sheen/bounce transitions, and celebratory keyframes (`prefers-reduced-motion` supported).
- **JavaScript (ES6+)** — Single modular IIFE runtime in `game.js` with `requestAnimationFrame` delta timing.
- **HTML5 2D Canvas API** — Procedural 2D workshop art, parts, calipers, obstacles, and particle rings (`1200 × 700`).
- **Web Audio API** — Synthesized sound effects and procedural background workshop music.
- **Web Storage API (`localStorage`)** — Persistent unlocked levels, completion history, Best Score, and Best Accuracy records.

---

## Project Folder Structure

```text
Loom Caliper/
├── index.html   # Game markup, 1200x700 Canvas, HUD, Main Menu, Modals & Result Overlays
├── style.css    # Walnut & brass theme, responsive breakpoints, transitions & animations
├── game.js      # Core loop, mechanics, collision engine, Web Audio synth & Canvas renderer
├── assets/      # Reserved folder for optional future external media/sprites
└── README.md    # Complete game guide, level breakdown, rules & run instructions
```

---

## How to Download and Run the Game

1. **Download or Clone**:
   - Download the project folder (`Loom Caliper/`) or clone the repository onto your computer. Keep `index.html`, `style.css`, and `game.js` in the same folder.
2. **Option A — Direct Browser Launch**:
   - Double-click `index.html` (or choose **File -> Open File...** in Chrome, Edge, Firefox, or Safari).
3. **Option B — Local Development Server (Recommended)**:
   - Open a terminal inside the `Loom Caliper/` folder and run:
     ```bash
     python -m http.server 8000
     ```
     *(Or use any static server such as VS Code Live Server or `npx serve .`)*
   - Visit `http://localhost:8000` in your browser.
4. Click or press any key once loaded to enable Web Audio SFX and background workshop music.

---

## Future Improvements

- **Custom Loom Endless / Rush Mode**: Endless workshop queue mode unlocking after conquering Level 5 (`Master Weaver Challenge`).
- **Leaderboard & Speedrun Splits**: Local per-level fastest clear time tracking alongside Best Score and Best Accuracy.
- **Audio Volume Sliders**: Independent volume sliders for Workshop SFX and Background Music inside Settings.
- **Touch Action Bar for Mobile**: Dedicated on-screen tactile `Hold Feed` and `Measure` buttons below the canvas on touchscreen viewports.
