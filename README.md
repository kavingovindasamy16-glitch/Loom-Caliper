# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players use an adjustable two-node shuttle-weft caliper to measure incoming textile parts and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page containing the 1200x700 Canvas
  style.css     # Responsive layout, dark walnut frame, and control hint styling
  game.js       # Modular Canvas 2D workshop renderer, interactive caliper/diverter, and loop
  assets/       # Reserved for future Phase 3+ sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Phase 2 Implemented Features

- **Complete 1200 × 700 Landscape Workshop Environment** with responsive aspect-ratio scaling.
- **Traditional Tapestry Weaving Workshop**: planked wooden walls with oak wainscoting, perspective oak floorboards, arched sunlit window with dye bottles, hanging geometric tapestry banner, upright tapestry loom with rocking shuttle, spinning iron flywheel & leather belt drive, meshed brass gears, yarn spool creel, background threads, copper pipes, and warm hanging brass pendant lamps with floating dust motes.
- **Left Side**: Riveted cast-iron & copper **Incoming Entry Gate**, **Incoming Conveyor Belt**, and animated brass/iron rollers.
- **Center**: Cast-iron pedestal, illuminated **Measurement Zone**, **Large Adjustable Two-Node Shuttle-Weft Caliper**, machined steel **Metal Measuring Jaws**, and graduated **Brass & Ivory Measurement Scale**.
- **Right Side**: Interactive Y-junction **Sorting Diverter**, **Upper Output Conveyor**, **Lower Output Conveyor**, **Left Output Chute (Coarse Weft)**, and **Right Output Chute (Fine Warp)** with woven catch baskets.

## Interactive Controls (Phase 2)

- **Drag Nodes `N1` / `N2`**, **Scroll Mouse Wheel**, or press **`↑` / `↓`** (`W` / `S`) to adjust the caliper aperture.
- **Click the Sorting Diverter** or press **`Space` / `←` / `→`** to toggle between the Upper Output Conveyor (`RIGHT CHUTE`) and Lower Output Conveyor (`LEFT CHUTE`).

## How to Run Locally

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it via **File → Open File** in Chrome, Edge, or Firefox).
2. **Local Development Server (Recommended)**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
