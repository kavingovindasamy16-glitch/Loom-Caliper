# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Menu, HUD & Levels 1–4 screens
  style.css     # Responsive weaving-loft theme, modals, HUD & result overlays
  game.js       # Modular Canvas renderer, caliper, parts, hazards & Levels 1–4 logic
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases & Levels

### Core Workshop Systems (Phases 1–9)
- **1200 × 700 Landscape Canvas** with responsive scaling, animated tapestry weaving workshop backdrop, Main Menu, Level Selection, How to Play, Settings, and Web Audio feedback.
- **Live HUD & Resource Tracking**: Level number & name, Score, Remaining Time, Accuracy %, Supply remaining, Processed / Accepted / Rejected counts, Target progress bar, Pause/Resume (`P`), Restart, Sound, and Menu (`Escape`).
- **Shuttle-Weft Caliper & Detection**: Horizontal two-jaw caliper (`10–80 mm`) with `←` / `→`, drag, rail-click, and scroll controls, millimeter difference readout, configurable tolerance, PASS → **ACCEPTED** / FAIL → **REJECTED** routing.

### Level 1 — Beginner Weaver (Phase 10)
- `15` parts, `80%` required accuracy (`12+` accepted), `Easy` difficulty, `None` hazards, beginner `4 mm`-stepped widths.

### Level 2 — Thread Pressure (Phase 11)
- `20` parts, `85%` required accuracy (`17+` accepted), `Medium` difficulty, `2` moving warp thread hazards.

### Level 3 — Precision Workshop (Phase 12)
- `25` parts, `88%` required accuracy (`22+` accepted), `Hard` difficulty, `3` part categories (**Narrow** `±1.0 mm`, **Medium** `±1.5 mm`, **Wide** `±2.0 mm`) + brisk moving warp threads.

### Level 4 — Tangled Loom Emergency (Phase 13)
- `30` parts, `90%` required accuracy (`27+` accepted), `Very Hard` difficulty, `4` multi-pattern warp threads (`sine`, `triangle`, `pulse`, `bounce`), nearby hazard warning rings & exit beacons, and tightened multi-category tolerances.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
