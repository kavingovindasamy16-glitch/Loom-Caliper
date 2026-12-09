# Loom Caliper

**Loom Caliper** is a 2D resource management game set inside a traditional tapestry weaving workshop. Players will use an adjustable shuttle-weft caliper to measure incoming textile parts and sort them into two competing output chutes.

## Project Structure

```text
Loom Caliper/
  index.html    # Main HTML5 page containing the 1200x700 Canvas
  style.css     # Responsive layout and warm workshop styling
  game.js       # Modular Canvas 2D renderer and requestAnimationFrame game loop
  assets/       # Reserved for future Phase 2+ sprites, textures, or audio
  README.md     # Project overview and local run instructions
```

## Phase 1 Implemented Features

- **1200 × 700 HTML5 Canvas** inside a responsive, aspect-ratio-preserving container.
- **`requestAnimationFrame` Game Loop** with clamped delta-time updates.
- **Tapestry Weaving Workshop Scene**: timber architecture, upright tapestry loom with warp threads and woven cloth, yarn bobbin rack, and warm hanging brass pendant lighting with floating dust motes.
- **Two Animated Conveyor Belts**: upper and lower textile feed lines with rotating rollers and moving slats.
- **Two Output Chutes (Right Side)**: *Chute I — Fine Tapestry* and *Chute II — Coarse Weft* with flared hoppers and woven catch baskets.
- **Central Two-Node Caliper**: graduated brass scale, sliding carriages, curved steel measuring jaws, and two tactile brass nodes (`N1` / `N2`).
- **Title Display**: `LOOM CALIPER` header and engraved workshop plaque.

## How to Run Locally

Because Phase 1 uses standard HTML5, CSS3, and vanilla JavaScript with procedural Canvas graphics, you can run it in either of two ways:

1. **Direct Browser Open**:
   - Double-click `index.html` (or open it from your browser via **File → Open File**).

2. **Local Development Server (Recommended)**:
   - Using Python 3 from the project root:
     ```bash
     python -m http.server 8000
     ```
   - Then open `http://localhost:8000` in your browser.
