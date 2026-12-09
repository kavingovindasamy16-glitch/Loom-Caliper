/**
 * ============================================================================
 * Loom Caliper - Phase 1: Workshop Scene & Core Loop
 * ============================================================================
 * A 2D resource management game set inside a traditional tapestry weaving
 * workshop. Phase 1 establishes the 1200x700 Canvas, requestAnimationFrame
 * game loop, workshop backdrop, two conveyor belts, two right-side output
 * chutes, and the central two-node caliper.
 */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // Constants & Configuration
  // --------------------------------------------------------------------------
  const CANVAS_WIDTH = 1200;
  const CANVAS_HEIGHT = 700;

  const BELT_SPEED = 48; // Pixels per second for conveyor tread animation
  const DUST_MOTE_COUNT = 34;

  // Color palette tuned for warm oak, aged brass, wrought iron, and textiles
  const PALETTE = {
    wallTop: "#241811",
    wallBottom: "#17100b",
    beamDark: "#2d1b10",
    beamMid: "#4a2e1b",
    beamLight: "#694329",
    ironDark: "#222428",
    ironMid: "#393e46",
    ironLight: "#5a626e",
    brassDark: "#8f6520",
    brassMid: "#c99435",
    brassBright: "#f1ce74",
    copperMid: "#b5653b",
    copperBright: "#df8b5c",
    parchment: "#f3e3c3",
    crimson: "#9e312e",
    indigo: "#2f4b6e",
    sage: "#56704b",
    ochre: "#c98b2c",
  };

  // --------------------------------------------------------------------------
  // Game State (Phase 1 Visual Scene State)
  // --------------------------------------------------------------------------
  const state = {
    canvas: null,
    ctx: null,
    lastTimestamp: 0,
    elapsedTime: 0,
    beltOffset: 0,
    dustMotes: [],
    caliper: {
      x: 600,
      y: 392,
      baseGap: 78, // Distance between the two measurement nodes
      currentGap: 78,
    },
  };

  // --------------------------------------------------------------------------
  // Initialization & Game Loop
  // --------------------------------------------------------------------------

  /**
   * Initializes canvas context, procedural ambient particles, and starts loop.
   */
  function init() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      throw new Error("Could not find #gameCanvas element.");
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D rendering context is unavailable.");
    }

    // Enforce exact internal game resolution of 1200 x 700
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    state.canvas = canvas;
    state.ctx = ctx;
    state.dustMotes = createDustMotes(DUST_MOTE_COUNT);

    window.requestAnimationFrame(gameLoop);
  }

  /**
   * Creates ambient floating lint/dust particles illuminated by workshop lamps.
   * @param {number} count
   * @returns {Array<Object>}
   */
  function createDustMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * CANVAS_WIDTH,
        y: 65 + Math.random() * (CANVAS_HEIGHT - 160),
        radius: 1 + Math.random() * 2,
        speedX: 4 + Math.random() * 10,
        speedY: -3 + Math.random() * 6,
        alpha: 0.14 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return motes;
  }

  /**
   * Main requestAnimationFrame loop with clamped delta time.
   * @param {number} timestamp
   */
  function gameLoop(timestamp) {
    if (state.lastTimestamp === 0) {
      state.lastTimestamp = timestamp;
    }

    // Clamp dt to avoid large jumps when switching browser tabs
    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.05);
    state.lastTimestamp = timestamp;

    update(dt);
    render(state.ctx);

    window.requestAnimationFrame(gameLoop);
  }

  /**
   * Updates animated visual elements (belts, caliper idle pulse, dust motes).
   * @param {number} dt - Delta time in seconds
   */
  function update(dt) {
    state.elapsedTime += dt;

    // Advance conveyor belt tread offset
    state.beltOffset = (state.beltOffset + BELT_SPEED * dt) % 36;

    // Gentle mechanical breathing on the two-node caliper (preview of motion)
    state.caliper.currentGap =
      state.caliper.baseGap + Math.sin(state.elapsedTime * 1.4) * 5;

    // Drift dust motes gently through the warm lamp beams
    for (const mote of state.dustMotes) {
      mote.x += mote.speedX * dt;
      mote.y += (mote.speedY + Math.sin(state.elapsedTime + mote.phase) * 3) * dt;

      if (mote.x > CANVAS_WIDTH + 10) {
        mote.x = -10;
      }
      if (mote.y < 60) {
        mote.y = CANVAS_HEIGHT - 110;
      } else if (mote.y > CANVAS_HEIGHT - 105) {
        mote.y = 65;
      }
    }
  }

  // --------------------------------------------------------------------------
  // Scene Rendering Pipeline
  // --------------------------------------------------------------------------

  /**
   * Master render function drawing all workshop layers from back to front.
   * @param {CanvasRenderingContext2D} ctx
   */
  function render(ctx) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    drawWorkshopBackground(ctx);
    drawTapestryLoom(ctx);
    drawYarnRack(ctx);
    drawWorkshopBench(ctx);
    drawConveyorBelts(ctx);
    drawOutputChutes(ctx);
    drawCaliper(ctx);
    drawHangingLampsAndLighting(ctx);
    drawDustMotes(ctx);
    drawTitlePlaque(ctx);
  }

  // --------------------------------------------------------------------------
  // 1. Workshop Background & Timber Architecture
  // --------------------------------------------------------------------------

  /**
   * Draws plaster/stone workshop walls, timber framing, and wood floor planking.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawWorkshopBackground(ctx) {
    // Warm plaster wall gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    wallGrad.addColorStop(0, PALETTE.wallTop);
    wallGrad.addColorStop(0.75, "#1e140e");
    wallGrad.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle stone/brick masonry texture along the back wall
    ctx.save();
    ctx.strokeStyle = "rgba(255, 220, 175, 0.035)";
    ctx.lineWidth = 1;
    const rowH = 38;
    const colW = 84;
    for (let row = 1; row < 15; row++) {
      const y = row * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();

      const stagger = row % 2 === 0 ? 0 : colW / 2;
      for (let x = stagger; x < CANVAS_WIDTH; x += colW) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Tall vertical oak timber posts on far left, mid-left, and right
    drawWoodBeam(ctx, 0, 0, 34, CANVAS_HEIGHT, true);
    drawWoodBeam(ctx, 1166, 0, 34, CANVAS_HEIGHT, true);
    drawWoodBeam(ctx, 210, 44, 24, 540, true);
    drawWoodBeam(ctx, 845, 44, 24, 540, true);

    // Top ceiling timber header
    drawWoodBeam(ctx, 0, 0, CANVAS_WIDTH, 46, false);

    // Diagonal timber braces under the ceiling beam
    drawTimberBrace(ctx, 34, 120, 110, 46);
    drawTimberBrace(ctx, 1166, 120, 1090, 46);
    drawTimberBrace(ctx, 234, 115, 295, 46);
    drawTimberBrace(ctx, 845, 115, 785, 46);
  }

  /**
   * Draws a wooden beam with directional grain lines and subtle edge highlights.
   */
  function drawWoodBeam(ctx, x, y, w, h, vertical) {
    const grad = vertical
      ? ctx.createLinearGradient(x, y, x + w, y)
      : ctx.createLinearGradient(x, y, x, y + h);

    grad.addColorStop(0, PALETTE.beamDark);
    grad.addColorStop(0.35, PALETTE.beamMid);
    grad.addColorStop(0.65, PALETTE.beamLight);
    grad.addColorStop(1, PALETTE.beamDark);

    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    // Subtle wood grain streaks
    ctx.strokeStyle = "rgba(24, 12, 5, 0.25)";
    ctx.lineWidth = 1;
    if (vertical) {
      for (let gx = x + 6; gx < x + w - 4; gx += 7) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 4);
        ctx.lineTo(gx, y + h - 4);
        ctx.stroke();
      }
    } else {
      for (let gy = y + 8; gy < y + h - 6; gy += 9) {
        ctx.beginPath();
        ctx.moveTo(x + 4, gy);
        ctx.lineTo(x + w - 4, gy);
        ctx.stroke();
      }
    }
  }

  /**
   * Draws an angled timber knee-brace with iron corner bolts.
   */
  function drawTimberBrace(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = PALETTE.beamMid;
    ctx.lineWidth = 18;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRivet(ctx, (x1 + x2) / 2, (y1 + y2) / 2, 3.5);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 2. Traditional Tapestry Loom & Yarn Spool Rack
  // --------------------------------------------------------------------------

  /**
   * Draws a large wooden upright tapestry loom with warp threads and woven cloth.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawTapestryLoom(ctx) {
    const loomX = 335;
    const loomY = 62;
    const loomW = 365;
    const loomH = 166;

    ctx.save();

    // Back shadow behind loom frame
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(loomX + 8, loomY + 8, loomW, loomH);

    // Upright loom posts and top/bottom warp beams
    drawWoodBeam(ctx, loomX, loomY, 20, loomH, true);
    drawWoodBeam(ctx, loomX + loomW - 20, loomY, 20, loomH, true);
    drawWoodBeam(ctx, loomX - 10, loomY + 10, loomW + 20, 18, false);
    drawWoodBeam(ctx, loomX - 10, loomY + loomH - 28, loomW + 20, 18, false);

    // Brass tension gears on both loom ends
    drawBrassGear(ctx, loomX + loomW + 10, loomY + 19, 14, 8);
    drawBrassGear(ctx, loomX - 10, loomY + loomH - 19, 14, 8);

    // Tightly stretched vertical warp threads
    const innerX = loomX + 30;
    const innerW = loomW - 60;
    const topThreadY = loomY + 28;
    const botThreadY = loomY + loomH - 28;

    ctx.strokeStyle = "rgba(240, 223, 190, 0.35)";
    ctx.lineWidth = 1;
    for (let tx = innerX; tx <= innerX + innerW; tx += 7) {
      ctx.beginPath();
      ctx.moveTo(tx, topThreadY);
      ctx.lineTo(tx, botThreadY);
      ctx.stroke();
    }

    // Half-woven tapestry panel in traditional rich dye bands
    const tapX = innerX + 8;
    const tapW = innerW - 16;
    const tapY = topThreadY + 40;
    const tapH = botThreadY - tapY - 4;

    ctx.fillStyle = PALETTE.indigo;
    ctx.fillRect(tapX, tapY, tapW, tapH);

    // Horizontal decorative tapestry bands
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(tapX, tapY + 8, tapW, 22);

    ctx.fillStyle = PALETTE.ochre;
    ctx.fillRect(tapX, tapY + 34, tapW, 10);

    ctx.fillStyle = PALETTE.sage;
    ctx.fillRect(tapX, tapY + 48, tapW, 14);

    // Woven diamond motifs across the crimson band
    ctx.fillStyle = PALETTE.parchment;
    for (let dx = tapX + 20; dx < tapX + tapW - 16; dx += 32) {
      ctx.beginPath();
      ctx.moveTo(dx, tapY + 11);
      ctx.lineTo(dx + 8, tapY + 19);
      ctx.lineTo(dx, tapY + 27);
      ctx.lineTo(dx - 8, tapY + 19);
      ctx.closePath();
      ctx.fill();
    }

    // Heddle bar with wooden boat shuttle resting on top
    drawWoodBeam(ctx, loomX + 18, topThreadY + 28, loomW - 36, 10, false);

    // Boat shuttle (gently rocks in idle motion)
    const shuttleOffset = Math.sin(state.elapsedTime * 0.9) * 18;
    const shX = loomX + loomW / 2 + shuttleOffset;
    const shY = topThreadY + 26;
    ctx.fillStyle = "#8a5329";
    ctx.beginPath();
    ctx.moveTo(shX - 28, shY);
    ctx.quadraticCurveTo(shX, shY - 10, shX + 28, shY);
    ctx.quadraticCurveTo(shX, shY + 10, shX - 28, shY);
    ctx.fill();
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(shX - 9, shY - 3, 18, 6);

    ctx.restore();
  }

  /**
   * Draws a wooden peg rack on the left wall holding colorful yarn bobbins.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawYarnRack(ctx) {
    const rackX = 58;
    const rackY = 92;
    drawWoodBeam(ctx, rackX, rackY, 132, 16, false);
    drawWoodBeam(ctx, rackX, rackY + 64, 132, 16, false);

    const spoolColors = [
      PALETTE.crimson,
      PALETTE.ochre,
      PALETTE.indigo,
      PALETTE.sage,
      PALETTE.parchment,
      PALETTE.copperBright,
    ];

    for (let i = 0; i < 3; i++) {
      drawYarnSpool(ctx, rackX + 24 + i * 40, rackY - 26, spoolColors[i]);
      drawYarnSpool(ctx, rackX + 24 + i * 40, rackY + 38, spoolColors[i + 3]);
    }
  }

  /**
   * Draws a single vertical yarn bobbin spool.
   */
  function drawYarnSpool(ctx, x, y, threadColor) {
    // Wooden spool flanges
    ctx.fillStyle = PALETTE.beamLight;
    ctx.fillRect(x - 11, y, 22, 4);
    ctx.fillRect(x - 11, y + 22, 22, 4);

    // Wound yarn body
    ctx.fillStyle = threadColor;
    ctx.fillRect(x - 9, y + 4, 18, 18);

    // Highlight thread wrap
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.fillRect(x - 6, y + 4, 4, 18);
  }

  /**
   * Draws the lower heavy workbench floor apron beneath the machinery.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawWorkshopBench(ctx) {
    const benchY = 584;
    const benchH = CANVAS_HEIGHT - benchY;

    const benchGrad = ctx.createLinearGradient(0, benchY, 0, CANVAS_HEIGHT);
    benchGrad.addColorStop(0, "#3b2415");
    benchGrad.addColorStop(0.12, "#2b1a0f");
    benchGrad.addColorStop(1, "#140c07");
    ctx.fillStyle = benchGrad;
    ctx.fillRect(0, benchY, CANVAS_WIDTH, benchH);

    // Brass trim edge along workbench top
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(0, benchY, CANVAS_WIDTH, 5);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(0, benchY, CANVAS_WIDTH, 2);

    // Plank dividers
    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = 2;
    for (let px = 120; px < CANVAS_WIDTH; px += 150) {
      ctx.beginPath();
      ctx.moveTo(px, benchY + 5);
      ctx.lineTo(px, CANVAS_HEIGHT);
      ctx.stroke();
    }
  }

  // --------------------------------------------------------------------------
  // 3. Two Conveyor Belts
  // --------------------------------------------------------------------------

  /**
   * Draws both upper and lower industrial textile conveyor belts.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawConveyorBelts(ctx) {
    // Upper conveyor belt feeding upper output chute
    drawSingleConveyorBelt(ctx, {
      x: 58,
      y: 248,
      width: 816,
      height: 44,
      label: "FEED A — WARP LINE",
    });

    // Lower conveyor belt feeding lower output chute
    drawSingleConveyorBelt(ctx, {
      x: 58,
      y: 492,
      width: 816,
      height: 44,
      label: "FEED B — WEFT LINE",
    });
  }

  /**
   * Renders a single animated conveyor belt with wooden legs, iron rail,
   * rotating drive rollers, and moving woven-canvas slats.
   */
  function drawSingleConveyorBelt(ctx, cfg) {
    const { x, y, width, height, label } = cfg;

    ctx.save();

    // Support legs descending to the workbench
    drawWoodBeam(ctx, x + 46, y + height - 4, 18, 584 - (y + height - 4), true);
    drawWoodBeam(ctx, x + width - 64, y + height - 4, 18, 584 - (y + height - 4), true);

    // Outer wrought-iron conveyor housing
    const housingGrad = ctx.createLinearGradient(x, y, x, y + height);
    housingGrad.addColorStop(0, PALETTE.ironLight);
    housingGrad.addColorStop(0.5, PALETTE.ironMid);
    housingGrad.addColorStop(1, PALETTE.ironDark);

    drawRoundedRect(ctx, x, y, width, height, 23);
    ctx.fillStyle = housingGrad;
    ctx.fill();
    ctx.strokeStyle = "#111316";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Moving belt track surface (woven dark canvas strip)
    const trackX = x + 22;
    const trackW = width - 44;
    const trackY = y + 6;
    const trackH = height - 12;

    ctx.fillStyle = "#1e1a17";
    ctx.fillRect(trackX, trackY, trackW, trackH);

    // Clipped animated belt slats / ribs moving left-to-right
    ctx.save();
    ctx.beginPath();
    ctx.rect(trackX, trackY, trackW, trackH);
    ctx.clip();

    const spacing = 36;
    for (let sx = trackX - spacing + state.beltOffset; sx < trackX + trackW + spacing; sx += spacing) {
      // Slat rib
      ctx.fillStyle = "#3c3228";
      ctx.fillRect(sx, trackY + 2, 8, trackH - 4);
      ctx.fillStyle = "rgba(241, 206, 116, 0.16)";
      ctx.fillRect(sx, trackY + 2, 2, trackH - 4);

      // Small directional chevron indicating flow toward the right-side chutes
      ctx.strokeStyle = "rgba(201, 148, 53, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx + 16, trackY + 9);
      ctx.lineTo(sx + 22, trackY + trackH / 2);
      ctx.lineTo(sx + 16, trackY + trackH - 9);
      ctx.stroke();
    }
    ctx.restore();

    // Top and bottom brass guide rails along the belt
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(trackX, y + 2, trackW, 4);
    ctx.fillRect(trackX, y + height - 6, trackW, 4);

    // End rollers (left & right pulleys) + intermediate tension rollers
    const rollerCount = 7;
    for (let i = 0; i < rollerCount; i++) {
      const rx = x + 23 + ((width - 46) * i) / (rollerCount - 1);
      const ry = y + height / 2;
      const radius = i === 0 || i === rollerCount - 1 ? 15 : 8;
      drawRoller(ctx, rx, ry, radius, state.beltOffset * 0.12);
    }

    // Brass nameplate tag on left side of belt frame
    ctx.fillStyle = "rgba(24, 15, 10, 0.85)";
    drawRoundedRect(ctx, x + 28, y - 20, 144, 18, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = "bold 10px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + 100, y - 11);

    ctx.restore();
  }

  /**
   * Draws a rotating brass & steel conveyor roller wheel.
   */
  function drawRoller(ctx, cx, cy, r, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner spoke cross to make rotation clearly readable
    ctx.strokeStyle = "#4d3510";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-r + 3, 0);
    ctx.lineTo(r - 3, 0);
    ctx.moveTo(0, -r + 3);
    ctx.lineTo(0, r - 3);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.5, r * 0.28), 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fill();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. Two Output Chutes (Right Side)
  // --------------------------------------------------------------------------

  /**
   * Draws the two competing textile output chutes on the right side of the bench.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawOutputChutes(ctx) {
    // Upper Chute: Fine Tapestry Grade
    drawSingleOutputChute(ctx, {
      x: 874,
      y: 212,
      width: 268,
      height: 114,
      accentColor: PALETTE.brassBright,
      badgeColor: PALETTE.crimson,
      title: "CHUTE I",
      subtitle: "FINE TAPESTRY",
    });

    // Lower Chute: Coarse Weft / Salvage Grade
    drawSingleOutputChute(ctx, {
      x: 874,
      y: 456,
      width: 268,
      height: 114,
      accentColor: PALETTE.copperBright,
      badgeColor: PALETTE.indigo,
      title: "CHUTE II",
      subtitle: "COARSE WEFT",
    });
  }

  /**
   * Renders a flared brass-and-oak industrial output chute with catch bin.
   */
  function drawSingleOutputChute(ctx, cfg) {
    const { x, y, width, height, accentColor, badgeColor, title, subtitle } = cfg;

    ctx.save();

    // Flared intake hopper mouth connecting to the right end of the conveyor
    ctx.beginPath();
    ctx.moveTo(x, y + 20);
    ctx.lineTo(x + 68, y + 6);
    ctx.lineTo(x + 68, y + height - 6);
    ctx.lineTo(x, y + height - 20);
    ctx.closePath();

    const mouthGrad = ctx.createLinearGradient(x, y, x + 68, y);
    mouthGrad.addColorStop(0, "#120d09");
    mouthGrad.addColorStop(1, "#35261a");
    ctx.fillStyle = mouthGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Main angled chute body
    const bodyX = x + 66;
    const bodyW = width - 66;
    const bodyGrad = ctx.createLinearGradient(bodyX, y, bodyX, y + height);
    bodyGrad.addColorStop(0, PALETTE.beamLight);
    bodyGrad.addColorStop(0.5, PALETTE.beamMid);
    bodyGrad.addColorStop(1, PALETTE.beamDark);

    drawRoundedRect(ctx, bodyX, y + 6, bodyW - 46, height - 12, 6);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Woven wicker/iron catch basket at the far right end of the chute
    const binX = x + width - 50;
    const binY = y + 14;
    const binW = 48;
    const binH = height - 28;
    ctx.fillStyle = "#5c3d22";
    drawRoundedRect(ctx, binX, binY, binW, binH, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Basket weave crosshatch lines
    ctx.strokeStyle = "rgba(25, 14, 7, 0.5)";
    ctx.lineWidth = 1.5;
    for (let wy = binY + 12; wy < binY + binH - 6; wy += 12) {
      ctx.beginPath();
      ctx.moveTo(binX + 4, wy);
      ctx.lineTo(binX + binW - 4, wy);
      ctx.stroke();
    }

    // Colored guild banner stripe & engraved plaque on the chute body
    ctx.fillStyle = badgeColor;
    ctx.fillRect(bodyX + 16, y + 20, 128, 10);

    ctx.fillStyle = "rgba(20, 13, 8, 0.85)";
    drawRoundedRect(ctx, bodyX + 16, y + 36, 128, 48, 5);
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, bodyX + 80, y + 52);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = "11px Georgia, serif";
    ctx.fillText(subtitle, bodyX + 80, y + 70);

    // Corner brass rivets on the chute housing
    drawRivet(ctx, bodyX + 8, y + 14, 3);
    drawRivet(ctx, bodyX + 8, y + height - 14, 3);
    drawRivet(ctx, bodyX + bodyW - 54, y + 14, 3);
    drawRivet(ctx, bodyX + bodyW - 54, y + height - 14, 3);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. Central Two-Node Caliper
  // --------------------------------------------------------------------------

  /**
   * Draws the precision two-node shuttle-weft caliper mounted in the center
   * between the two conveyor lines.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawCaliper(ctx) {
    const { x, y, currentGap } = state.caliper;
    const halfGap = currentGap / 2;

    const topNodeY = y - halfGap;
    const botNodeY = y + halfGap;

    ctx.save();

    // Central iron mounting gantry spanning behind the caliper
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fillRect(x - 16, 248, 32, 288);
    ctx.strokeStyle = PALETTE.ironLight;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 16, 248, 32, 288);

    // Backplate housing framing the caliper inspection zone
    ctx.fillStyle = "rgba(22, 15, 10, 0.88)";
    drawRoundedRect(ctx, x - 92, y - 86, 184, 172, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Corner rivets on the inspection housing
    drawRivet(ctx, x - 80, y - 74, 3.5);
    drawRivet(ctx, x + 80, y - 74, 3.5);
    drawRivet(ctx, x - 80, y + 74, 3.5);
    drawRivet(ctx, x + 80, y + 74, 3.5);

    // Vertical graduated brass vernier scale bar
    const scaleGrad = ctx.createLinearGradient(x - 8, y, x + 8, y);
    scaleGrad.addColorStop(0, PALETTE.brassDark);
    scaleGrad.addColorStop(0.5, PALETTE.brassBright);
    scaleGrad.addColorStop(1, PALETTE.brassDark);
    ctx.fillStyle = scaleGrad;
    ctx.fillRect(x - 7, y - 68, 14, 136);

    // Precision scale tick marks along the brass beam
    ctx.strokeStyle = "#2d1d06";
    ctx.lineWidth = 1;
    for (let ty = y - 60; ty <= y + 60; ty += 8) {
      const tickLen = (ty - y) % 16 === 0 ? 11 : 6;
      ctx.beginPath();
      ctx.moveTo(x - 7, ty);
      ctx.lineTo(x - 7 + tickLen, ty);
      ctx.stroke();
    }

    // Illuminated measurement span indicator between the two caliper nodes
    ctx.strokeStyle = "rgba(241, 206, 116, 0.45)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 42, topNodeY);
    ctx.lineTo(x - 42, botNodeY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Upper Caliper Jaw + Node 1
    drawCaliperJawAndNode(ctx, x, topNodeY, -1, "N1");

    // Draw Lower Caliper Jaw + Node 2
    drawCaliperJawAndNode(ctx, x, botNodeY, 1, "N2");

    // Small engraved label at bottom of the caliper housing
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = "bold 10px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TWO-NODE CALIPER", x, y + 74);

    ctx.restore();
  }

  /**
   * Renders one sliding brass carriage, curved steel measuring jaw, and tactile node.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx - Center X of caliper beam
   * @param {number} ny - Current Y coordinate of this node
   * @param {number} dir - -1 for upper jaw, +1 for lower jaw
   * @param {string} tag - Node identifier label
   */
  function drawCaliperJawAndNode(ctx, cx, ny, dir, tag) {
    ctx.save();

    // Curved steel measuring jaw extending left from the carriage
    ctx.beginPath();
    ctx.moveTo(cx - 10, ny - 6 * dir);
    ctx.lineTo(cx - 58, ny - 6 * dir);
    ctx.quadraticCurveTo(cx - 70, ny - 6 * dir, cx - 64, ny + 8 * dir);
    ctx.lineTo(cx - 48, ny + 4 * dir);
    ctx.lineTo(cx - 10, ny + 6 * dir);
    ctx.closePath();

    const steelGrad = ctx.createLinearGradient(cx - 66, ny - 8, cx - 10, ny + 8);
    steelGrad.addColorStop(0, "#adb6c2");
    steelGrad.addColorStop(0.5, "#747d8a");
    steelGrad.addColorStop(1, "#414750");
    ctx.fillStyle = steelGrad;
    ctx.fill();
    ctx.strokeStyle = "#191c20";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Sliding brass collar clamped around the vertical scale
    ctx.fillStyle = PALETTE.brassMid;
    drawRoundedRect(ctx, cx - 16, ny - 10, 32, 20, 4);
    ctx.fill();
    ctx.strokeStyle = "#3a2709";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Extending brass arm to the right-side control node
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx + 16, ny - 4, 24, 8);

    // Primary circular Node knob (with warm amber glow halo)
    const nodeX = cx + 44;
    const glow = ctx.createRadialGradient(nodeX, ny, 2, nodeX, ny, 24);
    glow.addColorStop(0, "rgba(243, 210, 122, 0.48)");
    glow.addColorStop(1, "rgba(243, 210, 122, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(nodeX, ny, 24, 0, Math.PI * 2);
    ctx.fill();

    // Knurled brass node disc
    const knobGrad = ctx.createRadialGradient(nodeX - 4, ny - 4, 2, nodeX, ny, 15);
    knobGrad.addColorStop(0, PALETTE.brassBright);
    knobGrad.addColorStop(0.65, PALETTE.brassMid);
    knobGrad.addColorStop(1, PALETTE.brassDark);

    ctx.beginPath();
    ctx.arc(nodeX, ny, 14, 0, Math.PI * 2);
    ctx.fillStyle = knobGrad;
    ctx.fill();
    ctx.strokeStyle = "#2f1e06";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Node tag text
    ctx.fillStyle = "#241605";
    ctx.font = "bold 9px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tag, nodeX, ny + 0.5);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 6. Warm Workshop Lighting, Dust Motes & Title Plaque
  // --------------------------------------------------------------------------

  /**
   * Draws two hanging brass pendant lamps and soft warm overhead light cones.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawHangingLampsAndLighting(ctx) {
    const lampPositions = [295, 905];
    const flicker = 0.94 + Math.sin(state.elapsedTime * 3.1) * 0.04;

    ctx.save();

    for (const lx of lampPositions) {
      // Soft radial ambient glow illuminating the workshop below
      const coneGrad = ctx.createRadialGradient(lx, 96, 12, lx, 330, 390);
      coneGrad.addColorStop(0, `rgba(255, 206, 118, ${0.26 * flicker})`);
      coneGrad.addColorStop(0.45, `rgba(235, 160, 72, ${0.1 * flicker})`);
      coneGrad.addColorStop(1, "rgba(235, 160, 72, 0)");

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(lx - 28, 86);
      ctx.lineTo(lx + 28, 86);
      ctx.lineTo(lx + 290, 590);
      ctx.lineTo(lx - 290, 590);
      ctx.closePath();
      ctx.fill();

      // Iron suspension chain from ceiling beam
      ctx.strokeStyle = PALETTE.ironLight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 44);
      ctx.lineTo(lx, 74);
      ctx.stroke();

      // Glowing lantern bulb
      ctx.beginPath();
      ctx.arc(lx, 90, 10, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 168, ${0.95 * flicker})`;
      ctx.fill();

      // Brass/copper conical lamp shade
      ctx.beginPath();
      ctx.moveTo(lx - 30, 88);
      ctx.lineTo(lx - 10, 72);
      ctx.lineTo(lx + 10, 72);
      ctx.lineTo(lx + 30, 88);
      ctx.closePath();
      ctx.fillStyle = PALETTE.copperMid;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Subtle warm edge vignette to focus attention on the sorting bench
    const vignette = ctx.createRadialGradient(
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      260,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      740
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(10, 6, 3, 0.42)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.restore();
  }

  /**
   * Renders warm floating workshop dust and textile fibers.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawDustMotes(ctx) {
    ctx.save();
    for (const mote of state.dustMotes) {
      ctx.fillStyle = `rgba(255, 224, 165, ${mote.alpha})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draws an engraved oak-and-brass "LOOM CALIPER" plaque on the top beam.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawTitlePlaque(ctx) {
    const plaqueW = 284;
    const plaqueH = 38;
    const plaqueX = (CANVAS_WIDTH - plaqueW) / 2;
    const plaqueY = 12;

    ctx.save();

    drawRoundedRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 6);
    ctx.fillStyle = "#21140b";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRivet(ctx, plaqueX + 12, plaqueY + plaqueH / 2, 2.5);
    drawRivet(ctx, plaqueX + plaqueW - 12, plaqueY + plaqueH / 2, 2.5);

    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LOOM CALIPER", CANVAS_WIDTH / 2, plaqueY + plaqueH / 2 + 1);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Shared Canvas Drawing Helpers
  // --------------------------------------------------------------------------

  /**
   * Traces a rounded rectangle path without filling or stroking.
   */
  function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /**
   * Draws a metallic brass rivet or bolt head.
   */
  function drawRivet(ctx, cx, cy, radius) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /**
   * Draws a simple toothed brass gear for the loom tension mechanism.
   */
  function drawBrassGear(ctx, cx, cy, radius, teeth) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.strokeStyle = "#3a2608";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const r = i % 2 === 0 ? radius + 3 : radius - 2;
      const angle = (i * Math.PI) / teeth;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fill();
    ctx.restore();
  }

  // Boot the application once the DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
