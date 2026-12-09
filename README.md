# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Menu, HUD & Level 1 screens
  style.css     # Responsive weaving-loft theme, modals, HUD & result overlays
  game.js       # Modular Canvas renderer, caliper, parts, chutes & Level 1 logic
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases

### Phase 1 & Phase 2 — Tapestry Workshop Environment
- **1200 × 700 Landscape Canvas** with responsive scaling inside a warm oak-and-brass frame.
- **Tapestry Weaving Workshop**: Wooden walls, perspective oak floorboards, sunlit arched window, hanging tapestry banner, upright tapestry loom, flywheel & belt drive, meshed brass gears, background threads, copper pipes, and warm pendant lamps.

### Phase 3 — Main Menu
- Animated tapestry workshop background with **Play**, **Level Selection**, **How to Play**, **Settings**, and **Sound ON/OFF** toggle.

### Phase 4–9 — HUD, Caliper, Parts, Detection, Chutes & Resource System
- **Live HUD**: Level number & name, Score, Remaining Time, Accuracy %, Supply remaining, Processed / Accepted / Rejected counts, Target progress bar, Pause/Resume (`P`), Restart, Sound, and Menu (`Escape`).
- **Shuttle-Weft Caliper**: Horizontal two-jaw caliper (`10–80 mm`) with `←` / `→`, drag, rail-click, and scroll controls plus live green tolerance band and `DIFF ±X.X mm` readout.
- **Incoming Parts & Exact Detection**: Auto-generated parts halt the incoming conveyor one at a time, evaluate PASS/FAIL within millimeter tolerance, route accepted parts to **ACCEPTED** and rejected parts to **REJECTED**, and enforce per-level supply limits.

### Phase 10 — Level 1: Beginner Weaver
- **Specs**: Level 1 (`Beginner Weaver`), `15` total parts, `80%` required accuracy (`12+` accepted), `Easy` difficulty, `None` hazards.
- **Complete Flow**: Level 1 introduction screen with beginner instructions, beginner-friendly `4 mm`-stepped part widths (`20–60 mm`), automatic level completion after all `15` parts are processed, **Victory** screen (`>= 80%` accuracy) or **Retry** screen (`< 80%` accuracy / timeout), plus **Main Menu** return.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
