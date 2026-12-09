# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Menu, HUD & Progression UI
  style.css     # Responsive weaving-loft theme, modals, locks & Victory styles
  game.js       # Modular Canvas renderer, gameplay mechanics & progression logic
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases & Levels

### Core Workshop Systems (Phases 1–9)
- **1200 × 700 Landscape Canvas** with responsive scaling, animated tapestry weaving workshop backdrop, Main Menu, Level Selection, How to Play, Settings, and Web Audio feedback.
- **Live HUD & Resource Tracking**: Level number & name, Score, Remaining Time, Accuracy %, Supply remaining, Processed / Accepted / Rejected counts, Target progress bar, Pause/Resume (`P`), Restart, Sound, and Menu (`Escape`).
- **Shuttle-Weft Caliper & Detection**: Horizontal two-jaw caliper (`10–80 mm`) with `←` / `→` (`Shift + ←/→` for `0.5 mm`), drag, rail-click, and scroll controls, millimeter difference readout, configurable tolerance, PASS → **ACCEPTED** / FAIL → **REJECTED** routing.

### Level 1 — Beginner Weaver (Phase 10)
- `15` parts, `80%` required accuracy (`12+` accepted), `Easy` difficulty, `None` hazards.

### Level 2 — Thread Pressure (Phase 11)
- `20` parts, `85%` required accuracy (`17+` accepted), `Medium` difficulty, `2` moving warp thread hazards.

### Level 3 — Precision Workshop (Phase 12)
- `25` parts, `88%` required accuracy (`22+` accepted), `Hard` difficulty, `3` part categories (**Narrow**, **Medium**, **Wide**) + moving warp threads.

### Level 4 — Tangled Loom Emergency (Phase 13)
- `30` parts, `90%` required accuracy (`27+` accepted), `Very Hard` difficulty, `4` multi-pattern warp threads (`sine`, `triangle`, `pulse`, `bounce`) with nearby hazard warnings.

### Level 5 — Master Weaver Challenge (Phase 14)
- `40` parts, `92%` required accuracy (`37+` accepted), `Expert` difficulty, progressive belt & thread speed scaling across gameplay, `0.5 mm` precision widths across all 3 categories, all multi-pattern warp threads, and a special **Master Weaver** victory screen.

### Level Progression & Persistence (Phase 15)
- Sequential unlocking starting with **Level 1** unlocked by default and unlocking **Levels 2–5** upon passing each preceding level.
- Browser `localStorage` persistence (`loomCaliperProgressV1`) storing unlocked levels, cleared status, best score per completed level, and best accuracy per level across browser refreshes.
- **Level Selection** displays Locked/Unlocked/Cleared states and per-level best score & best accuracy, allowing replay of any unlocked level.
- **Victory Screen** includes a **Next Level** button when the next shift unlocks, and **Level Selection** / **Settings** provide a **Reset Progress** button with confirmation dialog.

### Collision Detection & Failure System (Phase 16)
- Unified AABB collision engine across **all 5 levels** checking incoming & exiting parts against moving warp threads, the **Weft Tension Press**, **Diverter Blade Gate**, and **Chute Pillar**.
- **Feed Brake (`B` / `[B] HOLD FEED` lever)** lets players halt the incoming belt cleanly before incoming warp threads.
- **Anti-Pass-Through & Single-Count Recovery**: collided parts halt at impact, flash sparks and penalty feedback (`-50` / `-60` pts), increment the live HUD `Collisions` counter once per incident, and tumble out cleanly without blocking the queue.

### Sound Effects & Animations (Phase 17)
- Zero-dependency **Web Audio API** sound synthesizer + procedural weaving-loft background music (starts strictly after first user interaction and respects **Sound ON/OFF** toggles immediately): button clicks, part workshop arrival, PASS chime, FAIL tone, ACCEPTED/REJECTED chute sounds, collision crash, and victory/retry fanfares.
- Smooth `requestAnimationFrame` delta-timed canvas & CSS animations: belt weave bobbing, exponential caliper jaw easing, chute catch bounce & burst badges, warp shuttle shimmer trails, PASS/FAIL pulse rings, menu button hover sheen/stagger transitions, and level victory / Master Weaver confetti & shimmer effects.

### UI Polish & Responsive Workshop Theme (Phase 18)
- Consistent walnut-timber, aged-brass, crimson, and parchment color theme with high-contrast readable typography, accessible focus rings, and descriptive tooltips.
- Refined desktop, tablet, and mobile responsive breakpoints across the HUD, Main Menu, Level Selection, 5 Level Intros, Pause, and Victory/Retry screens.
- Machined caliper rail detailing (`MM` scale badge, tolerance LED glow), conveyor guide-rail rivets, and glowing output chute throats.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
