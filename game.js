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
  };

  // --- DOM Elements ---
  const elGold = document.getElementById('res-gold');
  const elWool = document.getElementById('res-wool');
  const elSilk = document.getElementById('res-silk');
  const elDye = document.getElementById('res-dye');
  const elRep = document.getElementById('res-rep');
  const elDay = document.getElementById('day-display');
  const elLoomControls = document.getElementById('loom-controls');
  const elLoomBadge = document.getElementById('loom-count-badge');
  const elOrdersList = document.getElementById('orders-list');
  const elOrdersBadge = document.getElementById('orders-badge');
  const elUpgradesList = document.getElementById('upgrades-list');

  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnBuyWool = document.getElementById('buy-wool');
  const btnBuySilk = document.getElementById('buy-silk');
  const btnBuyDye = document.getElementById('buy-dye');
  const btnBrewDye = document.getElementById('brew-dye');

  // --- Helpers ---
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
  generateOrder();
  generateOrder();
  updateHUD();
  renderLoomControls();
  renderUpgrades();
  requestAnimationFrame(loop);
})();
