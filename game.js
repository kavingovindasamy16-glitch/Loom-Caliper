// Loom Caliper — Phase 1: 2D Tapestry Weaving Loft
(() => {
  const canvas = document.getElementById('loft-canvas');
  const ctx = canvas.getContext('2d');

  // --- Audio (subtle procedural Web Audio) ---
  let audioCtx = null;
  let muted = false;

  function playTone(freq, duration = 0.08, type = 'triangle', gainVal = 0.06) {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  // --- Tapestry Patterns ---
  const PATTERNS = [
    {
      id: 'sunburst',
      name: 'Sunburst Kilim',
      wool: 4,
      silk: 0,
      dye: 2,
      duration: 8,
      gold: 38,
      rep: 2,
      colors: ['#d94e34', '#e8a838', '#f5e1a4', '#8f2d22'],
    },
    {
      id: 'indigo',
      name: 'Indigo Botanica',
      wool: 3,
      silk: 2,
      dye: 3,
      duration: 11,
      gold: 62,
      rep: 4,
      colors: ['#2c4a7a', '#4a7bb0', '#8ab8d0', '#e8dfc5'],
    },
    {
      id: 'emerald',
      name: 'Emerald Meadow',
      wool: 5,
      silk: 1,
      dye: 3,
      duration: 10,
      gold: 54,
      rep: 3,
      colors: ['#256b4d', '#49a078', '#c4d685', '#f2e8cf'],
    },
    {
      id: 'royal',
      name: 'Royal Griffin',
      wool: 2,
      silk: 4,
      dye: 4,
      duration: 14,
      gold: 105,
      rep: 7,
      colors: ['#7a1f3d', '#d4a345', '#f2c96b', '#2b1d3d'],
    },
  ];

  // --- Persistence ---
  const STORAGE_KEY = 'loomCaliper_unlockedLevel';
  function loadUnlockedLevel() {
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_KEY), 10);
      return saved >= 1 && saved <= 5 ? saved : 1;
    } catch (_) {
      return 1;
    }
  }
  function saveUnlockedLevel(lvl) {
    try {
      localStorage.setItem(STORAGE_KEY, String(Math.max(1, Math.min(5, lvl))));
    } catch (_) {}
  }

  const startLevel = loadUnlockedLevel();
  const startNarrow = startLevel === 1 ? 3 : 3 + startLevel;
  const startWide = startLevel === 1 ? 2 : 2 + startLevel;

  // --- Game State ---
  const state = {
    gold: 120,
    wool: 18,
    silk: 6,
    dye: 12,
    rep: 0,
    day: 1,
    dayTimer: 0,
    paused: false,
    speedMult: 1,
    dyeYieldBonus: 0,
    brewCooldown: 0,
    autoWeaver: false,
    looms: [
      { id: 1, unlocked: true, patternId: 'sunburst', progress: 0, active: false, shuttleDir: 1, shuttlePos: 0.2 },
      { id: 2, unlocked: false, patternId: 'indigo', progress: 0, active: false, shuttleDir: 1, shuttlePos: 0.5 },
      { id: 3, unlocked: false, patternId: 'royal', progress: 0, active: false, shuttleDir: 1, shuttlePos: 0.8 },
    ],
    orders: [],
    upgrades: [
      { id: 'caliper', name: 'Brass Caliper', desc: '+30% weaving speed', cost: 75, bought: false },
      { id: 'loom2', name: 'Second Oak Loom', desc: 'Unlock Loom #2', cost: 130, bought: false },
      { id: 'vat', name: 'Master Dye Vat', desc: '+2 Dye per brew & +15% order gold', cost: 110, bought: false },
      { id: 'loom3', name: 'Third Master Loom', desc: 'Unlock Loom #3', cost: 240, bought: false },
      { id: 'apprentice', name: 'Apprentice Weaver', desc: 'Auto-starts idle looms', cost: 200, bought: false },
    ],
    particles: [],
    floatingTexts: [],
    dustMotes: Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.7,
      r: 1 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.008,
      vy: (Math.random() - 0.5) * 0.005,
      alpha: 0.2 + Math.random() * 0.5,
    })),
    vatStirAnim: 0,
    caliper: {
      widthMm: 45.0, // 0.0 to 160.0 mm
      minMm: 0.0,
      maxMm: 160.0,
      positionIdx: 0, // 0: Left, 1: Center, 2: Right
      dragging: false,
      dragOffsetPx: 0,
    },
    currentPart: null,
    partQueue: [],
    partSpawnTimer: 0,
    chuteFlash: null,
    partMeasured: false,
    partsMeasured: 0,
    totalAttempts: 0,
    streak: 0,
    obstacleCooldown: 0,
    obstacles: [
      { nx: 0.28, ny: 0.69, vx: 0.04, vy: 0.02, r: 16, rot: 0, jitter: 1.5 },
      { nx: 0.56, ny: 0.75, vx: -0.04, vy: 0.025, r: 17, rot: 1.2, jitter: 2.0 },
    ],
    lives: 5,
    timeLeft: 600,
    score: 0,
    level: startLevel,
    levelSorted: 0,
    levelTarget: startNarrow + startWide,
    narrowSorted: 0,
    narrowTarget: startNarrow,
    wideSorted: 0,
    wideTarget: startWide,
    levelComplete: false,
    gameOver: false,
  };

  // --- DOM Elements ---
  const elGold = document.getElementById('res-gold');
  const elWool = document.getElementById('res-wool');
  const elSilk = document.getElementById('res-silk');
  const elDye = document.getElementById('res-dye');
  const elRep = document.getElementById('res-rep');
  const elCaliperReadout = document.getElementById('caliper-readout');
  const elLives = document.getElementById('res-lives');
  const elTime = document.getElementById('res-time');
  const elScore = document.getElementById('res-score');
  const elLevelDisplay = document.getElementById('level-display');
  const elDay = document.getElementById('day-display');
  const elPartName = document.getElementById('part-name');
  const elPartInspector = document.getElementById('part-inspector');
  const elPartTolerance = document.getElementById('part-tolerance');
  const elPartHint = document.getElementById('part-hint');
  const elPartBadge = document.getElementById('part-status-badge');
  const elCanvasHint = document.getElementById('canvas-hint-bar');
  const elSupplyText = document.getElementById('supply-meter-text');
  const elSupplyFill = document.getElementById('supply-meter-fill');
  const elProdText = document.getElementById('prod-meter-text');
  const elProdFill = document.getElementById('prod-meter-fill');
  const elStreakBadge = document.getElementById('streak-badge');
  const btnVerifyPart = document.getElementById('btn-verify-part');
  const btnSortNarrow = document.getElementById('btn-sort-narrow');
  const btnSortWide = document.getElementById('btn-sort-wide');
  const elLevelOverlay = document.getElementById('level-overlay');
  const elOverlayTitle = document.getElementById('overlay-title');
  const elOverlayMsg = document.getElementById('overlay-msg');
  const btnOverlayAction = document.getElementById('btn-overlay-action');
  const elLoomControls = document.getElementById('loom-controls');
  const elLoomBadge = document.getElementById('loom-count-badge');
  const elOrdersList = document.getElementById('orders-list');
  const elOrdersBadge = document.getElementById('orders-badge');
  const elUpgradesList = document.getElementById('upgrades-list');

  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');
  const btnMute = document.getElementById('btn-mute');
  const btnBuyWool = document.getElementById('buy-wool');
  const btnBuySilk = document.getElementById('buy-silk');
  const btnBuyDye = document.getElementById('buy-dye');
  const btnBrewDye = document.getElementById('brew-dye');

  // --- Incoming Weaving Parts ---
  const PART_TYPES = [
    { name: 'Oak Shuttle', color: '#a66d46', border: '#4a2b18' },
    { name: 'Brass Reed', color: '#d4a345', border: '#5c3822' },
    { name: 'Silk Bobbin', color: '#d97b93', border: '#6b273a' },
    { name: 'Indigo Spool', color: '#33558b', border: '#1a2c4a' },
    { name: 'Heddle Frame', color: '#7c4d2f', border: '#3b2213' },
  ];

  function createPartData() {
    const type = PART_TYPES[Math.floor(Math.random() * PART_TYPES.length)];
    // Different part sizes: Tiny (12-35mm), Medium (45-85mm), Large (95-150mm)
    const sizeRoll = Math.random();
    let rawMm;
    let partH;
    if (sizeRoll < 0.3) {
      rawMm = 12 + Math.random() * 23;
      partH = 18;
    } else if (sizeRoll < 0.7) {
      rawMm = 45 + Math.random() * 40;
      partH = 24;
    } else {
      rawMm = 95 + Math.random() * 55;
      partH = 28;
    }
    const widthMm = Math.round(rawMm * 10) / 10;
    const toleranceMm = state.level === 1 ? 1.0 : state.level === 2 ? 0.8 : state.level === 3 ? 0.6 : 0.5;
    return {
      name: type.name,
      color: type.color,
      border: type.border,
      targetMm: widthMm,
      partH,
      toleranceMm,
    };
  }

  function spawnIncomingPart() {
    if (state.partQueue.length > 0) {
      state.currentPart = state.partQueue.shift();
    } else {
      state.currentPart = createPartData();
    }
    // Shift caliper position across Left / Center / Right bench stations
    state.caliper.positionIdx = (state.caliper.positionIdx + 1) % 3;
    state.partMeasured = false;
    if (btnSortNarrow) btnSortNarrow.disabled = true;
    if (btnSortWide) btnSortWide.disabled = true;
    if (elPartName) elPartName.textContent = state.currentPart.name;
    if (elPartTolerance) elPartTolerance.textContent = `Tolerance: ±${state.currentPart.toleranceMm.toFixed(1)} mm`;
    if (elPartHint) elPartHint.textContent = 'Measure accurately before sorting';
    if (elPartBadge) elPartBadge.textContent = `Queue: ${state.partQueue.length} • Measured: ${state.partsMeasured}`;
  }

  function verifyPartMeasurement() {
    if (!state.currentPart || state.partMeasured) return;
    const diff = Math.abs(state.caliper.widthMm - state.currentPart.targetMm);
    const cal = getCaliperGeometry();
    const cx = cal.baseX + (state.currentPart.targetMm * cal.pxPerMm) / 2;
    const cy = cal.baseY + 26;

    if (diff <= state.currentPart.toleranceMm) {
      state.partMeasured = true;
      if (btnSortNarrow) btnSortNarrow.disabled = false;
      if (btnSortWide) btnSortWide.disabled = false;
      playTone(698, 0.08, 'triangle', 0.07);
      if (elPartHint) elPartHint.textContent = 'Measured! Now sort into Narrow or Wide Chute';
      spawnFloatingText(cx, cy - 30, 'Measured! Now Sort →', '#7dffb3');
      spawnSparkles(cx, cy, '#7dffb3', 8);
    } else {
      playTone(190, 0.1, 'sawtooth', 0.05);
      const dirHint = state.caliper.widthMm < state.currentPart.targetMm ? 'Too narrow' : 'Too wide';
      if (elPartHint) {
        elPartHint.textContent = `${dirHint} (off by ${diff.toFixed(1)} mm, need ±${state.currentPart.toleranceMm.toFixed(1)})`;
      }
      spawnFloatingText(cx, cy - 30, `${dirHint}!`, '#ff8a8a');
    }
  }

  if (btnVerifyPart) btnVerifyPart.addEventListener('click', verifyPartMeasurement);

  function sortPart(choice) {
    if (!state.currentPart || state.levelComplete || state.gameOver) return;
    if (!state.partMeasured) {
      playTone(180, 0.08, 'sawtooth', 0.04);
      if (elPartHint) elPartHint.textContent = 'Measure accurately first (press Enter)!';
      return;
    }
    state.totalAttempts += 1;
    const isNarrow = state.currentPart.targetMm < 75;
    const correct = (choice === 'narrow' && isNarrow) || (choice === 'wide' && !isNarrow);
    const chutes = getChuteRects();
    const targetChute = choice === 'narrow' ? chutes.narrow : chutes.wide;
    const cx = targetChute.x + targetChute.w / 2;
    const cy = targetChute.y + 10;

    if (correct) {
      state.streak += 1;
      const multiplier = Math.min(5, 1 + Math.floor(state.streak / 2));
      const streakBonus = state.streak >= 2 ? (state.streak - 1) * 50 : 0;
      const goldBonus = state.streak >= 2 ? 5 : 0;
      state.gold += 20 + goldBonus;
      state.wool += 2;
      state.rep += 2;
      state.score += (100 * state.level + streakBonus) * multiplier;
      state.partsMeasured += 1;
      state.levelSorted += 1;
      if (isNarrow) {
        state.narrowSorted += 1;
      } else {
        state.wideSorted += 1;
      }
      state.chuteFlash = { side: choice, color: '#2ecc71', alpha: 1.0 };
      if (elPartInspector) {
        elPartInspector.classList.remove('flash-red');
        elPartInspector.classList.add('flash-green');
        setTimeout(() => elPartInspector.classList.remove('flash-green'), 350);
      }
      playTone(587, 0.08, 'triangle', 0.07);
      setTimeout(() => playTone(880, 0.12, 'triangle', 0.07), 65);
      const bonusLabel = streakBonus > 0 ? ` 🔥+${streakBonus}` : '';
      spawnFloatingText(cx, cy - 15, `Sorted! +${20 + goldBonus}🪙${bonusLabel}`, '#2ecc71');
      spawnSparkles(cx, cy, '#2ecc71', 12);

      if (state.narrowSorted >= state.narrowTarget && state.wideSorted >= state.wideTarget) {
        state.levelComplete = true;
        state.paused = true;
        const acc = Math.round((state.partsMeasured / Math.max(1, state.totalAttempts)) * 100);
        const eff = Math.min(100, Math.round(((state.levelSorted / Math.max(1, state.levelTarget)) * 70) + (state.timeLeft / 60) * 30));
        if (state.level >= 5) {
          elOverlayTitle.textContent = '🏆 Grand Master Victory!';
          elOverlayMsg.textContent = `Completed all 5 Levels! Final Score: ${state.score} | Accuracy: ${acc}% | Efficiency: ${eff}%`;
          btnOverlayAction.textContent = 'Play Again (Restart)';
        } else {
          const nextLvl = state.level + 1;
          const nextN = 3 + nextLvl;
          const nextW = 2 + nextLvl;
          elOverlayTitle.textContent = `Level ${state.level} Complete!`;
          elOverlayMsg.textContent = `Score: ${state.score} | Accuracy: ${acc}% | Next: Level ${nextLvl} (N:${nextN}, W:${nextW})`;
          btnOverlayAction.textContent = `Continue to Level ${nextLvl}`;
        }
        elLevelOverlay.classList.remove('hidden');
      } else {
        spawnIncomingPart();
      }
    } else {
      state.streak = 0;
      state.lives = Math.max(0, state.lives - 1);
      state.chuteFlash = { side: choice, color: '#e74c3c', alpha: 1.0 };
      if (elPartInspector) {
        elPartInspector.classList.remove('flash-green');
        elPartInspector.classList.add('flash-red');
        setTimeout(() => elPartInspector.classList.remove('flash-red'), 350);
      }
      playTone(160, 0.16, 'sawtooth', 0.07);
      spawnFloatingText(cx, cy - 15, 'Wrong Chute! -1 ❤️', '#e74c3c');
      if (elPartHint) {
        elPartHint.textContent = `Incorrect! Part was ${state.currentPart.targetMm.toFixed(1)}mm (${isNarrow ? 'Narrow' : 'Wide'})`;
      }
      if (state.lives <= 0) {
        state.gameOver = true;
        state.paused = true;
        const acc = Math.round((state.partsMeasured / Math.max(1, state.totalAttempts)) * 100);
        const eff = Math.round((state.levelSorted / Math.max(1, state.levelTarget)) * 100);
        elOverlayTitle.textContent = '❌ Game Over — Out of Lives!';
        elOverlayMsg.textContent = `Final Score: ${state.score} | Accuracy: ${acc}% | Efficiency: ${eff}%`;
        btnOverlayAction.textContent = 'Retry Level';
        elLevelOverlay.classList.remove('hidden');
      } else {
        spawnIncomingPart();
      }
    }
    updateHUD();
    renderLoomControls();
  }

  if (btnSortNarrow) btnSortNarrow.addEventListener('click', () => sortPart('narrow'));
  if (btnSortWide) btnSortWide.addEventListener('click', () => sortPart('wide'));
  function restartGame() {
    state.level = 1;
    saveUnlockedLevel(1);
    state.levelTarget = 5;
    state.levelSorted = 0;
    state.narrowSorted = 0;
    state.narrowTarget = 3;
    state.wideSorted = 0;
    state.wideTarget = 2;
    state.lives = 5;
    state.timeLeft = 600;
    state.score = 0;
    state.partsMeasured = 0;
    state.totalAttempts = 0;
    state.streak = 0;
    state.partQueue = [];
    state.partSpawnTimer = 0;
    state.levelComplete = false;
    state.gameOver = false;
    state.paused = false;
    btnPause.textContent = '⏸';
    elLevelOverlay.classList.add('hidden');
    spawnIncomingPart();
    updateHUD();
  }

  function retryCurrentLevel() {
    state.levelSorted = 0;
    state.narrowSorted = 0;
    state.wideSorted = 0;
    state.lives = 5;
    state.timeLeft = 600;
    state.streak = 0;
    state.partQueue = [];
    state.partSpawnTimer = 0;
    state.levelComplete = false;
    state.gameOver = false;
    state.paused = false;
    btnPause.textContent = '⏸';
    elLevelOverlay.classList.add('hidden');
    spawnIncomingPart();
    updateHUD();
  }

  if (btnRestart) btnRestart.addEventListener('click', restartGame);

  if (btnOverlayAction) {
    btnOverlayAction.addEventListener('click', () => {
      if (state.levelComplete && state.level >= 5) {
        restartGame();
        return;
      }
      if (state.levelComplete) {
        state.level += 1;
        saveUnlockedLevel(state.level);
        state.narrowTarget = 3 + state.level;
        state.wideTarget = 2 + state.level;
        state.levelTarget = state.narrowTarget + state.wideTarget;
        state.lives = 5;
        state.timeLeft = 600;
        if (state.level >= 3 && state.obstacles.length < 3) {
          state.obstacles.push({ nx: 0.44, ny: 0.78, vx: 0.04, vy: -0.03, r: 17, rot: 0.5, jitter: 1.8 });
        }
      } else if (state.gameOver) {
        retryCurrentLevel();
        return;
      }
      state.levelSorted = 0;
      state.narrowSorted = 0;
      state.wideSorted = 0;
      state.levelComplete = false;
      state.gameOver = false;
      state.paused = false;
      elLevelOverlay.classList.add('hidden');
      spawnIncomingPart();
      updateHUD();
    });
  }
  function getPattern(id) {
    return PATTERNS.find((p) => p.id === id) || PATTERNS[0];
  }

  function spawnFloatingText(x, y, text, color = '#f2c96b') {
    state.floatingTexts.push({ x, y, text, color, life: 1.0 });
  }

  function spawnSparkles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 30 + Math.random() * 60;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        r: 2 + Math.random() * 2.5,
        color,
        life: 0.7 + Math.random() * 0.3,
      });
    }
  }

  function generateOrder() {
    if (state.orders.length >= 3) return;
    const pat = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const patrons = ['Lady Mirella', 'Guildmaster Thorne', 'Archivist Vane', 'Duke Aurelius', 'Merchant Lyra'];
    const patron = patrons[Math.floor(Math.random() * patrons.length)];
    const bonusGold = Math.round(pat.gold * 0.35);
    state.orders.push({
      id: Date.now() + Math.random(),
      patron,
      patternId: pat.id,
      patternName: pat.name,
      bonusGold,
      bonusRep: 2,
    });
    renderOrders();
  }

  // --- Actions ---
  function startLoom(loom) {
    if (!loom.unlocked || loom.active) return;
    const pat = getPattern(loom.patternId);
    if (state.wool < pat.wool || state.silk < pat.silk || state.dye < pat.dye) {
      playTone(180, 0.1, 'sawtooth', 0.04);
      return false;
    }
    state.wool -= pat.wool;
    state.silk -= pat.silk;
    state.dye -= pat.dye;
    loom.active = true;
    loom.progress = 0;
    playTone(420, 0.07, 'triangle', 0.05);
    updateHUD();
    renderLoomControls();
    return true;
  }

  function completeLoom(loom, canvasX, canvasY) {
    const pat = getPattern(loom.patternId);
    let earnedGold = pat.gold;
    let earnedRep = pat.rep;

    // Check matching patron order
    const orderIdx = state.orders.findIndex((o) => o.patternId === pat.id);
    if (orderIdx !== -1) {
      const order = state.orders[orderIdx];
      earnedGold += order.bonusGold;
      earnedRep += order.bonusRep;
      state.orders.splice(orderIdx, 1);
      renderOrders();
      setTimeout(generateOrder, 1500);
    }

    if (state.dyeYieldBonus > 0) {
      earnedGold = Math.round(earnedGold * 1.15);
    }

    state.gold += earnedGold;
    state.rep += earnedRep;
    loom.active = false;
    loom.progress = 0;

    playTone(587, 0.09, 'triangle', 0.07);
    setTimeout(() => playTone(784, 0.14, 'triangle', 0.07), 70);

    spawnFloatingText(canvasX, canvasY - 40, `+${earnedGold} 🪙  +${earnedRep} ⭐`, '#f2c96b');
    spawnSparkles(canvasX, canvasY, pat.colors[1], 12);

    if (state.autoWeaver) {
      startLoom(loom);
    }
    updateHUD();
    renderLoomControls();
  }

  // --- UI Rendering ---
  function updateHUD() {
    elGold.textContent = state.gold;
    elWool.textContent = state.wool;
    elSilk.textContent = state.silk;
    elDye.textContent = state.dye;
    elRep.textContent = state.rep;
    if (elCaliperReadout) {
      elCaliperReadout.textContent = `${state.caliper.widthMm.toFixed(1)} mm`;
    }
    if (elLives) {
      elLives.textContent = state.lives;
      elLives.parentElement.classList.toggle('warning-pulse', state.lives === 1);
    }
    if (elTime) {
      const totalSec = Math.ceil(state.timeLeft);
      const mins = Math.floor(totalSec / 60);
      const secs = String(totalSec % 60).padStart(2, '0');
      elTime.textContent = `${mins}:${secs}`;
      elTime.parentElement.classList.toggle('warning-pulse', state.timeLeft <= 12 && state.timeLeft > 0);
    }
    if (elScore) elScore.textContent = state.score;
    if (elLevelDisplay) {
      elLevelDisplay.textContent = `Lvl ${state.level} • N:${state.narrowSorted}/${state.narrowTarget} W:${state.wideSorted}/${state.wideTarget}`;
    }
    const maxQueue = Math.min(6, 1 + state.level);
    if (elSupplyText) elSupplyText.textContent = `${state.partQueue.length}/${maxQueue}`;
    if (elSupplyFill) elSupplyFill.style.width = `${Math.min(100, (state.partQueue.length / maxQueue) * 100)}%`;
    const prodPct = Math.min(100, Math.round((state.levelSorted / state.levelTarget) * 100));
    if (elProdText) elProdText.textContent = `${prodPct}%`;
    if (elProdFill) elProdFill.style.width = `${prodPct}%`;
    const multiplier = Math.min(5, 1 + Math.floor(state.streak / 2));
    if (elStreakBadge) elStreakBadge.textContent = `🔥 ${state.streak}x (${multiplier}x)`;
    if (elCanvasHint && state.currentPart) {
      if (state.levelComplete) {
        elCanvasHint.innerHTML = '✅ <strong>All objectives complete!</strong> Click <strong>Continue</strong> to start the next level.';
      } else if (!state.partMeasured) {
        elCanvasHint.innerHTML = `👉 <strong>Step 1:</strong> Align Vernier Jaw to <strong>${state.currentPart.targetMm.toFixed(1)} mm</strong> (gold marker), then click <strong>Measure (Enter)</strong>`;
      } else {
        const targetChute = state.currentPart.targetMm < 75 ? 'NARROW (&lt;75mm) — Key 1' : 'WIDE (≥75mm) — Key 2';
        elCanvasHint.innerHTML = `👉 <strong>Step 2:</strong> Click the highlighted <strong>${targetChute}</strong> chute to sort!`;
      }
    }
    elDay.textContent = `Day ${state.day}`;

    btnBuyWool.disabled = state.gold < 15;
    btnBuySilk.disabled = state.gold < 28;
    btnBuyDye.disabled = state.gold < 18;
    btnBrewDye.disabled = state.brewCooldown > 0;
    btnBrewDye.querySelector('.cost').textContent =
      state.brewCooldown > 0 ? `Wait ${Math.ceil(state.brewCooldown)}s` : `+${3 + state.dyeYieldBonus} Dye`;

    const activeCount = state.looms.filter((l) => l.unlocked).length;
    elLoomBadge.textContent = `${activeCount} / 3 Active`;
  }

  function renderLoomControls() {
    elLoomControls.innerHTML = '';
    state.looms.forEach((loom) => {
      const div = document.createElement('div');
      div.className = 'loom-item';
      if (!loom.unlocked) {
        div.innerHTML = `
          <div class="loom-top">
            <span>🪵 Loom #${loom.id}</span>
            <span style="color:#b89b7a">Locked (Buy Upgrade)</span>
          </div>`;
        elLoomControls.appendChild(div);
        return;
      }

      const pat = getPattern(loom.patternId);
      const pct = Math.min(100, Math.round(loom.progress * 100));
      const canAfford = state.wool >= pat.wool && state.silk >= pat.silk && state.dye >= pat.dye;

      div.innerHTML = `
        <div class="loom-top">
          <span>🪵 Loom #${loom.id} ${loom.active ? '• Weaving' : '• Idle'}</span>
          <span>${pct}%</span>
        </div>
        <div class="loom-progress-bg">
          <div class="loom-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="loom-actions">
          <select class="loom-select" data-loom="${loom.id}" ${loom.active ? 'disabled' : ''}>
            ${PATTERNS.map(
              (p) =>
                `<option value="${p.id}" ${p.id === loom.patternId ? 'selected' : ''}>
                  ${p.name} (${p.wool}🐑 ${p.silk}✨ ${p.dye}🎨 → ${p.gold}🪙)
                </option>`
            ).join('')}
          </select>
          <button class="small-btn" data-start="${loom.id}" ${loom.active || !canAfford ? 'disabled' : ''}>
            ${loom.active ? 'Busy' : 'Weave'}
          </button>
        </div>
      `;
      elLoomControls.appendChild(div);
    });

    elLoomControls.querySelectorAll('.loom-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const id = Number(e.target.dataset.loom);
        const loom = state.looms.find((l) => l.id === id);
        if (loom && !loom.active) {
          loom.patternId = e.target.value;
          renderLoomControls();
        }
      });
    });

    elLoomControls.querySelectorAll('[data-start]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = Number(e.target.dataset.start);
        const loom = state.looms.find((l) => l.id === id);
        if (loom) startLoom(loom);
      });
    });
  }

  function renderOrders() {
    elOrdersBadge.textContent = `${state.orders.length} / 3`;
    elOrdersList.innerHTML = '';
    if (state.orders.length === 0) {
      elOrdersList.innerHTML = '<p style="font-size:12px;color:#d1b698;">Waiting for new patron commissions...</p>';
      return;
    }
    state.orders.forEach((o) => {
      const div = document.createElement('div');
      div.className = 'order-ticket';
      div.innerHTML = `
        <div class="order-info">
          <h3>${o.patternName}</h3>
          <p>For ${o.patron}</p>
        </div>
        <div class="order-reward">
          +${o.bonusGold} 🪙<br/>+${o.bonusRep} ⭐
        </div>
      `;
      elOrdersList.appendChild(div);
    });
  }

  function renderUpgrades() {
    elUpgradesList.innerHTML = '';
    state.upgrades.forEach((u) => {
      const div = document.createElement('div');
      div.className = 'upgrade-item';
      div.innerHTML = `
        <div class="u-text">
          <h4>${u.name}</h4>
          <p>${u.desc}</p>
        </div>
        <button class="small-btn" data-upg="${u.id}" ${u.bought || state.gold < u.cost ? 'disabled' : ''}>
          ${u.bought ? 'Owned' : `${u.cost} 🪙`}
        </button>
      `;
      elUpgradesList.appendChild(div);
    });

    elUpgradesList.querySelectorAll('[data-upg]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.upg;
        const upg = state.upgrades.find((u) => u.id === id);
        if (!upg || upg.bought || state.gold < upg.cost) return;
        state.gold -= upg.cost;
        upg.bought = true;
        if (id === 'caliper') state.speedMult += 0.3;
        if (id === 'loom2') state.looms[1].unlocked = true;
        if (id === 'loom3') state.looms[2].unlocked = true;
        if (id === 'vat') state.dyeYieldBonus = 2;
        if (id === 'apprentice') state.autoWeaver = true;
        playTone(660, 0.12, 'triangle', 0.08);
        updateHUD();
        renderLoomControls();
        renderUpgrades();
      });
    });
  }

  // --- Button Listeners ---
  btnPause.addEventListener('click', () => {
    state.paused = !state.paused;
    btnPause.textContent = state.paused ? '▶' : '⏸';
  });

  btnMute.addEventListener('click', () => {
    muted = !muted;
    btnMute.textContent = muted ? '🔇' : '🔊';
  });

  btnBuyWool.addEventListener('click', () => {
    if (state.gold < 15) return;
    state.gold -= 15;
    state.wool += 6;
    playTone(340, 0.06);
    updateHUD();
    renderLoomControls();
  });

  btnBuySilk.addEventListener('click', () => {
    if (state.gold < 28) return;
    state.gold -= 28;
    state.silk += 4;
    playTone(460, 0.06);
    updateHUD();
    renderLoomControls();
  });

  btnBuyDye.addEventListener('click', () => {
    if (state.gold < 18) return;
    state.gold -= 18;
    state.dye += 5;
    playTone(390, 0.06);
    updateHUD();
    renderLoomControls();
  });

  btnBrewDye.addEventListener('click', () => {
    if (state.brewCooldown > 0) return;
    const amount = 3 + state.dyeYieldBonus;
    state.dye += amount;
    state.brewCooldown = 8;
    state.vatStirAnim = 1.0;
    playTone(500, 0.09, 'sine', 0.06);
    updateHUD();
    renderLoomControls();
  });

  // --- Canvas Sizing & Clicks ---
  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function getLoomRects() {
    const w = canvas.width;
    const h = canvas.height;
    const floorY = h * 0.68;
    const loomW = Math.min(180, w * 0.22);
    const loomH = Math.min(220, h * 0.42);
    const spacing = w / 4;
    return state.looms.map((loom, idx) => ({
      loom,
      x: spacing * (idx + 0.75) - loomW / 2,
      y: floorY - loomH + 28,
      w: loomW,
      h: loomH,
    }));
  }

  function getVatRect() {
    const w = canvas.width;
    const h = canvas.height;
    return { x: w * 0.84, y: h * 0.66, r: 34 };
  }

  function getChuteRects() {
    const w = canvas.width;
    const h = canvas.height;
    const cw = Math.min(110, w * 0.14);
    const ch = 64;
    const y = h * 0.78;
    const narrowX = w - cw * 2 - 36;
    const wideX = w - cw - 20;
    return {
      narrow: { x: narrowX, y, w: cw, h: ch },
      wide: { x: wideX, y, w: cw, h: ch },
    };
  }

  function getObstacleRects() {
    const w = canvas.width;
    const h = canvas.height;
    return state.obstacles.map((o) => ({
      x: o.nx * w,
      y: o.ny * h,
      r: o.r,
      rot: o.rot,
    }));
  }

  function checkObstacleHit(mx, my) {
    if (state.obstacleCooldown > 0 || state.paused || state.gameOver || state.levelComplete) return false;
    for (const obs of getObstacleRects()) {
      if (Math.hypot(mx - obs.x, my - obs.y) <= obs.r) {
        state.obstacleCooldown = 0.9;
        state.lives = Math.max(0, state.lives - 1);
        state.streak = 0;
        playTone(150, 0.18, 'sawtooth', 0.08);
        spawnFloatingText(obs.x, obs.y - 20, 'Tangled Thread! -1 ❤️', '#e74c3c');
        spawnSparkles(obs.x, obs.y, '#e74c3c', 8);
        if (state.lives <= 0) {
          state.gameOver = true;
          state.paused = true;
          elOverlayTitle.textContent = '❌ You Lose — Tangled!';
          elOverlayMsg.textContent = `Touched warp thread obstacles! Score: ${state.score}`;
          btnOverlayAction.textContent = 'Instant Restart';
          elLevelOverlay.classList.remove('hidden');
        }
        updateHUD();
        return true;
      }
    }
    return false;
  }

  function getCaliperGeometry() {
    const w = canvas.width;
    const h = canvas.height;
    const barW = Math.min(400, w * 0.48);
    const pxPerMm = (barW - 90) / state.caliper.maxMm;
    const positions = [Math.max(36, w * 0.05), Math.max(60, w * 0.18), Math.max(90, w * 0.3)];
    const baseX = positions[state.caliper.positionIdx % positions.length];
    const baseY = h * 0.81;
    const jawGapPx = state.caliper.widthMm * pxPerMm;
    const movableX = baseX + jawGapPx;
    return { baseX, baseY, barW, pxPerMm, movableX };
  }

  function setCaliperWidth(mm) {
    state.caliper.widthMm = Math.max(
      state.caliper.minMm,
      Math.min(state.caliper.maxMm, Math.round(mm * 10) / 10)
    );
    if (elCaliperReadout) {
      elCaliperReadout.textContent = `${state.caliper.widthMm.toFixed(1)} mm`;
    }
    if (state.currentPart && !state.partMeasured && elPartHint) {
      const diff = Math.abs(state.caliper.widthMm - state.currentPart.targetMm);
      if (diff <= state.currentPart.toleranceMm) {
        elPartHint.textContent = `✓ In tolerance (±${diff.toFixed(1)} mm) — Press Enter!`;
      } else {
        const dir = state.caliper.widthMm < state.currentPart.targetMm ? 'Too narrow' : 'Too wide';
        elPartHint.textContent = `${dir} (off by ${diff.toFixed(1)} mm)`;
      }
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cal = getCaliperGeometry();

    // Hit-test movable Vernier jaw / slider
    if (
      mx >= cal.movableX - 16 &&
      mx <= cal.movableX + 95 &&
      my >= cal.baseY - 46 &&
      my <= cal.baseY + 52
    ) {
      state.caliper.dragging = true;
      state.caliper.dragOffsetPx = mx - cal.movableX;
      canvas.style.cursor = 'ew-resize';
    }
  });

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cal = getCaliperGeometry();

    if (state.caliper.dragging) {
      checkObstacleHit(mx, my);
      const targetX = mx - state.caliper.dragOffsetPx;
      const newMm = (targetX - cal.baseX) / cal.pxPerMm;
      setCaliperWidth(newMm);
      return;
    }

    if (
      mx >= cal.movableX - 16 &&
      mx <= cal.movableX + 95 &&
      my >= cal.baseY - 46 &&
      my <= cal.baseY + 52
    ) {
      canvas.style.cursor = 'ew-resize';
    } else {
      canvas.style.cursor = 'pointer';
    }
  });

  window.addEventListener('mouseup', () => {
    if (state.caliper.dragging) {
      state.caliper.dragging = false;
      canvas.style.cursor = 'pointer';
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    const step = e.shiftKey ? 0.1 : 1.0;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      setCaliperWidth(state.caliper.widthMm - step);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      setCaliperWidth(state.caliper.widthMm + step);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      verifyPartMeasurement();
    } else if (e.key === '1') {
      e.preventDefault();
      sortPart('narrow');
    } else if (e.key === '2') {
      e.preventDefault();
      sortPart('wide');
    }
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Check Loom clicks
    for (const item of getLoomRects()) {
      if (mx >= item.x && mx <= item.x + item.w && my >= item.y && my <= item.y + item.h) {
        if (!item.loom.unlocked) {
          spawnFloatingText(mx, my, 'Locked Loom', '#d9bfa3');
          return;
        }
        if (!item.loom.active) {
          startLoom(item.loom);
        } else {
          item.loom.progress = Math.min(1, item.loom.progress + 0.08);
          playTone(300 + Math.random() * 80, 0.04, 'triangle', 0.04);
          spawnFloatingText(mx, my - 10, '⚡ +8%', '#fff8ec');
          if (item.loom.progress >= 1) {
            completeLoom(item.loom, item.x + item.w / 2, item.y + item.h / 2);
          }
        }
        return;
      }
    }

    // Check Dye Vat click
    const vat = getVatRect();
    const dist = Math.hypot(mx - vat.x, my - vat.y);
    if (dist <= vat.r + 12) {
      if (state.brewCooldown <= 0) {
        btnBrewDye.click();
        spawnFloatingText(vat.x, vat.y - 40, `+${3 + state.dyeYieldBonus} 🎨`, '#8ab8d0');
        spawnSparkles(vat.x, vat.y, '#4a7bb0', 10);
      } else {
        state.brewCooldown = Math.max(0, state.brewCooldown - 1);
        state.vatStirAnim = 0.6;
        spawnFloatingText(vat.x, vat.y - 35, 'Stirring! -1s', '#e8dfc5');
      }
      return;
    }

    // Check Output Chutes click
    const chutes = getChuteRects();
    if (
      mx >= chutes.narrow.x &&
      mx <= chutes.narrow.x + chutes.narrow.w &&
      my >= chutes.narrow.y &&
      my <= chutes.narrow.y + chutes.narrow.h
    ) {
      sortPart('narrow');
      return;
    }
    if (
      mx >= chutes.wide.x &&
      mx <= chutes.wide.x + chutes.wide.w &&
      my >= chutes.wide.y &&
      my <= chutes.wide.y + chutes.wide.h
    ) {
      sortPart('wide');
    }
  });

  // --- Canvas Drawing ---
  function drawWoodPlanks(x, y, w, h, baseColor, lineColor, horizontal = true) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.5;
    const step = horizontal ? 26 : 38;
    for (let pos = step; pos < (horizontal ? h : w); pos += step) {
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(x, y + pos);
        ctx.lineTo(x + w, y + pos);
      } else {
        ctx.moveTo(x + pos, y);
        ctx.lineTo(x + pos, y + h);
      }
      ctx.stroke();
    }
  }

  function drawLoftBackground() {
    const w = canvas.width;
    const h = canvas.height;
    const floorY = h * 0.68;

    // Warm Loft Wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, '#4f301d');
    wallGrad.addColorStop(1, '#75482b');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, floorY);

    // Timber Wall Beams
    ctx.fillStyle = '#3b2213';
    ctx.fillRect(0, 0, w, 22);
    for (let bx = 40; bx < w; bx += w * 0.3) {
      ctx.fillRect(bx, 0, 18, floorY);
    }

    // Sunlit Loft Window
    const winX = w * 0.12;
    const winY = 48;
    const winW = 110;
    const winH = 120;
    ctx.fillStyle = '#f7df9c';
    ctx.fillRect(winX, winY, winW, winH);
    ctx.strokeStyle = '#3b2213';
    ctx.lineWidth = 6;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();

    // Sunbeam
    const beamGrad = ctx.createLinearGradient(winX, winY, winX + 180, floorY + 60);
    beamGrad.addColorStop(0, 'rgba(255, 232, 163, 0.22)');
    beamGrad.addColorStop(1, 'rgba(255, 232, 163, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(winX, winY + winH);
    ctx.lineTo(winX + winW, winY);
    ctx.lineTo(winX + winW + 200, floorY + 50);
    ctx.lineTo(winX + 40, floorY + 50);
    ctx.closePath();
    ctx.fill();

    // Hanging Colorful Yarn Skeins
    const yarnColors = ['#c93b3b', '#33558b', '#e09f24', '#2e7d5b', '#d97b93', '#f2e8cf'];
    const rackX = w * 0.42;
    ctx.fillStyle = '#3b2213';
    ctx.fillRect(rackX, 55, 210, 8);
    yarnColors.forEach((col, i) => {
      const sx = rackX + 18 + i * 32;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(sx, 85, 10, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Wooden Floorboards
    drawWoodPlanks(0, floorY, w, h - floorY, '#8a5636', '#59341d', true);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, floorY, w, 6);
  }

  function drawLoom(item) {
    const { loom, x, y, w, h } = item;
    ctx.save();
    if (!loom.unlocked) ctx.globalAlpha = 0.4;

    // Wooden Frame
    ctx.fillStyle = '#5c3822';
    ctx.fillRect(x, y, 12, h);
    ctx.fillRect(x + w - 12, y, 12, h);
    ctx.fillRect(x - 6, y, w + 12, 14);
    ctx.fillRect(x - 6, y + h - 18, w + 12, 14);

    // Brass Caliper accents
    ctx.fillStyle = '#d4a345';
    ctx.fillRect(x + 2, y + 2, 8, 8);
    ctx.fillRect(x + w - 10, y + 2, 8, 8);

    // Warp Threads
    const innerX = x + 16;
    const innerW = w - 32;
    const innerY = y + 18;
    const innerH = h - 40;
    ctx.strokeStyle = 'rgba(245, 235, 214, 0.45)';
    ctx.lineWidth = 1;
    for (let tx = innerX + 6; tx < innerX + innerW; tx += 7) {
      ctx.beginPath();
      ctx.moveTo(tx, innerY);
      ctx.lineTo(tx, innerY + innerH);
      ctx.stroke();
    }

    // Woven Tapestry Progress
    const pat = getPattern(loom.patternId);
    const wovenH = innerH * loom.progress;
    if (wovenH > 2) {
      const rows = Math.max(1, Math.floor(wovenH / 8));
      for (let r = 0; r < rows; r++) {
        const ry = innerY + innerH - (r + 1) * 8;
        if (ry < innerY) break;
        const cols = 6;
        const cw = innerW / cols;
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = pat.colors[(r + c) % pat.colors.length];
          ctx.fillRect(innerX + c * cw, ry, cw + 0.5, 8);
        }
      }
    }

    // Animated Shuttle
    if (loom.active) {
      const sy = innerY + innerH - wovenH - 4;
      const sx = innerX + loom.shuttlePos * (innerW - 22);
      ctx.fillStyle = '#f2c96b';
      ctx.beginPath();
      ctx.roundRect(sx, sy, 22, 8, 4);
      ctx.fill();
      ctx.strokeStyle = '#3b2213';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Label
    ctx.fillStyle = '#fff8ec';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(loom.unlocked ? `Loom #${loom.id}` : `Locked #${loom.id}`, x + w / 2, y + h + 16);

    ctx.restore();
  }

  function drawOutputChutes() {
    const chutes = getChuteRects();
    const specs = [
      {
        rect: chutes.narrow,
        title: 'NARROW',
        sub: `< 75mm (${state.narrowSorted}/${state.narrowTarget})`,
        accent: '#33558b',
      },
      {
        rect: chutes.wide,
        title: 'WIDE',
        sub: `≥ 75mm (${state.wideSorted}/${state.wideTarget})`,
        accent: '#c93b3b',
      },
    ];
    specs.forEach(({ rect, title, sub, accent }) => {
      ctx.save();
      ctx.fillStyle = '#3b2213';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const isTargetChute =
        state.partMeasured &&
        state.currentPart &&
        ((state.currentPart.targetMm < 75 && title === 'NARROW') ||
          (state.currentPart.targetMm >= 75 && title === 'WIDE'));
      ctx.strokeStyle = isTargetChute ? '#2ecc71' : '#d4a345';
      ctx.lineWidth = isTargetChute ? 3.5 : 2;
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

      // Chute opening
      ctx.fillStyle = accent;
      ctx.fillRect(rect.x + 6, rect.y + 6, rect.w - 12, 14);

      // Green / Red sorting feedback flash
      if (state.chuteFlash && state.chuteFlash.alpha > 0) {
        const isTarget =
          (state.chuteFlash.side === 'narrow' && title === 'NARROW') ||
          (state.chuteFlash.side === 'wide' && title === 'WIDE');
        if (isTarget) {
          ctx.save();
          ctx.globalAlpha = state.chuteFlash.alpha * 0.55;
          ctx.fillStyle = state.chuteFlash.color;
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
          ctx.restore();
        }
      }

      ctx.fillStyle = '#fff8ec';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, rect.x + rect.w / 2, rect.y + 38);
      ctx.fillStyle = '#f2c96b';
      ctx.font = '11px sans-serif';
      ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 54);
      ctx.restore();
    });
  }

  function drawTangledThreads() {
    getObstacleRects().forEach((obs) => {
      ctx.save();
      ctx.fillStyle = 'rgba(231, 76, 60, 0.18)';
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r + 4, 0, Math.PI * 2);
      ctx.fill();

      // Tangled warp thread loops
      ctx.strokeStyle = '#d94e34';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y, obs.r - 2, obs.r * 0.45, obs.rot + (i * Math.PI) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff9f43';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ Tangled', obs.x, obs.y + obs.r + 13);
      ctx.restore();
    });
  }

  function drawDyeVat() {
    const vat = getVatRect();
    ctx.save();
    // Wooden Tub
    ctx.fillStyle = '#4a2b18';
    ctx.beginPath();
    ctx.arc(vat.x, vat.y, vat.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a345';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Pigment Liquid
    ctx.fillStyle = state.brewCooldown > 0 ? '#2c4a7a' : '#4a7bb0';
    ctx.beginPath();
    ctx.arc(vat.x, vat.y, vat.r - 6, 0, Math.PI * 2);
    ctx.fill();

    // Stirring ripple
    if (state.vatStirAnim > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${state.vatStirAnim})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(vat.x, vat.y, (vat.r - 8) * (1 - state.vatStirAnim * 0.5), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#fff8ec';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Dye Vat', vat.x, vat.y + vat.r + 18);
    ctx.restore();
  }

  function drawOutputChutes() {
    const chutes = getChuteRects();
    const specs = [
      {
        rect: chutes.narrow,
        title: 'NARROW',
        sub: `< 75mm (${state.narrowSorted}/${state.narrowTarget})`,
        accent: '#33558b',
      },
      {
        rect: chutes.wide,
        title: 'WIDE',
        sub: `≥ 75mm (${state.wideSorted}/${state.wideTarget})`,
        accent: '#c93b3b',
      },
    ];
    specs.forEach(({ rect, title, sub, accent }) => {
      ctx.save();
      ctx.fillStyle = '#3b2213';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const isTargetChute =
        state.partMeasured &&
        state.currentPart &&
        ((state.currentPart.targetMm < 75 && title === 'NARROW') ||
          (state.currentPart.targetMm >= 75 && title === 'WIDE'));
      ctx.strokeStyle = isTargetChute ? '#2ecc71' : '#d4a345';
      ctx.lineWidth = isTargetChute ? 3.5 : 2;
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

      // Chute opening
      ctx.fillStyle = accent;
      ctx.fillRect(rect.x + 6, rect.y + 6, rect.w - 12, 14);

      // Green / Red sorting feedback flash
      if (state.chuteFlash && state.chuteFlash.alpha > 0) {
        const isTarget =
          (state.chuteFlash.side === 'narrow' && title === 'NARROW') ||
          (state.chuteFlash.side === 'wide' && title === 'WIDE');
        if (isTarget) {
          ctx.save();
          ctx.globalAlpha = state.chuteFlash.alpha * 0.55;
          ctx.fillStyle = state.chuteFlash.color;
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
          ctx.restore();
        }
      }

      ctx.fillStyle = '#fff8ec';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, rect.x + rect.w / 2, rect.y + 38);
      ctx.fillStyle = '#f2c96b';
      ctx.font = '11px sans-serif';
      ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 54);
      ctx.restore();
    });
  }

  function drawTangledThreads() {
    getObstacleRects().forEach((obs) => {
      ctx.save();
      ctx.fillStyle = 'rgba(231, 76, 60, 0.18)';
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r + 4, 0, Math.PI * 2);
      ctx.fill();

      // Tangled warp thread loops
      ctx.strokeStyle = '#d94e34';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y, obs.r - 2, obs.r * 0.45, obs.rot + (i * Math.PI) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff9f43';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ Tangled', obs.x, obs.y + obs.r + 13);
      ctx.restore();
    });
  }

  function drawVernierCaliper() {
    const { baseX, baseY, barW, pxPerMm, movableX } = getCaliperGeometry();
    ctx.save();

    // Incoming Weaving Part positioned between the jaws
    if (state.currentPart) {
      const partW = state.currentPart.targetMm * pxPerMm;
      const partX = baseX;
      const partY = baseY + 18;
      const partH = state.currentPart.partH || 24;
      ctx.fillStyle = state.currentPart.color;
      ctx.fillRect(partX, partY, partW, partH);
      ctx.strokeStyle = !state.partMeasured ? '#f2c96b' : '#2ecc71';
      ctx.lineWidth = 2;
      ctx.strokeRect(partX, partY, partW, partH);

      // Highlight target jaw position on the caliper scale before measuring
      if (!state.partMeasured) {
        const targetX = baseX + partW;
        ctx.strokeStyle = '#f2c96b';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(targetX, baseY - 22);
        ctx.lineTo(targetX, baseY + 46);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Subtle wood/bobbin detail
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(partX + 3, partY + 3, Math.max(0, partW - 6), 5);
    }

    // Main Brass Scale Bar
    const barGrad = ctx.createLinearGradient(0, baseY - 12, 0, baseY + 14);
    barGrad.addColorStop(0, '#f2c96b');
    barGrad.addColorStop(0.5, '#d4a345');
    barGrad.addColorStop(1, '#9c7120');
    ctx.fillStyle = barGrad;
    ctx.fillRect(baseX, baseY - 12, barW, 26);
    ctx.strokeStyle = '#3b2213';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(baseX, baseY - 12, barW, 26);

    // Main Scale Graduations (mm & cm)
    ctx.strokeStyle = '#2b1a10';
    ctx.fillStyle = '#2b1a10';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    for (let mm = 0; mm <= state.caliper.maxMm; mm += 2) {
      const tx = baseX + mm * pxPerMm;
      const isCm = mm % 10 === 0;
      const isHalfCm = mm % 5 === 0;
      const tickH = isCm ? 10 : isHalfCm ? 7 : 4;
      ctx.beginPath();
      ctx.moveTo(tx, baseY + 14);
      ctx.lineTo(tx, baseY + 14 - tickH);
      ctx.stroke();
      if (isCm && mm <= 150) {
        ctx.fillText(`${mm / 10}`, tx, baseY - 2);
      }
    }

    // Fixed Left Jaw
    ctx.fillStyle = '#c49234';
    ctx.beginPath();
    ctx.moveTo(baseX - 16, baseY - 40);
    ctx.lineTo(baseX, baseY - 40);
    ctx.lineTo(baseX, baseY + 46);
    ctx.lineTo(baseX - 6, baseY + 46);
    ctx.lineTo(baseX - 16, baseY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3b2213';
    ctx.stroke();

    // Movable Right Vernier Jaw + Slider
    ctx.fillStyle = '#e0b153';
    ctx.fillRect(movableX, baseY - 18, 86, 38);
    ctx.strokeRect(movableX, baseY - 18, 86, 38);

    // Movable Jaw Tip
    ctx.beginPath();
    ctx.moveTo(movableX, baseY - 40);
    ctx.lineTo(movableX + 16, baseY - 40);
    ctx.lineTo(movableX + 16, baseY + 22);
    ctx.lineTo(movableX + 6, baseY + 46);
    ctx.lineTo(movableX, baseY + 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vernier Scale Ticks
    ctx.strokeStyle = '#2b1a10';
    for (let v = 0; v <= 10; v++) {
      const vx = movableX + 6 + v * 5.2;
      ctx.beginPath();
      ctx.moveTo(vx, baseY + 14);
      ctx.lineTo(vx, baseY + 20);
      ctx.stroke();
    }

    // Thumb Locking Screw
    ctx.fillStyle = '#8a5636';
    ctx.beginPath();
    ctx.arc(movableX + 43, baseY - 22, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Digital LCD Readout on Slider
    ctx.fillStyle = '#122119';
    ctx.fillRect(movableX + 14, baseY - 12, 66, 20);
    ctx.strokeStyle = '#63d297';
    ctx.lineWidth = 1;
    ctx.strokeRect(movableX + 14, baseY - 12, 66, 20);
    ctx.fillStyle = '#7dffb3';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.caliper.widthMm.toFixed(1)}mm`, movableX + 47, baseY + 2);

    // Measured Width Span Line between Jaws
    if (state.caliper.widthMm > 1) {
      ctx.strokeStyle = 'rgba(125, 255, 179, 0.75)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(baseX, baseY + 34);
      ctx.lineTo(movableX, baseY + 34);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  function drawOutputChutes() {
    const chutes = getChuteRects();
    const specs = [
      {
        rect: chutes.narrow,
        title: 'NARROW',
        sub: `< 75mm (${state.narrowSorted}/${state.narrowTarget})`,
        accent: '#33558b',
      },
      {
        rect: chutes.wide,
        title: 'WIDE',
        sub: `≥ 75mm (${state.wideSorted}/${state.wideTarget})`,
        accent: '#c93b3b',
      },
    ];
    specs.forEach(({ rect, title, sub, accent }) => {
      ctx.save();
      ctx.fillStyle = '#3b2213';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const isTargetChute =
        state.partMeasured &&
        state.currentPart &&
        ((state.currentPart.targetMm < 75 && title === 'NARROW') ||
          (state.currentPart.targetMm >= 75 && title === 'WIDE'));
      ctx.strokeStyle = isTargetChute ? '#2ecc71' : '#d4a345';
      ctx.lineWidth = isTargetChute ? 3.5 : 2;
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

      // Chute opening
      ctx.fillStyle = accent;
      ctx.fillRect(rect.x + 6, rect.y + 6, rect.w - 12, 14);

      // Green / Red sorting feedback flash
      if (state.chuteFlash && state.chuteFlash.alpha > 0) {
        const isTarget =
          (state.chuteFlash.side === 'narrow' && title === 'NARROW') ||
          (state.chuteFlash.side === 'wide' && title === 'WIDE');
        if (isTarget) {
          ctx.save();
          ctx.globalAlpha = state.chuteFlash.alpha * 0.55;
          ctx.fillStyle = state.chuteFlash.color;
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
          ctx.restore();
        }
      }

      ctx.fillStyle = '#fff8ec';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, rect.x + rect.w / 2, rect.y + 38);
      ctx.fillStyle = '#f2c96b';
      ctx.font = '11px sans-serif';
      ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 54);
      ctx.restore();
    });
  }

  function drawTangledThreads() {
    getObstacleRects().forEach((obs) => {
      ctx.save();
      ctx.fillStyle = 'rgba(231, 76, 60, 0.18)';
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r + 4, 0, Math.PI * 2);
      ctx.fill();

      // Tangled warp thread loops
      ctx.strokeStyle = '#d94e34';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y, obs.r - 2, obs.r * 0.45, obs.rot + (i * Math.PI) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff9f43';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ Tangled', obs.x, obs.y + obs.r + 13);
      ctx.restore();
    });
  }

  // --- Main Loop ---
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (!state.paused) {
      // Day timer
      state.dayTimer += dt;
      if (state.dayTimer >= 45) {
        state.dayTimer = 0;
        state.day += 1;
        generateOrder();
        updateHUD();
      }

      // Brew cooldown
      if (state.brewCooldown > 0) {
        state.brewCooldown = Math.max(0, state.brewCooldown - dt);
        updateHUD();
      }
      if (state.vatStirAnim > 0) {
        state.vatStirAnim = Math.max(0, state.vatStirAnim - dt * 1.5);
      }
      if (state.chuteFlash) {
        state.chuteFlash.alpha -= dt * 2.4;
        if (state.chuteFlash.alpha <= 0) state.chuteFlash = null;
      }
      if (state.obstacleCooldown > 0) {
        state.obstacleCooldown = Math.max(0, state.obstacleCooldown - dt);
      }

      // Animate slow moving tangled warp thread obstacles across the working area
      state.obstacles.forEach((o) => {
        o.jitter = (o.jitter || 0) - dt;
        if (o.jitter <= 0) {
          o.jitter = 2.0 + Math.random() * 1.5;
          o.vx = (Math.random() - 0.5) * 0.11;
          o.vy = (Math.random() - 0.5) * 0.07;
        }
        o.nx += o.vx * dt;
        o.ny += o.vy * dt;
        o.rot += dt * 1.2;
        if (o.nx < 0.1 || o.nx > 0.9) {
          o.vx *= -1;
          o.nx = Math.max(0.1, Math.min(0.9, o.nx));
        }
        if (o.ny < 0.6 || o.ny > 0.89) {
          o.vy *= -1;
          o.ny = Math.max(0.6, Math.min(0.89, o.ny));
        }
      });

      // Countdown timer
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      if (state.timeLeft <= 0 && !state.gameOver && !state.levelComplete) {
        state.gameOver = true;
        state.paused = true;
        const acc = Math.round((state.partsMeasured / Math.max(1, state.totalAttempts)) * 100);
        const eff = Math.round((state.levelSorted / Math.max(1, state.levelTarget)) * 100);
        elOverlayTitle.textContent = "⏱️ Game Over — Time's Up!";
        elOverlayMsg.textContent = `Final Score: ${state.score} | Accuracy: ${acc}% | Efficiency: ${eff}%`;
        btnOverlayAction.textContent = 'Retry Level';
        elLevelOverlay.classList.remove('hidden');
        updateHUD();
      } else {
        updateHUD();
      }

      // Gradually increase incoming parts in queue (faster supply speed over time & levels)
      const maxQueue = Math.min(6, 1 + state.level);
      const speedBoost = Math.min(2.0, state.partsMeasured * 0.25);
      const spawnInterval = Math.max(0.9, 3.8 - state.level * 0.7 - speedBoost);
      state.partSpawnTimer += dt;
      if (state.partSpawnTimer >= spawnInterval) {
        state.partSpawnTimer = 0;
        if (state.partQueue.length < maxQueue) {
          state.partQueue.push(createPartData());
          if (elPartBadge) {
            elPartBadge.textContent = `Queue: ${state.partQueue.length} • Measured: ${state.partsMeasured}`;
          }
        }
      }

      // Looms progress
      const rects = getLoomRects();
      rects.forEach(({ loom, x, y, w, h }) => {
        if (loom.active) {
          const pat = getPattern(loom.patternId);
          loom.progress += (dt * state.speedMult) / pat.duration;
          loom.shuttlePos += loom.shuttleDir * dt * 2.2 * state.speedMult;
          if (loom.shuttlePos >= 1) {
            loom.shuttlePos = 1;
            loom.shuttleDir = -1;
          } else if (loom.shuttlePos <= 0) {
            loom.shuttlePos = 0;
            loom.shuttleDir = 1;
          }
          if (loom.progress >= 1) {
            completeLoom(loom, x + w / 2, y + h / 2);
          }
        }
      });

      // Dust motes
      state.dustMotes.forEach((m) => {
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y = (m.y + m.vy * dt + 0.7) % 0.7;
      });

      // Particles
      state.particles = state.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 90 * dt;
        p.life -= dt;
        return p.life > 0;
      });

      // Floating texts
      state.floatingTexts = state.floatingTexts.filter((ft) => {
        ft.y -= 28 * dt;
        ft.life -= dt;
        return ft.life > 0;
      });
    }

    // Render Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawLoftBackground();

    // Dust motes
    state.dustMotes.forEach((m) => {
      ctx.fillStyle = `rgba(255, 240, 190, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * canvas.width, m.y * canvas.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    });

    getLoomRects().forEach(drawLoom);
    drawDyeVat();
    drawVernierCaliper();
    drawOutputChutes();
    drawTangledThreads();

    // Particles
    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Floating texts
    state.floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;

    // Periodic UI progress sync
    if (!state.paused) {
      const fills = elLoomControls.querySelectorAll('.loom-progress-fill');
      const tops = elLoomControls.querySelectorAll('.loom-top span:last-child');
      state.looms.forEach((loom, i) => {
        if (loom.unlocked && fills[i]) {
          const pct = Math.min(100, Math.round(loom.progress * 100));
          fills[i].style.width = `${pct}%`;
          if (tops[i]) tops[i].textContent = `${pct}%`;
        }
      });
    }

    requestAnimationFrame(loop);
  }

  // --- Init ---
  spawnIncomingPart();
  generateOrder();
  generateOrder();
  updateHUD();
  renderLoomControls();
  renderUpgrades();
  requestAnimationFrame(loop);
})();
