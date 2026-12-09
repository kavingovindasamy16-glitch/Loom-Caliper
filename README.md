# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Menu, HUD & Level 1–2 screens
  style.css     # Responsive weaving-loft theme, modals, HUD & result overlays
  game.js       # Modular Canvas renderer, caliper, parts, hazards & Levels 1–2 logic
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases

### Phase 1–9 — Workshop, Menu, HUD, Caliper, Parts, Detection, Chutes & Resource System
- **1200 × 700 Landscape Canvas** with responsive scaling, animated tapestry weaving workshop backdrop, Main Menu, Level Selection, How to Play, Settings, and Web Audio feedback.
- **Live HUD & Resource Tracking**: Level number & name, Score, Remaining Time, Accuracy %, Supply remaining, Processed / Accepted / Rejected counts, Target progress bar, Pause/Resume (`P`), Restart, Sound, and Menu (`Escape`).
- **Shuttle-Weft Caliper & Detection**: Horizontal two-jaw caliper (`10–80 mm`) with `←` / `→`, drag, rail-click, and scroll controls, millimeter difference readout, configurable tolerance, PASS → **ACCEPTED** / FAIL → **REJECTED** routing.

### Phase 10 — Level 1: Beginner Weaver
- `15` parts, `80%` required accuracy (`12+` accepted), `Easy` difficulty, `None` hazards, beginner `4 mm`-stepped widths, intro briefing, Victory (`>= 80%`) and Retry (`< 80%`) screens.

### Phase 11 — Level 2: Thread Pressure
- **Specs**: Level 2 (`Thread Pressure`), `20` total parts, `85%` required accuracy (`17+` accepted), `Medium` difficulty, `Moving warp threads` hazards.
- **Moving Warp Thread Hazards**: Two smoothly oscillating warp-thread shuttles sweep across the right-side exit lanes with visible `CLEAR` / `HAZARD` indicators; colliding parts suffer a `-50 PTS` snag and spoil accepted weaves into the **REJECTED** chute.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
