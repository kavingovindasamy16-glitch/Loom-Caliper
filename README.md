# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Main Menu, HUD & Pause dialog
  style.css     # Responsive weaving-loft theme, menu modals & HUD styling
  game.js       # Modular Canvas renderer, caliper mechanics, incoming parts & loop
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases

### Phase 1 & Phase 2 — Tapestry Workshop Environment
- **1200 × 700 Landscape Canvas** with responsive scaling inside a warm oak-and-brass frame.
- **Tapestry Weaving Workshop**: Wooden walls, perspective oak floorboards, arched sunlit window, hanging tapestry banner, upright tapestry loom, flywheel & belt drive, meshed brass gears, background threads, copper pipes, and warm pendant lamps.
- **Sorting Bench Layout**: Left-side incoming entry gate and conveyor, central measurement stage, and right-side sorting diverter feeding upper/lower output conveyors into Left (`COARSE WEFT`) and Right (`FINE WARP`) output chutes.

### Phase 3 — Main Menu
- Animated tapestry workshop background with **Play**, **Level Selection** (3 shifts), **How to Play**, **Settings**, and **Sound ON/OFF** toggle.

### Phase 4 — Game HUD
- Live **Level Number & Name**, **Score**, **Remaining Time** countdown, **Accuracy (%)**, **Parts Processed**, **Target Progress** bar, **Pause / Resume** (`P`), **Restart**, **Sound**, and **Menu** (`Escape`).

### Phase 5 — Shuttle-Weft Caliper Mechanics
- Horizontal two-jaw caliper (`N1` fixed, `N2` adjustable) calibrated across `10–80 mm` (`2 px = 1 mm`) with smooth `←` / `→`, drag, rail-click, and scroll controls plus live green tolerance indication.

### Phase 6 — Incoming Parts System
- **Automatic Part Generation & Distinct Shapes**: Spawns **Boat Shuttles**, **Weft Bobbins**, **Reed Combs**, **Brass Weights**, and **Jacquard Cards** with varied widths (`16–72 mm`) matching their exact rendered width (`widthMm * 2 px`) and stamped width tags.
- **One-at-a-Time Measurement & Conveyor Control**: Parts enter from the left entry gate, move smoothly toward the caliper, allow only one part into the measurement area at a time, **halt the incoming conveyor** (`BELT HALTED`) when seated at the caliper, and **resume the conveyor** once processed (by holding in tolerance or pressing `Enter`), updating HUD score, accuracy, processed count, and target progress.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
