# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Main Menu, HUD & Pause dialog
  style.css     # Responsive weaving-loft theme, menu modals & HUD styling
  game.js       # Modular Canvas renderer, caliper, incoming parts, detection & chutes
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases

### Phase 1 & Phase 2 — Tapestry Workshop Environment
- **1200 × 700 Landscape Canvas** with responsive scaling inside a warm oak-and-brass frame.
- **Tapestry Weaving Workshop**: Wooden walls, perspective oak floorboards, sunlit arched window, hanging tapestry banner, upright tapestry loom, flywheel & belt drive, meshed brass gears, background threads, copper pipes, and warm pendant lamps.

### Phase 3 — Main Menu
- Animated tapestry workshop background with **Play**, **Level Selection** (3 shifts), **How to Play**, **Settings**, and **Sound ON/OFF** toggle.

### Phase 4 — Game HUD
- Live **Level Number & Name**, **Score**, **Remaining Time** countdown, **Accuracy (%)**, **Parts Processed**, **Accepted / Rejected** totals, **Target Progress** bar, **Pause / Resume** (`P`), **Restart**, **Sound**, and **Menu** (`Escape`).

### Phase 5 — Shuttle-Weft Caliper Mechanics
- Horizontal two-jaw caliper (`N1` fixed, `N2` adjustable) calibrated across `10–80 mm` (`2 px = 1 mm`) with smooth `←` / `→`, drag, rail-click, and scroll controls plus live green tolerance indication.

### Phase 6 — Incoming Parts System
- Automatic generation of **Boat Shuttles**, **Weft Bobbins**, **Reed Combs**, **Brass Weights**, and **Jacquard Cards** (`16–72 mm`) entering from the left conveyor one at a time, halting the incoming conveyor at the caliper and resuming once processed.

### Phase 7 — Exact Measurement Detection
- Compares actual incoming part width vs caliper measurement against configurable millimeter tolerance limits (`Settings → Measurement Tolerance` or shift defaults), displaying live millimeter difference (`DIFF ±X.X mm`), **PASS / FAIL** feedback, accuracy %, and score updates.

### Phase 8 — Two Output Chutes
- **ACCEPTED Chute** (polished brass & mahogany guild chute + catch chest) receives all **PASS** parts via the Upper Output Conveyor.
- **REJECTED Chute** (stepped cast-iron & copper salvage chute + iron-strapped crate) receives all **FAIL** parts via the Lower Output Conveyor.
- Animates parts tilting and dropping into their respective chute mouths with arrival flash glow and live **Accepted** / **Rejected** counters on both the chutes and the HUD.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
