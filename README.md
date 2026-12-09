# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-jaw shuttle-weft caliper to measure incoming textile parts in millimeters and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Main Menu, HUD & Pause dialog
  style.css     # Responsive weaving-loft theme, menu modals & HUD styling
  game.js       # Modular Canvas renderer, caliper mechanics, audio synth & loop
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
- **Horizontal Two-Jaw Caliper**: Fixed left reference jaw (`N1`) and smooth sliding right jaw (`N2`) calibrated on a `10–80 mm` scale (`2 px = 1 mm`) with physical min/max limits.
- **Keyboard & Mouse Controls**: Hold or tap `←` / `→` (`A` / `D`), drag the adjustable jaw (`N2`), click along the caliper rail, or scroll the mouse wheel.
- **Live Readout & Tolerance Indicator**: Displays measured width in millimeters (`mm`) and lights up the measurement beam, jaw sensors, scale zone, and status lamp emerald green when within the required tolerance, synced directly to `state.gameplay`.

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
