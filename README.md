# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-node shuttle-weft caliper to measure incoming textile parts and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page with 1200x700 Canvas, Main Menu, HUD & Pause dialog
  style.css     # Responsive weaving-loft theme, menu modals & HUD styling
  game.js       # Modular Canvas renderer, menu/HUD state controller, audio synth & loop
  assets/       # Reserved for future sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Implemented Phases

### Phase 1 & Phase 2 — Tapestry Workshop Environment
- **1200 × 700 Landscape Canvas** with responsive scaling inside a warm oak-and-brass frame.
- **Tapestry Weaving Workshop**: Wooden walls with oak wainscoting, perspective oak floorboards, sunlit arched window, hanging tapestry banner, upright tapestry loom with rocking shuttle, flywheel & belt drive, meshed brass gears, background threads, copper conduit pipes, and hanging brass pendant lamps with dust motes.
- **Interactive Caliper & Sorting Bench**: Left-side incoming entry gate and conveyor, central measurement stage with adjustable two-node shuttle-weft caliper (`N1` / `N2`) and graduated scale, and right-side sorting diverter feeding upper/lower output conveyors into Left (`COARSE WEFT`) and Right (`FINE WARP`) output chutes.

### Phase 3 — Main Menu
- **Animated Workshop Backdrop**: The live tapestry workshop animates continuously behind the menu.
- **Main Menu Navigation**: Prominent **LOOM CALIPER** title crest with **Play**, **Level Selection** (3 workshop shifts), **How to Play**, **Settings**, and **Sound ON/OFF** toggle.

### Phase 4 — Game HUD
- **Live Gameplay Readouts**: Displays current **Level Number & Name**, **Score**, live **Remaining Time** countdown, **Accuracy (%)**, **Parts Processed**, and **Target Progress** bar bound directly to `state.gameplay`.
- **Shift Controls**: **Pause / Resume** (`P` key or button, with Pause dialog), **Restart**, **Sound**, and **Menu** (`Escape`).

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
