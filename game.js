/**
 * ============================================================================
 * Loom Caliper - Phase 2..18: Polished Workshop, UI, Audio & Progression
 * ============================================================================
 * Single-screen 1200x700 Canvas environment featuring:
 *  - Phase 3 Main Menu with Level Selection, How to Play, Settings & Sound
 *  - Phase 4..9 Live Game HUD, Resource Supply, Measurement Detection & Chutes
 *  - Phase 5 Horizontal Two-Jaw Shuttle-Weft Caliper
 *  - Phase 10–14 Five Levels (Beginner Weaver through Master Weaver Challenge)
 *  - Phase 15 Level Progression & Unlock System with localStorage persistence
 *  - Phase 16 Unified Collision & Failure System across all 5 levels
 *  - Phase 17 Web Audio SFX & Background Workshop Music + Smooth Animations
 *  - Phase 18 Cohesive Workshop UI Polish, Caliper/Chute Refinement & Tooltips
 *  - Wooden workshop walls, perspective planked floor, warm industrial lighting,
 *    decorative tapestry banners, textile threads, and mechanical drive systems
 *  - Left Side: Incoming parts entry hopper, incoming conveyor & animated rollers
 *  - Center: Large interactive two-node shuttle-weft caliper, measurement stage,
 *    machined metal jaws, and graduated brass/ivory measurement scale
 *  - Right Side: Sorting diverter, upper & lower output conveyors, and left &
 *    right output chutes with woven catch baskets
 */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // Constants & Workshop Palette
  // --------------------------------------------------------------------------
  const CANVAS_WIDTH = 1200;
  const CANVAS_HEIGHT = 700;

  const BELT_SPEED = 56; // Pixels per second for conveyor tread motion
  const DUST_MOTE_COUNT = 42;
  const MAX_LEVEL = 5;
  const PROGRESS_STORAGE_KEY = "loomCaliperProgressV1";

  const LEVEL_SHIFTS = {
    1: {
      id: 1,
      tag: "LEVEL 1",
      name: "Beginner Weaver",
      difficulty: "Easy",
      hazards: "None",
      speedMultiplier: 1.0,
      durationSeconds: 180,
      totalSupply: 15,
      targetQuota: 12,
      requiredAccuracy: 80,
      targetWidthMm: 40,
      toleranceMm: 4.0,
      hasThreadHazards: false,
      beginnerWidths: [20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60],
    },
    2: {
      id: 2,
      tag: "LEVEL 2",
      name: "Thread Pressure",
      difficulty: "Medium",
      hazards: "Moving warp threads",
      speedMultiplier: 1.25,
      durationSeconds: 180,
      totalSupply: 20,
      targetQuota: 17,
      requiredAccuracy: 85,
      targetWidthMm: 44,
      toleranceMm: 3.0,
      hasThreadHazards: true,
      beginnerWidths: [18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62, 66],
    },
    3: {
      id: 3,
      tag: "LEVEL 3",
      name: "Precision Workshop",
      difficulty: "Hard",
      hazards: "3 Categories & Warp Threads",
      speedMultiplier: 1.45,
      durationSeconds: 195,
      totalSupply: 25,
      targetQuota: 22,
      requiredAccuracy: 88,
      targetWidthMm: 38,
      toleranceMm: 1.5,
      hasThreadHazards: true,
      hazardSpeedMultiplier: 1.15,
      useCategories: true,
    },
    4: {
      id: 4,
      tag: "LEVEL 4",
      name: "Tangled Loom Emergency",
      difficulty: "Very Hard",
      hazards: "4 Multi-Pattern Threads",
      speedMultiplier: 1.55,
      durationSeconds: 210,
      totalSupply: 30,
      targetQuota: 27,
      requiredAccuracy: 90,
      targetWidthMm: 42,
      toleranceMm: 1.5,
      hasThreadHazards: true,
      hazardSpeedMultiplier: 1.22,
      useEmergencyThreads: true,
      useCategories: true,
      categoryToleranceScale: 0.85,
    },
    5: {
      id: 5,
      tag: "LEVEL 5",
      name: "Master Weaver Challenge",
      durationSeconds: 320,
      speedMultiplier: 1.32,
      maxSpeedBoost: 0.48,
      difficulty: "Expert",
      hazards: "All Warp Hazards + Surge",
      totalSupply: 40,
      targetQuota: 37,
      requiredAccuracy: 92,
      targetWidthMm: 42,
      toleranceMm: 1.2,
      hasThreadHazards: true,
      hazardSpeedMultiplier: 1.05,
      maxHazardBoost: 0.38,
      useEmergencyThreads: true,
      useCategories: true,
      categoryToleranceScale: 0.8,
      minCategoryToleranceMm: 0.8,
      allowHalfMm: true,
      progressiveDifficulty: true,
      isMasterChallenge: true,
    },
  };

  // Phase 12: Three distinct part categories for Level 3 with custom tolerances
  const PART_CATEGORIES = [
    {
      id: "narrow",
      label: "Narrow",
      shortTag: "NRW",
      minMm: 14,
      maxMm: 27,
      toleranceMm: 1.0,
      badgeColor: "#8ed4ff",
    },
    {
      id: "medium",
      label: "Medium",
      shortTag: "MED",
      minMm: 30,
      maxMm: 49,
      toleranceMm: 1.5,
      badgeColor: "#f3cf72",
    },
    {
      id: "wide",
      label: "Wide",
      shortTag: "WID",
      minMm: 52,
      maxMm: 72,
      toleranceMm: 2.0,
      badgeColor: "#df9d64",
    },
  ];

  // Horizontal two-jaw caliper mechanical limits & millimeter calibration
  const CALIPER_CFG = {
    centerX: 572,
    centerY: 398,
    fixedJawX: 492, // Fixed left jaw inner measuring face
    pxPerMm: 2, // 2 canvas pixels per millimeter
    minWidthMm: 10,
    maxWidthMm: 80,
    defaultWidthMm: 26,
    keyboardSpeedMmPerSec: 34,
    smoothingSpeed: 18,
    beamY: 318,
    nodeY: 280,
    nodeRadius: 16,
  };

  // Diverter junction bounding area for click interaction
  const DIVERTER_CFG = {
    x: 726,
    y: 398,
    hitRadius: 42,
  };

  // Phase 16: Incoming feed brake lever bounds on incoming conveyor frame
  const FEED_BRAKE_CFG = {
    x: 222,
    y: 428,
    w: 116,
    h: 22,
  };

  // Phase 7: On-canvas Measure/Detect button bounds inside the inspection bay
  const MEASURE_BTN_CFG = {
    x: 486,
    y: 506,
    w: 190,
    h: 26,
  };

  // Phase 6: Incoming parts spawning, queuing, and measurement locking config
  const PARTS_CFG = {
    spawnLeftX: 90,
    waitStopRightX: 392,
    minSpacingPx: 44,
    spawnIntervalSec: 2.2,
    lockHoldSeconds: 0.55,
    maxQueuedIncoming: 3,
  };

  const PART_BLUEPRINTS = [
    { type: "shuttle", name: "Boat Shuttle", minMm: 28, maxMm: 64, heightPx: 22 },
    { type: "bobbin", name: "Weft Bobbin", minMm: 18, maxMm: 46, heightPx: 26 },
    { type: "reed", name: "Reed Comb", minMm: 34, maxMm: 72, heightPx: 24 },
    { type: "weight", name: "Brass Weight", minMm: 16, maxMm: 42, heightPx: 22 },
    { type: "card", name: "Jacquard Card", minMm: 26, maxMm: 66, heightPx: 26 },
  ];

  const PALETTE = {
    wallUpper: "#2a1b12",
    wallLower: "#1b110b",
    wainscotDark: "#2f1c11",
    wainscotLight: "#492c1b",
    beamDark: "#24140b",
    beamMid: "#482b18",
    beamLight: "#6b4328",
    floorDark: "#1a0f08",
    floorMid: "#341f12",
    floorLight: "#4d2f1c",
    ironDark: "#1c1f24",
    ironMid: "#333841",
    ironLight: "#58616e",
    steelBright: "#b4becb",
    steelMid: "#6c7684",
    brassDark: "#7e5718",
    brassMid: "#c79132",
    brassBright: "#f3cf72",
    copperDark: "#6f381e",
    copperMid: "#b26137",
    copperBright: "#df8a5a",
    parchment: "#f3e3c3",
    ivory: "#e8d8b5",
    crimson: "#972d2b",
    indigo: "#2b4668",
    sage: "#4d6b45",
    ochre: "#c9892a",
  };

  // --------------------------------------------------------------------------
  // Scene & Interaction State
  // --------------------------------------------------------------------------
  const state = {
    canvas: null,
    ctx: null,
    lastTimestamp: 0,
    elapsedTime: 0,
    beltOffset: 0,
    incomingBeltOffset: 0,
    gearAngle: 0,
    dustMotes: [],

    // Phase 3 & 15: Screen, menu modal, level progression, and settings state
    screen: "menu", // "menu" | "playing"
    activeModal: null, // "levels" | "howto" | "settings" | "resetConfirm" | null
    previousModal: null,
    selectedLevel: 1,
    progression: {
      highestUnlockedLevel: 1,
      unlockedLevels: [1],
      completedLevels: [],
      bestScores: {},
      bestAccuracies: {},
    },
    settings: {
      soundEnabled: true,
      highAtmosphere: true,
      showHints: true,
      toleranceOverrideMm: null, // null = use active shift default tolerance
    },
    audioCtx: null,
    musicState: {
      userInteracted: false,
      step: 0,
      timer: 0,
    },
    effects: {
      rings: [],
      particles: [],
      celebrateTimer: 0,
    },
    ui: {},

    // Phase 4..10: Live gameplay metrics, stage flow & detection binding
    gameplay: {
      stage: "intro", // "intro" | "active" | "complete"
      score: 0,
      timeRemaining: 180,
      totalSupply: 15,
      partsSpawned: 0,
      partsProcessed: 0,
      correctCount: 0,
      acceptedCount: 0,
      rejectedCount: 0,
      collisionCount: 0,
      failureCount: 0,
      streak: 0,
      completionDelayTimer: 0,
      paused: false,
      measuredWidthMm: CALIPER_CFG.defaultWidthMm,
      targetWidthMm: 40,
      toleranceMm: 4,
      diffMm: 0,
      absDiffMm: 0,
      inTolerance: false,
    },

    // Phase 8: Chute arrival flash & visual counters
    chutes: {
      acceptFlash: 0,
      rejectFlash: 0,
    },

    // Phase 5..7: Horizontal two-jaw caliper state (width in mm)
    caliper: {
      currentWidthMm: CALIPER_CFG.defaultWidthMm,
      targetWidthMm: CALIPER_CFG.defaultWidthMm,
      dragging: false,
      hovered: false,
      measureBtnHovered: false,
      dragGrabOffsetPx: 0,
      keysHeld: {
        left: false,
        right: false,
        shift: false,
      },
      wasInTolerance: false,
    },

    // Interactive diverter route ("upper" -> Right Chute, "lower" -> Left Chute)
    diverter: {
      route: "upper",
      angle: -0.46,
      hovered: false,
    },

    // Phase 11, 13, 14 & 16: Moving warp threads & workshop obstacles
    hazards: {
      enabled: false,
      snagCount: 0,
      waveTime: 0,
      collisionFlashTimer: 0,
      threads: [],
      obstacles: [],
      sparks: [],
    },

    // Phase 6 & 16: Incoming, measuring, and exiting textile parts
    parts: {
      items: [],
      spawnCooldown: 0.45,
      nextId: 1,
      lastWidthMm: null,
      incomingBeltStopped: false,
      manualBrakeHeld: false,
      brakeHovered: false,
      feedback: null, // { text: string, color: string, timer: number }
    },
  };

  // --------------------------------------------------------------------------
  // Initialization & Input Handlers
  // --------------------------------------------------------------------------

  /**
   * Initializes Canvas context, ambient particles, input listeners, and loop.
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

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    state.canvas = canvas;
    state.ctx = ctx;
    state.dustMotes = createDustMotes(DUST_MOTE_COUNT);

    initMenuUI();
    bindInputEvents(canvas);
    window.requestAnimationFrame(gameLoop);
  }

  // --------------------------------------------------------------------------
  // Phase 3: Main Menu, Modals, Settings & Workshop Audio
  // --------------------------------------------------------------------------

  /**
   * Caches menu DOM elements and wires all button & modal interactions.
   */
  function initMenuUI() {
    state.ui = {
      shell: document.getElementById("gameShell"),
      menuOverlay: document.getElementById("menuOverlay"),
      mainMenuPanel: document.getElementById("mainMenuPanel"),
      levelsPanel: document.getElementById("levelsPanel"),
      howToPanel: document.getElementById("howToPanel"),
      settingsPanel: document.getElementById("settingsPanel"),
      gameHud: document.getElementById("gameHud"),
      hudLevelNumber: document.getElementById("hudLevelNumber"),
      hudLevelName: document.getElementById("hudLevelName"),
      hudScore: document.getElementById("hudScore"),
      hudTimer: document.getElementById("hudTimer"),
      hudAccuracy: document.getElementById("hudAccuracy"),
      hudSupply: document.getElementById("hudSupply"),
      hudProcessed: document.getElementById("hudProcessed"),
      hudAccepted: document.getElementById("hudAccepted"),
      hudRejected: document.getElementById("hudRejected"),
      hudCollisions: document.getElementById("hudCollisions"),
      hudTargetText: document.getElementById("hudTargetText"),
      hudTargetBar: document.getElementById("hudTargetBar"),
      hudTargetBarWrap: document.getElementById("hudTargetBarWrap"),
      btnHudPause: document.getElementById("btnHudPause"),
      btnHudRestart: document.getElementById("btnHudRestart"),
      pauseOverlay: document.getElementById("pauseOverlay"),
      pauseSummary: document.getElementById("pauseSummary"),
      btnPauseResume: document.getElementById("btnPauseResume"),
      btnPauseRestart: document.getElementById("btnPauseRestart"),
      btnPauseMenu: document.getElementById("btnPauseMenu"),
      levelIntroOverlay: document.getElementById("levelIntroOverlay"),
      introMetaTag: document.getElementById("introMetaTag"),
      introHeading: document.getElementById("introHeading"),
      introLead: document.getElementById("introLead"),
      introSpecSupply: document.getElementById("introSpecSupply"),
      introSpecAccuracy: document.getElementById("introSpecAccuracy"),
      introSpecDifficulty: document.getElementById("introSpecDifficulty"),
      introSteps: document.getElementById("introSteps"),
      btnBeginLevel: document.getElementById("btnBeginLevel"),
      btnIntroMenu: document.getElementById("btnIntroMenu"),
      levelResultOverlay: document.getElementById("levelResultOverlay"),
      resultCard: document.getElementById("resultCard"),
      resultMasterSeal: document.getElementById("resultMasterSeal"),
      resultBadge: document.getElementById("resultBadge"),
      resultHeading: document.getElementById("resultHeading"),
      resultMessage: document.getElementById("resultMessage"),
      resultScore: document.getElementById("resultScore"),
      resultAccuracy: document.getElementById("resultAccuracy"),
      resultAccepted: document.getElementById("resultAccepted"),
      resultRejected: document.getElementById("resultRejected"),
      resultCollisions: document.getElementById("resultCollisions"),
      btnResultRetry: document.getElementById("btnResultRetry"),
      btnResultNext: document.getElementById("btnResultNext"),
      btnResultMenu: document.getElementById("btnResultMenu"),
      menuSelectedShift: document.getElementById("menuSelectedShift"),
      controlsHint: document.getElementById("controlsHint"),
      btnPlay: document.getElementById("btnPlay"),
      btnLevels: document.getElementById("btnLevels"),
      btnHowTo: document.getElementById("btnHowTo"),
      btnSettings: document.getElementById("btnSettings"),
      btnSoundToggle: document.getElementById("btnSoundToggle"),
      soundToggleLabel: document.getElementById("soundToggleLabel"),
      btnHudSound: document.getElementById("btnHudSound"),
      btnHudMenu: document.getElementById("btnHudMenu"),
      btnStartSelectedLevel: document.getElementById("btnStartSelectedLevel"),
      btnResetProgress: document.getElementById("btnResetProgress"),
      btnSettingsResetProgress: document.getElementById("btnSettingsResetProgress"),
      resetConfirmPanel: document.getElementById("resetConfirmPanel"),
      btnCancelResetProgress: document.getElementById("btnCancelResetProgress"),
      btnConfirmResetProgress: document.getElementById("btnConfirmResetProgress"),
      progressStatusNote: document.getElementById("progressStatusNote"),
      settingSoundBtn: document.getElementById("settingSoundBtn"),
      settingAtmosphereBtn: document.getElementById("settingAtmosphereBtn"),
      settingHintsBtn: document.getElementById("settingHintsBtn"),
      settingTolMinus: document.getElementById("settingTolMinus"),
      settingTolPlus: document.getElementById("settingTolPlus"),
      settingTolValue: document.getElementById("settingTolValue"),
      btnResetSettings: document.getElementById("btnResetSettings"),
      levelCards: Array.from(document.querySelectorAll(".level-card")),
      closeModalBtns: Array.from(document.querySelectorAll("[data-close-modal]")),
    };

    state.ui.btnPlay.addEventListener("click", () => {
      playWorkshopSound("start");
      startLevel(state.selectedLevel, true);
    });

    state.ui.btnLevels.addEventListener("click", () => {
      playWorkshopSound("click");
      openModal("levels");
    });

    state.ui.btnHowTo.addEventListener("click", () => {
      playWorkshopSound("click");
      openModal("howto");
    });

    state.ui.btnSettings.addEventListener("click", () => {
      playWorkshopSound("click");
      openModal("settings");
    });

    state.ui.btnSoundToggle.addEventListener("click", () => {
      toggleSound();
    });

    state.ui.btnHudPause.addEventListener("click", () => {
      state.ui.btnHudPause.blur();
      togglePause();
    });

    state.ui.btnHudRestart.addEventListener("click", () => {
      state.ui.btnHudRestart.blur();
      playWorkshopSound("start");
      restartShift();
    });

    state.ui.btnPauseResume.addEventListener("click", () => {
      togglePause();
    });

    state.ui.btnPauseRestart.addEventListener("click", () => {
      playWorkshopSound("start");
      restartShift();
    });

    state.ui.btnPauseMenu.addEventListener("click", () => {
      playWorkshopSound("click");
      setScreen("menu");
    });

    state.ui.btnHudSound.addEventListener("click", () => {
      toggleSound();
      state.canvas.focus();
    });

    state.ui.btnHudMenu.addEventListener("click", () => {
      playWorkshopSound("click");
      setScreen("menu");
    });

    state.ui.btnStartSelectedLevel.addEventListener("click", () => {
      playWorkshopSound("start");
      startLevel(state.selectedLevel, true);
    });

    state.ui.btnBeginLevel.addEventListener("click", () => {
      playWorkshopSound("start");
      beginActiveLevel();
    });

    state.ui.btnIntroMenu.addEventListener("click", () => {
      playWorkshopSound("click");
      setScreen("menu");
    });

    state.ui.btnResultRetry.addEventListener("click", () => {
      playWorkshopSound("start");
      startLevel(state.selectedLevel, false);
    });

    if (state.ui.btnResultNext) {
      state.ui.btnResultNext.addEventListener("click", () => {
        const nextLevel = state.selectedLevel + 1;
        if (nextLevel <= MAX_LEVEL && isLevelUnlocked(nextLevel)) {
          playWorkshopSound("start");
          startLevel(nextLevel, true);
        }
      });
    }

    state.ui.btnResultMenu.addEventListener("click", () => {
      playWorkshopSound("click");
      setScreen("menu");
    });

    if (state.ui.btnResetProgress) {
      state.ui.btnResetProgress.addEventListener("click", () => {
        openResetConfirmModal();
      });
    }

    if (state.ui.btnSettingsResetProgress) {
      state.ui.btnSettingsResetProgress.addEventListener("click", () => {
        openResetConfirmModal();
      });
    }

    if (state.ui.btnCancelResetProgress) {
      state.ui.btnCancelResetProgress.addEventListener("click", () => {
        playWorkshopSound("click");
        closeResetConfirmModal();
      });
    }

    if (state.ui.btnConfirmResetProgress) {
      state.ui.btnConfirmResetProgress.addEventListener("click", () => {
        resetSavedProgress();
      });
    }

    for (const card of state.ui.levelCards) {
      card.addEventListener("click", () => {
        if (card.disabled || card.classList.contains("is-locked")) {
          return;
        }
        const levelNum = Number(card.dataset.level) || 1;
        selectLevel(levelNum);
        playWorkshopSound("click");
      });
    }

    for (const btn of state.ui.closeModalBtns) {
      btn.addEventListener("click", () => {
        playWorkshopSound("click");
        closeModals();
      });
    }

    state.ui.settingSoundBtn.addEventListener("click", () => {
      toggleSound();
    });

    state.ui.settingAtmosphereBtn.addEventListener("click", () => {
      state.settings.highAtmosphere = !state.settings.highAtmosphere;
      playWorkshopSound("click");
      syncSettingsUI();
    });

    state.ui.settingHintsBtn.addEventListener("click", () => {
      state.settings.showHints = !state.settings.showHints;
      playWorkshopSound("click");
      syncSettingsUI();
    });

    state.ui.settingTolMinus.addEventListener("click", () => {
      adjustToleranceSetting(-0.5);
    });

    state.ui.settingTolPlus.addEventListener("click", () => {
      adjustToleranceSetting(0.5);
    });

    state.ui.btnResetSettings.addEventListener("click", () => {
      state.settings.soundEnabled = true;
      state.settings.highAtmosphere = true;
      state.settings.showHints = true;
      state.settings.toleranceOverrideMm = null;
      playWorkshopSound("click");
      syncSettingsUI();
      syncCaliperToGameState(false);
    });

    state.progression = loadProgress();
    state.selectedLevel = state.progression.highestUnlockedLevel;

    selectLevel(state.selectedLevel);
    syncProgressionUI();
    resetShiftState();
    syncSettingsUI();
    setScreen("menu");
  }

  /**
   * Switches between the Main Menu overlay and the playable workshop bench.
   * @param {"menu"|"playing"} screenName
   */
  function setScreen(screenName) {
    state.screen = screenName;
    const isMenu = screenName === "menu";

    state.ui.shell.classList.toggle("is-menu", isMenu);
    state.ui.menuOverlay.hidden = !isMenu;
    state.ui.gameHud.hidden = isMenu;

    if (isMenu) {
      closeModals();
      state.gameplay.paused = false;
      state.ui.pauseOverlay.hidden = true;
      state.ui.levelIntroOverlay.hidden = true;
      state.ui.levelResultOverlay.hidden = true;
      state.caliper.dragging = false;
      state.caliper.hovered = false;
      state.caliper.measureBtnHovered = false;
      state.caliper.keysHeld.left = false;
      state.caliper.keysHeld.right = false;
      state.caliper.keysHeld.shift = false;
      state.diverter.hovered = false;
      state.parts.brakeHovered = false;
      state.effects.celebrateTimer = 0;
      state.canvas.style.cursor = "default";
    } else {
      syncPauseUI();
      syncStageOverlays();
      updateHUD();
      if (state.gameplay.stage === "active") {
        state.canvas.focus();
      }
    }
  }

  /**
   * Phase 10, 11 & 15: Enters an unlocked level with intro briefing or active play.
   */
  function startLevel(levelNum, showIntro) {
    const targetLevel = isLevelUnlocked(levelNum)
      ? levelNum
      : state.progression.highestUnlockedLevel;
    selectLevel(targetLevel);
    populateLevelIntro(LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1]);
    resetShiftState(showIntro ? "intro" : "active");
    setScreen("playing");
  }

  function populateLevelIntro(shift) {
    if (!state.ui.introHeading) {
      return;
    }

    state.ui.introMetaTag.textContent =
      `${shift.tag} \u2022 ${shift.difficulty.toUpperCase()} DIFFICULTY \u2022 HAZARDS: ${shift.hazards.toUpperCase()}`;
    state.ui.introHeading.textContent = shift.name;
    state.ui.introSpecSupply.textContent = `${shift.totalSupply} Parts`;
    state.ui.introSpecAccuracy.textContent =
      `${shift.requiredAccuracy}% (${shift.targetQuota}+ Accepted)`;
    state.ui.introSpecDifficulty.textContent =
      `${shift.difficulty} \u2022 ${shift.hazards}`;
    state.ui.btnBeginLevel.textContent = `Start Level ${shift.id}`;

    if (shift.isMasterChallenge) {
      state.ui.introLead.textContent =
        "The Master Weaver Trial: calibrate 40 intricate parts across half-millimeter sizes while all four warp hazards accelerate throughout the shift.";
      state.ui.introSteps.innerHTML = [
        `<li>Inspect all <strong>${shift.totalSupply} three-category parts</strong> (including <strong>0.5 mm precision widths</strong>; hold <strong>Shift + &larr;/&rarr;</strong> for 0.5 mm fine steps) with tightened tolerances (&plusmn;0.8 to &plusmn;1.6 mm).</li>`,
        "<li><strong>All 4 Thread Patterns + Loom Surge:</strong> Sine, Triangle, Pulse, and Bounce threads speed up smoothly alongside conveyor flow as your parts count rises.</li>",
        `<li>Reach at least <strong>${shift.requiredAccuracy}% accuracy (${shift.targetQuota}+ accepted)</strong> to claim the Master Weaver seal.</li>`,
      ].join("");
    } else if (shift.useEmergencyThreads) {
      state.ui.introLead.textContent =
        "Emergency on the main loom! Four warp threads with distinct movement patterns sweep across both exit lanes while strict tolerances apply.";
      state.ui.introSteps.innerHTML = [
        `<li>Measure all <strong>${shift.totalSupply} multi-category parts</strong> accurately to achieve at least <strong>${shift.requiredAccuracy}% accuracy (${shift.targetQuota}+ accepted)</strong>.</li>`,
        "<li><strong>4 Multi-Pattern Threads:</strong> Sine, Triangle, Pulse, and Bounce warp shuttles sweep across Upper and Lower exit conveyors.</li>",
        "<li>Watch the <strong>WARN</strong> / <strong>HAZARD</strong> beacons and nearby alert rings—wait for an <strong>EXIT CLEAR</strong> window before releasing!</li>",
      ].join("");
    } else if (shift.useCategories) {
      state.ui.introLead.textContent =
        "Precision mastery! Measure 25 parts across three width categories, each with its own strict tolerance limit and moving warp threads.";
      state.ui.introSteps.innerHTML = [
        "<li><strong>3 Part Categories:</strong> <strong>Narrow</strong> (14–27 mm, &plusmn;1.0 mm), <strong>Medium</strong> (30–49 mm, &plusmn;1.5 mm), and <strong>Wide</strong> (52–72 mm, &plusmn;2.0 mm).</li>",
        "<li>Watch the active <strong>Category &amp; Tolerance</strong> badge on the measurement stage and dial in the exact millimeter width.</li>",
        `<li>Reach at least <strong>${shift.requiredAccuracy}% accuracy (${shift.targetQuota}+ of ${shift.totalSupply})</strong> while avoiding brisk moving warp threads across the exit lanes.</li>`,
      ].join("");
    } else if (shift.hasThreadHazards) {
      state.ui.introLead.textContent =
        "Tension is rising in the weaving loft! Watch the moving warp threads across the exit lanes while keeping precision high.";
      state.ui.introSteps.innerHTML = [
        `<li>Measure all <strong>${shift.totalSupply} incoming parts</strong> within tolerance to reach at least <strong>${shift.requiredAccuracy}% accuracy</strong>.</li>`,
        "<li><strong>Moving Warp Threads:</strong> Two glowing thread shuttles sweep vertically across the right-side exit conveyors.</li>",
        "<li>Wait until a lane reads <strong>CLEAR</strong> before finalizing with <strong>Enter</strong> / <strong>Measure</strong>—touching a dangerous thread snags the part (-50 pts) and spoils accepted weaves!</li>",
      ].join("");
    } else {
      state.ui.introLead.textContent =
        "Welcome to the guild sorting bench! Measure each incoming textile part accurately and route it to the proper chute.";
      state.ui.introSteps.innerHTML = [
        "<li>Parts enter from the left conveyor and pause inside the central caliper jaws.</li>",
        "<li>Adjust jaw <strong>N2</strong> using <strong>&larr; / &rarr;</strong>, mouse drag, or scroll wheel until inside the green tolerance band.</li>",
        "<li>Hold inside tolerance or press <strong>Enter</strong> (click <strong>Measure</strong>) to send PASS parts to <strong>ACCEPTED</strong> and FAIL parts to <strong>REJECTED</strong>.</li>",
      ].join("");
    }
  }

  function beginActiveLevel() {
    state.gameplay.stage = "active";
    syncStageOverlays();
    updateHUD();
    state.canvas.focus();
  }

  function syncStageOverlays() {
    if (!state.ui.levelIntroOverlay || !state.ui.levelResultOverlay) {
      return;
    }
    state.ui.levelIntroOverlay.hidden = state.gameplay.stage !== "intro";
    state.ui.levelResultOverlay.hidden = state.gameplay.stage !== "complete";
  }

  function openModal(modalName) {
    state.activeModal = modalName;
    state.ui.mainMenuPanel.hidden = true;
    state.ui.levelsPanel.hidden = modalName !== "levels";
    state.ui.howToPanel.hidden = modalName !== "howto";
    state.ui.settingsPanel.hidden = modalName !== "settings";
    if (state.ui.resetConfirmPanel) {
      state.ui.resetConfirmPanel.hidden = modalName !== "resetConfirm";
    }
    if (modalName === "levels") {
      syncProgressionUI();
    } else if (state.ui.progressStatusNote && modalName !== "resetConfirm") {
      state.ui.progressStatusNote.hidden = true;
    }
  }

  function closeModals() {
    state.activeModal = null;
    state.previousModal = null;
    state.ui.mainMenuPanel.hidden = false;
    state.ui.levelsPanel.hidden = true;
    state.ui.howToPanel.hidden = true;
    state.ui.settingsPanel.hidden = true;
    if (state.ui.resetConfirmPanel) {
      state.ui.resetConfirmPanel.hidden = true;
    }
    if (state.ui.progressStatusNote) {
      state.ui.progressStatusNote.hidden = true;
    }
  }

  function openResetConfirmModal() {
    playWorkshopSound("click");
    state.previousModal =
      state.activeModal && state.activeModal !== "resetConfirm"
        ? state.activeModal
        : "levels";
    openModal("resetConfirm");
  }

  function closeResetConfirmModal() {
    const returnModal = state.previousModal;
    state.previousModal = null;
    if (returnModal) {
      openModal(returnModal);
    } else {
      closeModals();
    }
  }

  // --------------------------------------------------------------------------
  // Phase 15: Sequential Level Unlocking & localStorage Persistence
  // --------------------------------------------------------------------------

  function createDefaultProgress() {
    return {
      highestUnlockedLevel: 1,
      unlockedLevels: [1],
      completedLevels: [],
      bestScores: {},
      bestAccuracies: {},
    };
  }

  function sanitizeLevelArray(rawArray, alwaysIncludeOne) {
    const set = new Set(alwaysIncludeOne ? [1] : []);
    if (Array.isArray(rawArray)) {
      for (const item of rawArray) {
        const lvl = Number(item);
        if (Number.isInteger(lvl) && lvl >= 1 && lvl <= MAX_LEVEL) {
          set.add(lvl);
        }
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function loadProgress() {
    const fallback = createDefaultProgress();
    try {
      const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) {
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return fallback;
      }

      const completedLevels = sanitizeLevelArray(parsed.completedLevels, false);
      // Enforce strict sequential unlocking: Level N requires Levels 1..N-1 completed
      const unlockedSet = new Set([1]);
      for (let lvl = 1; lvl < MAX_LEVEL; lvl++) {
        if (completedLevels.includes(lvl)) {
          unlockedSet.add(lvl + 1);
        } else {
          break;
        }
      }
      const unlockedLevels = Array.from(unlockedSet).sort((a, b) => a - b);
      const highestUnlockedLevel = unlockedLevels.reduce(
        (max, lvl) => Math.max(max, lvl),
        1
      );

      const bestScores = {};
      if (parsed.bestScores && typeof parsed.bestScores === "object") {
        for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
          const val = Number(parsed.bestScores[String(lvl)]);
          if (Number.isFinite(val) && val >= 0) {
            bestScores[String(lvl)] = Math.round(val);
          }
        }
      }

      const bestAccuracies = {};
      if (parsed.bestAccuracies && typeof parsed.bestAccuracies === "object") {
        for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
          const val = Number(parsed.bestAccuracies[String(lvl)]);
          if (Number.isFinite(val) && val >= 0) {
            bestAccuracies[String(lvl)] = Math.min(100, Math.round(val));
          }
        }
      }

      return {
        highestUnlockedLevel,
        unlockedLevels,
        completedLevels,
        bestScores,
        bestAccuracies,
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(state.progression)
      );
    } catch (_) {
      // Ignore storage write errors in restricted browsing contexts
    }
  }

  function isLevelUnlocked(levelNum) {
    if (levelNum === 1) {
      return true;
    }
    return (
      levelNum >= 1 &&
      levelNum <= MAX_LEVEL &&
      state.progression.unlockedLevels.includes(levelNum)
    );
  }

  function recordProgressOnLevelEnd(levelNum, score, accuracy, partsProcessed, victory) {
    const key = String(levelNum);
    const prog = state.progression;
    let isNewBestScore = false;
    let isNewBestAccuracy = false;
    let unlockedNextLevel = null;

    if (partsProcessed > 0) {
      const prevAcc = prog.bestAccuracies[key];
      if (prevAcc == null || accuracy > prevAcc) {
        prog.bestAccuracies[key] = clamp(Math.round(accuracy), 0, 100);
        isNewBestAccuracy = true;
      }
    }

    if (victory) {
      if (!prog.completedLevels.includes(levelNum)) {
        prog.completedLevels.push(levelNum);
        prog.completedLevels.sort((a, b) => a - b);
      }

      const roundedScore = Math.max(0, Math.round(score));
      const prevScore = prog.bestScores[key];
      if (prevScore == null || roundedScore > prevScore) {
        prog.bestScores[key] = roundedScore;
        isNewBestScore = true;
      }

      if (levelNum < MAX_LEVEL) {
        const nextLevel = levelNum + 1;
        if (!prog.unlockedLevels.includes(nextLevel)) {
          prog.unlockedLevels.push(nextLevel);
          prog.unlockedLevels.sort((a, b) => a - b);
          unlockedNextLevel = nextLevel;
        }
        prog.highestUnlockedLevel = Math.max(
          prog.highestUnlockedLevel,
          nextLevel
        );
      }
    }

    saveProgress();
    syncProgressionUI();

    return { unlockedNextLevel, isNewBestScore, isNewBestAccuracy };
  }

  function syncProgressionUI() {
    if (!state.ui.levelCards) {
      return;
    }

    for (const card of state.ui.levelCards) {
      const lvl = Number(card.dataset.level) || 1;
      const unlocked = isLevelUnlocked(lvl);
      const completed = state.progression.completedLevels.includes(lvl);
      const bestScore = state.progression.bestScores[String(lvl)];
      const bestAcc = state.progression.bestAccuracies[String(lvl)];

      card.classList.toggle("is-locked", !unlocked);
      card.classList.toggle("is-completed", completed);
      card.disabled = !unlocked;
      card.setAttribute("aria-disabled", String(!unlocked));

      const statusEl = card.querySelector("[data-level-status]");
      if (statusEl) {
        statusEl.classList.remove("is-unlocked", "is-cleared", "is-locked-badge");
        if (!unlocked) {
          statusEl.textContent = "LOCKED";
          statusEl.classList.add("is-locked-badge");
        } else if (completed) {
          statusEl.textContent = "CLEARED";
          statusEl.classList.add("is-cleared");
        } else {
          statusEl.textContent = "UNLOCKED";
          statusEl.classList.add("is-unlocked");
        }
      }

      const statsEl = card.querySelector("[data-level-stats]");
      if (statsEl) {
        if (!unlocked) {
          statsEl.textContent = `Locked \u2022 Complete Level ${lvl - 1} to unlock`;
        } else if (completed || bestScore != null) {
          const scoreLabel = bestScore != null ? bestScore : "\u2014";
          const accLabel = bestAcc != null ? `${bestAcc}%` : "\u2014";
          statsEl.textContent = `Best Score: ${scoreLabel} \u2022 Best Accuracy: ${accLabel}`;
        } else if (bestAcc != null) {
          statsEl.textContent = `Best Score: \u2014 \u2022 Best Accuracy: ${bestAcc}%`;
        } else {
          statsEl.textContent = "Best Score: \u2014 \u2022 Best Accuracy: \u2014";
        }
      }
    }

    if (state.ui.btnStartSelectedLevel) {
      state.ui.btnStartSelectedLevel.disabled = !isLevelUnlocked(state.selectedLevel);
    }
  }

  function resetSavedProgress() {
    state.progression = createDefaultProgress();
    saveProgress();
    selectLevel(1);
    syncProgressionUI();
    playWorkshopSound("latch");

    state.previousModal = null;
    openModal("levels");
    if (state.ui.progressStatusNote) {
      state.ui.progressStatusNote.textContent =
        "Progress reset! Level 1 is unlocked and all saved scores and accuracies were cleared.";
      state.ui.progressStatusNote.hidden = false;
    }
  }

  function selectLevel(levelNum) {
    const resolvedLevel = isLevelUnlocked(levelNum) ? levelNum : 1;
    const shift = LEVEL_SHIFTS[resolvedLevel] || LEVEL_SHIFTS[1];
    state.selectedLevel = shift.id;

    for (const card of state.ui.levelCards) {
      card.classList.toggle("is-selected", Number(card.dataset.level) === shift.id);
    }

    state.ui.menuSelectedShift.innerHTML =
      `Active Level: <strong>${shift.tag} &mdash; ${shift.name}</strong>`;
    if (state.ui.btnStartSelectedLevel) {
      state.ui.btnStartSelectedLevel.textContent = `Start Level ${shift.id}`;
      state.ui.btnStartSelectedLevel.disabled = !isLevelUnlocked(shift.id);
    }
    state.gameplay.toleranceMm = getActiveToleranceMm();
    syncCaliperToGameState(false);
    updateHUD();
  }

  function getActiveToleranceMm(part = getMeasuringPart()) {
    if (state.settings.toleranceOverrideMm !== null) {
      return state.settings.toleranceOverrideMm;
    }
    if (part && part.categoryToleranceMm != null) {
      return part.categoryToleranceMm;
    }
    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    return shift.toleranceMm;
  }

  function adjustToleranceSetting(deltaMm) {
    const base = getActiveToleranceMm();
    const next = Math.round(clamp(base + deltaMm, 0.5, 6.0) * 10) / 10;
    state.settings.toleranceOverrideMm = next;
    state.gameplay.toleranceMm = next;
    playWorkshopSound("click");
    syncSettingsUI();
    syncCaliperToGameState(false);
  }

  // --------------------------------------------------------------------------
  // Phase 4: Gameplay HUD, Pause/Resume & Shift Restart
  // --------------------------------------------------------------------------

  /**
   * Resets shift gameplay counters, timer, and mechanical bench positions.
   */
  function resetShiftState(initialStage = "active") {
    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    state.gameplay.stage = initialStage;
    state.gameplay.score = 0;
    state.gameplay.timeRemaining = shift.durationSeconds;
    state.gameplay.totalSupply = shift.totalSupply;
    state.gameplay.partsSpawned = 0;
    state.gameplay.partsProcessed = 0;
    state.gameplay.correctCount = 0;
    state.gameplay.acceptedCount = 0;
    state.gameplay.rejectedCount = 0;
    state.gameplay.collisionCount = 0;
    state.gameplay.failureCount = 0;
    state.gameplay.streak = 0;
    state.gameplay.completionDelayTimer = 0;
    state.gameplay.paused = false;
    state.gameplay.targetWidthMm = shift.targetWidthMm;
    state.gameplay.toleranceMm = getActiveToleranceMm();

    state.chutes.acceptFlash = 0;
    state.chutes.rejectFlash = 0;

    state.hazards.enabled = Boolean(shift.hasThreadHazards);
    state.hazards.snagCount = 0;
    state.hazards.waveTime = 0;
    state.hazards.collisionFlashTimer = 0;
    state.hazards.sparks = [];
    state.hazards.threads = buildHazardThreads(shift);
    state.hazards.obstacles = buildWorkshopObstacles(shift);
    state.effects.rings = [];
    state.effects.particles = [];
    state.effects.celebrateTimer = 0;

    state.caliper.currentWidthMm = CALIPER_CFG.defaultWidthMm;
    state.caliper.targetWidthMm = CALIPER_CFG.defaultWidthMm;
    state.caliper.dragging = false;
    state.caliper.hovered = false;
    state.caliper.measureBtnHovered = false;
    state.caliper.keysHeld.left = false;
    state.caliper.keysHeld.right = false;
    state.caliper.keysHeld.shift = false;
    state.caliper.wasInTolerance = false;
    syncCaliperToGameState(false);

    state.diverter.route = "upper";
    state.diverter.angle = -0.46;

    // Reset Phase 6 & 16 parts queue and spawn the initial incoming part promptly
    state.parts.items = [];
    state.parts.spawnCooldown = 0.35;
    state.parts.lastWidthMm = null;
    state.parts.incomingBeltStopped = false;
    state.parts.manualBrakeHeld = false;
    state.parts.brakeHovered = false;
    state.parts.feedback = null;

    syncPauseUI();
    syncStageOverlays();
    updateHUD();
  }

  function restartShift() {
    resetShiftState("active");
    state.canvas.focus();
  }

  function togglePause() {
    if (state.screen !== "playing" || state.gameplay.stage !== "active") {
      return;
    }

    state.gameplay.paused = !state.gameplay.paused;
    if (state.gameplay.paused) {
      state.caliper.dragging = false;
      state.caliper.keysHeld.left = false;
      state.caliper.keysHeld.right = false;
      state.caliper.keysHeld.shift = false;
    } else {
      state.canvas.focus();
    }

    playWorkshopSound("click");
    syncPauseUI();
  }

  function syncPauseUI() {
    const paused = state.gameplay.paused;
    state.ui.pauseOverlay.hidden = !paused;
    state.ui.btnHudPause.textContent = paused ? "Resume" : "Pause";
    state.ui.btnHudPause.setAttribute("aria-pressed", String(paused));

    if (paused) {
      const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
      state.ui.pauseSummary.textContent =
        `Level ${shift.id} (${shift.name}) \u2022 Score ${state.gameplay.score} \u2022 Time Left ${formatTime(state.gameplay.timeRemaining)}`;
    }
  }

  /**
   * Synchronizes all Phase 4 HUD elements directly from live game state.
   */
  function updateHUD() {
    if (!state.ui.hudScore) {
      return;
    }

    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const {
      score,
      timeRemaining,
      totalSupply,
      partsProcessed,
      correctCount,
      acceptedCount,
      rejectedCount,
      collisionCount,
    } = state.gameplay;
    const supplyRemaining = Math.max(0, totalSupply - partsProcessed);
    const accuracy =
      partsProcessed > 0 ? Math.round((correctCount / partsProcessed) * 100) : 0;
    const targetPct = Math.min(
      100,
      Math.round((acceptedCount / shift.targetQuota) * 100)
    );
    const targetMet = acceptedCount >= shift.targetQuota;

    state.ui.hudLevelNumber.textContent = `LEVEL ${shift.id}`;
    state.ui.hudLevelName.textContent = shift.name;
    state.ui.hudScore.textContent = String(score);
    const formattedTime = formatTime(timeRemaining);
    if (state.ui.hudTimer.textContent !== formattedTime) {
      state.ui.hudTimer.textContent = formattedTime;
    }
    state.ui.hudTimer.classList.toggle("is-low", timeRemaining <= 15);
    state.ui.hudAccuracy.textContent = `${accuracy}%`;
    state.ui.hudSupply.textContent = `${supplyRemaining} / ${totalSupply}`;
    state.ui.hudSupply.classList.toggle("is-low", supplyRemaining > 0 && supplyRemaining <= 3);
    state.ui.hudSupply.classList.toggle("is-empty", supplyRemaining === 0);
    state.ui.hudProcessed.textContent = String(partsProcessed);
    state.ui.hudAccepted.textContent = String(acceptedCount);
    state.ui.hudRejected.textContent = String(rejectedCount);
    if (state.ui.hudCollisions) {
      state.ui.hudCollisions.textContent = String(collisionCount);
      state.ui.hudCollisions.classList.toggle("is-nonzero", collisionCount > 0);
    }
    state.ui.hudTargetText.textContent = `${acceptedCount} / ${shift.targetQuota} (${shift.requiredAccuracy}%)`;
    state.ui.hudTargetText.classList.toggle("is-met", targetMet);
    state.ui.hudTargetBar.style.width = `${targetPct}%`;
    state.ui.hudTargetBar.classList.toggle("is-met", targetMet);
    state.ui.hudTargetBarWrap.setAttribute("aria-valuenow", String(targetPct));
  }

  /**
   * Phase 10: Evaluates Level 1 accuracy (>= 80%) and opens Victory or Retry.
   */
  function completeLevel(reason) {
    if (state.gameplay.stage === "complete") {
      return;
    }

    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const {
      score,
      partsProcessed,
      correctCount,
      acceptedCount,
      rejectedCount,
      collisionCount,
      totalSupply,
    } = state.gameplay;
    const accuracy =
      partsProcessed > 0 ? Math.round((correctCount / partsProcessed) * 100) : 0;
    const victory =
      reason === "finished" &&
      partsProcessed >= totalSupply &&
      accuracy >= shift.requiredAccuracy;

    state.gameplay.stage = "complete";
    state.gameplay.paused = false;
    state.caliper.dragging = false;
    state.caliper.keysHeld.left = false;
    state.caliper.keysHeld.right = false;
    state.caliper.keysHeld.shift = false;

    const progressOutcome = recordProgressOnLevelEnd(
      shift.id,
      score,
      accuracy,
      partsProcessed,
      victory
    );
    const hasNextLevel =
      Boolean(victory) &&
      shift.id < MAX_LEVEL &&
      isLevelUnlocked(shift.id + 1);

    const isMasterVictory = Boolean(victory && shift.isMasterChallenge);
    state.ui.resultCard.classList.toggle("is-victory", victory);
    state.ui.resultCard.classList.toggle("is-master-victory", isMasterVictory);
    state.ui.resultCard.classList.toggle("is-retry", !victory);
    if (state.ui.resultMasterSeal) {
      state.ui.resultMasterSeal.hidden = !isMasterVictory;
    }

    if (state.ui.btnResultNext) {
      state.ui.btnResultNext.hidden = !hasNextLevel;
      if (hasNextLevel) {
        const nextShift = LEVEL_SHIFTS[shift.id + 1];
        state.ui.btnResultNext.textContent = nextShift
          ? `Next Level: Level ${nextShift.id}`
          : "Next Level";
      }
      state.ui.btnResultNext.classList.toggle("menu-btn-primary", hasNextLevel);
    }
    state.ui.btnResultRetry.classList.toggle("menu-btn-primary", !hasNextLevel);

    if (victory) {
      const unlockNote = progressOutcome.unlockedNextLevel
        ? ` Level ${progressOutcome.unlockedNextLevel} (${LEVEL_SHIFTS[progressOutcome.unlockedNextLevel].name}) is now unlocked!`
        : "";
      if (isMasterVictory) {
        state.ui.resultBadge.textContent =
          "\u2605 MASTER WEAVER VICTORY \u2022 ALL 5 LEVELS CONQUERED \u2605";
        state.ui.resultHeading.textContent = "Master Weaver Crowned!";
        state.ui.resultMessage.textContent =
          `Grand mastery! You conquered all ${totalSupply} expert weave parts across every warp hazard at ${accuracy}% accuracy (${acceptedCount} accepted, required: ${shift.requiredAccuracy}%).`;
        state.ui.btnResultRetry.textContent = "Replay Challenge";
        playWorkshopSound("masterVictory");
      } else {
        state.ui.resultBadge.textContent = `${shift.tag} COMPLETE \u2022 VICTORY!`;
        state.ui.resultHeading.textContent = `${shift.name} Passed`;
        state.ui.resultMessage.textContent =
          `Splendid weaving! You processed all ${totalSupply} parts with ${accuracy}% accuracy (required: ${shift.requiredAccuracy}%).${unlockNote}`;
        state.ui.btnResultRetry.textContent = "Play Again";
        playWorkshopSound("victory");
      }
      state.effects.celebrateTimer = isMasterVictory ? 3.2 : 2.0;
      emitPulseRing(CALIPER_CFG.centerX, CALIPER_CFG.centerY, "#ffe394", 95);
      emitParticles(CALIPER_CFG.centerX, CALIPER_CFG.centerY, "#ffe394", 16, "VICTORY!");
    } else {
      state.ui.resultBadge.textContent =
        reason === "timeout"
          ? `${shift.tag} \u2022 TIME EXPIRED`
          : `${shift.tag} \u2022 RETRY NEEDED`;
      state.ui.resultHeading.textContent =
        reason === "timeout"
          ? "Shift Time Ended"
          : `Accuracy Below ${shift.requiredAccuracy}%`;
      state.ui.resultMessage.textContent =
        reason === "timeout"
          ? `Time ran out with ${partsProcessed} of ${totalSupply} parts processed (${accuracy}% accuracy). Retry to complete all ${totalSupply} parts at ${shift.requiredAccuracy}%+ accuracy.`
          : `You reached ${accuracy}% accuracy (${acceptedCount} of ${totalSupply} accepted). Reach at least ${shift.requiredAccuracy}% accuracy to pass ${shift.name}.`;
      state.ui.btnResultRetry.textContent = `Retry Level ${shift.id}`;
      playWorkshopSound("levelFail");
    }

    state.ui.resultScore.textContent = String(score);
    state.ui.resultAccuracy.textContent = `${accuracy}%`;
    state.ui.resultAccepted.textContent = `${acceptedCount} / ${totalSupply}`;
    state.ui.resultRejected.textContent = String(rejectedCount);
    if (state.ui.resultCollisions) {
      state.ui.resultCollisions.textContent = String(collisionCount);
    }

    syncPauseUI();
    syncStageOverlays();
  }

  function formatTime(seconds) {
    const clamped = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function toggleSound() {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    state.musicState.userInteracted = true;
    syncSettingsUI();

    if (state.audioCtx) {
      try {
        if (state.settings.soundEnabled && state.audioCtx.state === "suspended") {
          state.audioCtx.resume();
        } else if (!state.settings.soundEnabled && state.audioCtx.state === "running") {
          state.audioCtx.suspend();
        }
      } catch (_) {
        // Ignore browser audio state transitions
      }
    }

    if (state.settings.soundEnabled) {
      playWorkshopSound("click");
    }
  }

  function syncSettingsUI() {
    const soundOn = state.settings.soundEnabled;
    const highAtmos = state.settings.highAtmosphere;
    const hintsOn = state.settings.showHints;

    state.ui.soundToggleLabel.textContent = soundOn ? "Sound: ON" : "Sound: OFF";
    state.ui.btnSoundToggle.setAttribute("aria-pressed", String(soundOn));
    state.ui.btnSoundToggle.classList.toggle("is-muted", !soundOn);

    state.ui.btnHudSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF";
    state.ui.btnHudSound.setAttribute("aria-pressed", String(soundOn));

    state.ui.settingSoundBtn.textContent = soundOn ? "ON" : "OFF";
    state.ui.settingSoundBtn.classList.toggle("is-on", soundOn);
    state.ui.settingSoundBtn.setAttribute("aria-pressed", String(soundOn));

    state.ui.settingAtmosphereBtn.textContent = highAtmos ? "HIGH" : "LOW";
    state.ui.settingAtmosphereBtn.classList.toggle("is-on", highAtmos);
    state.ui.settingAtmosphereBtn.setAttribute("aria-pressed", String(highAtmos));

    state.ui.settingHintsBtn.textContent = hintsOn ? "ON" : "OFF";
    state.ui.settingHintsBtn.classList.toggle("is-on", hintsOn);
    state.ui.settingHintsBtn.setAttribute("aria-pressed", String(hintsOn));

    if (state.ui.settingTolValue) {
      state.ui.settingTolValue.textContent =
        state.settings.toleranceOverrideMm === null
          ? `AUTO (\u00b1${getActiveToleranceMm().toFixed(1)})`
          : `\u00b1${state.settings.toleranceOverrideMm.toFixed(1)} mm`;
    }

    state.ui.controlsHint.hidden = !hintsOn;
  }

  // --------------------------------------------------------------------------
  // Phase 17: Web Audio SFX, Workshop Background Music & Effect Helpers
  // --------------------------------------------------------------------------

  const WORKSHOP_MELODY = [
    293.66, 0, 349.23, 440.0,
    392.0, 0, 329.63, 293.66,
    261.63, 0, 329.63, 392.0,
    349.23, 329.63, 293.66, 220.0,
  ];

  function ensureAudioContext(fromGesture = false) {
    if (fromGesture) {
      state.musicState.userInteracted = true;
    }
    if (!state.settings.soundEnabled || !state.musicState.userInteracted) {
      return null;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }

    try {
      if (!state.audioCtx) {
        state.audioCtx = new AudioContextClass();
      }
      if (state.audioCtx.state === "suspended") {
        state.audioCtx.resume();
      }
      return state.audioCtx;
    } catch (_) {
      return null;
    }
  }

  function unlockWorkshopAudio() {
    ensureAudioContext(true);
  }

  function scheduleTone(ctx, freqStart, freqEnd, delay, duration, type, volume) {
    const startAt = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), startAt);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startAt + duration);
    }

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(volume, startAt + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  }

  /**
   * Advances gentle procedural workshop harp/loom music only after user interaction.
   */
  function tickWorkshopMusic(dt) {
    if (
      !state.settings.soundEnabled ||
      !state.musicState.userInteracted ||
      document.hidden
    ) {
      return;
    }

    const ctx = ensureAudioContext(false);
    if (!ctx || ctx.state !== "running") {
      return;
    }

    state.musicState.timer += dt;
    const stepInterval = 0.32;
    if (state.musicState.timer < stepInterval) {
      return;
    }
    state.musicState.timer -= stepInterval;

    const stepIdx = state.musicState.step % WORKSHOP_MELODY.length;
    const noteHz = WORKSHOP_MELODY[stepIdx];
    const inGameplay = state.screen === "playing" && !state.gameplay.paused;
    const melodyVol = inGameplay ? 0.024 : 0.016;

    if (noteHz > 0) {
      scheduleTone(ctx, noteHz, noteHz * 0.996, 0, 0.24, "triangle", melodyVol);
    }
    // Subtle wooden loom shuttle beat every 4 steps
    if (stepIdx % 4 === 0) {
      const bassHz = stepIdx % 8 === 0 ? 146.83 : 110.0;
      scheduleTone(ctx, bassHz, bassHz * 0.92, 0, 0.22, "sine", melodyVol * 0.85);
    }

    state.musicState.step = (state.musicState.step + 1) % WORKSHOP_MELODY.length;
  }

  /**
   * Synthesizes crisp mechanical & musical Web Audio feedback without external files.
   */
  function playWorkshopSound(kind) {
    const ctx = ensureAudioContext(true);
    if (!ctx) {
      return;
    }

    try {
      if (kind === "start") {
        scheduleTone(ctx, 260, 520, 0, 0.17, "triangle", 0.08);
      } else if (kind === "partEnter") {
        scheduleTone(ctx, 210, 290, 0, 0.09, "triangle", 0.045);
      } else if (kind === "pass") {
        scheduleTone(ctx, 440, 440, 0, 0.12, "triangle", 0.075);
        scheduleTone(ctx, 659.25, 659.25, 0.055, 0.18, "triangle", 0.07);
      } else if (kind === "fail") {
        scheduleTone(ctx, 245, 165, 0, 0.14, "sawtooth", 0.045);
        scheduleTone(ctx, 185, 125, 0.07, 0.15, "triangle", 0.055);
      } else if (kind === "acceptChute") {
        scheduleTone(ctx, 587.33, 880, 0, 0.19, "triangle", 0.075);
      } else if (kind === "rejectChute") {
        scheduleTone(ctx, 155, 84, 0, 0.14, "triangle", 0.065);
      } else if (kind === "victory" || kind === "masterVictory") {
        const notes =
          kind === "masterVictory"
            ? [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66]
            : [392.0, 493.88, 587.33, 783.99];
        notes.forEach((hz, idx) => {
          scheduleTone(ctx, hz, hz, idx * 0.075, 0.24, "triangle", 0.075);
        });
      } else if (kind === "levelFail") {
        [329.63, 293.66, 220.0].forEach((hz, idx) => {
          scheduleTone(ctx, hz, hz * 0.96, idx * 0.1, 0.2, "triangle", 0.06);
        });
      } else if (kind === "collision") {
        scheduleTone(ctx, 165, 62, 0, 0.17, "sawtooth", 0.08);
      } else if (kind === "latch") {
        scheduleTone(ctx, 190, 115, 0, 0.085, "square", 0.045);
      } else {
        scheduleTone(ctx, 430, 300, 0, 0.055, "triangle", 0.055);
      }
    } catch (_) {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  /**
   * Emits a lightweight expanding pulse ring effect on the workshop canvas.
   */
  function emitPulseRing(x, y, color, maxRadius = 56) {
    if (state.effects.rings.length >= 16) {
      state.effects.rings.shift();
    }
    state.effects.rings.push({
      x,
      y,
      color,
      radius: 8,
      maxRadius,
      life: 0.48,
      maxLife: 0.48,
    });
  }

  /**
   * Emits lightweight particles & optional floating label badge (capped for 60fps).
   */
  function emitParticles(x, y, color, count, label = null) {
    for (let i = 0; i < count; i++) {
      if (state.effects.particles.length >= 48) {
        state.effects.particles.shift();
      }
      const angle = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.4;
      const speed = 36 + Math.random() * 68;
      state.effects.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        radius: 2 + Math.random() * 2.2,
        color,
        life: 0.52 + Math.random() * 0.25,
        maxLife: 0.72,
        text: i === 0 ? label : null,
      });
    }
  }

  function updateEffects(dt) {
    for (const ring of state.effects.rings) {
      ring.life -= dt;
      const t = 1 - Math.max(0, ring.life / ring.maxLife);
      ring.radius = 8 + (ring.maxRadius - 8) * t;
    }
    state.effects.rings = state.effects.rings.filter((r) => r.life > 0);

    for (const pt of state.effects.particles) {
      pt.life -= dt;
      pt.vy += 90 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    state.effects.particles = state.effects.particles.filter((p) => p.life > 0);

    if (state.effects.celebrateTimer > 0) {
      state.effects.celebrateTimer = Math.max(0, state.effects.celebrateTimer - dt);
      if (Math.random() < dt * 8) {
        const cx = 180 + Math.random() * 840;
        const cy = 180 + Math.random() * 240;
        emitParticles(cx, cy, Math.random() < 0.5 ? "#ffe394" : "#70e292", 3);
      }
    }
  }

  /**
   * Binds pointer, wheel, and keyboard controls so the caliper & diverter are
   * immediately responsive at this stage.
   * @param {HTMLCanvasElement} canvas
   */
  function bindInputEvents(canvas) {
    window.addEventListener("pointerdown", unlockWorkshopAudio, { passive: true });
    window.addEventListener("keydown", unlockWorkshopAudio, { passive: true });
    canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearHeldMovementKeys);
  }

  /**
   * Maps client pointer coordinates into 1200x700 Canvas space.
   * @param {PointerEvent|WheelEvent} event
   * @returns {{x: number, y: number}}
   */
  function getCanvasCoords(event) {
    const rect = state.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  function getAdjustableJawX(widthMm = state.caliper.currentWidthMm) {
    return CALIPER_CFG.fixedJawX + widthMm * CALIPER_CFG.pxPerMm;
  }

  function setCaliperTargetWidthMm(nextMm) {
    state.caliper.targetWidthMm = clamp(
      nextMm,
      CALIPER_CFG.minWidthMm,
      CALIPER_CFG.maxWidthMm
    );
  }

  function syncCaliperToGameState(allowSound = true) {
    const measured = Math.round(state.caliper.currentWidthMm * 10) / 10;
    const target = state.gameplay.targetWidthMm;
    const toleranceMm = getActiveToleranceMm();
    const diffMm = Math.round((measured - target) * 10) / 10;
    const absDiffMm = Math.round(Math.abs(diffMm) * 10) / 10;
    const within = absDiffMm <= toleranceMm;

    state.gameplay.measuredWidthMm = measured;
    state.gameplay.toleranceMm = toleranceMm;
    state.gameplay.diffMm = diffMm;
    state.gameplay.absDiffMm = absDiffMm;
    state.gameplay.inTolerance = within;

    if (allowSound && within && !state.caliper.wasInTolerance) {
      playWorkshopSound("start");
    }
    state.caliper.wasInTolerance = within;
  }

  function handlePointerDown(event) {
    if (
      event.button !== 0 ||
      state.screen !== "playing" ||
      state.gameplay.stage !== "active" ||
      state.gameplay.paused
    ) {
      return;
    }

    state.canvas.focus();
    const pt = getCanvasCoords(event);

    const measuringPart = getMeasuringPart();
    if (measuringPart && isMeasureButtonHit(pt.x, pt.y)) {
      evaluateMeasurementDetection(measuringPart);
      return;
    }

    if (isAdjustableJawHit(pt.x, pt.y)) {
      state.caliper.dragging = true;
      state.caliper.dragGrabOffsetPx = pt.x - getAdjustableJawX(state.caliper.targetWidthMm);
      state.canvas.setPointerCapture(event.pointerId);
      state.canvas.style.cursor = "grabbing";
      playWorkshopSound("click");
      return;
    }

    // Allow clicking directly along the caliper beam to slide the jaw there smoothly
    if (isCaliperRailHit(pt.x, pt.y)) {
      const targetMm = (pt.x - CALIPER_CFG.fixedJawX) / CALIPER_CFG.pxPerMm;
      setCaliperTargetWidthMm(targetMm);
      state.caliper.dragging = true;
      state.caliper.dragGrabOffsetPx = 0;
      state.canvas.setPointerCapture(event.pointerId);
      playWorkshopSound("click");
      return;
    }

    if (isDiverterHit(pt.x, pt.y)) {
      toggleDiverterRoute();
      return;
    }

    if (isFeedBrakeHit(pt.x, pt.y)) {
      toggleFeedBrake();
    }
  }

  function handlePointerMove(event) {
    if (
      state.screen !== "playing" ||
      state.gameplay.stage !== "active" ||
      state.gameplay.paused
    ) {
      return;
    }

    const pt = getCanvasCoords(event);

    if (state.caliper.dragging) {
      const targetX = pt.x - state.caliper.dragGrabOffsetPx;
      const targetMm = (targetX - CALIPER_CFG.fixedJawX) / CALIPER_CFG.pxPerMm;
      setCaliperTargetWidthMm(targetMm);
      state.canvas.style.cursor = "grabbing";
      return;
    }

    state.caliper.hovered = isAdjustableJawHit(pt.x, pt.y);
    state.caliper.measureBtnHovered =
      Boolean(getMeasuringPart()) && isMeasureButtonHit(pt.x, pt.y);
    state.diverter.hovered = isDiverterHit(pt.x, pt.y);
    state.parts.brakeHovered = isFeedBrakeHit(pt.x, pt.y);

    if (state.caliper.hovered) {
      state.canvas.style.cursor = "ew-resize";
    } else if (
      state.caliper.measureBtnHovered ||
      isCaliperRailHit(pt.x, pt.y) ||
      state.diverter.hovered ||
      state.parts.brakeHovered
    ) {
      state.canvas.style.cursor = "pointer";
    } else {
      state.canvas.style.cursor = "default";
    }
  }

  function handlePointerUp(event) {
    if (state.caliper.dragging) {
      state.caliper.dragging = false;
      if (state.canvas.hasPointerCapture(event.pointerId)) {
        state.canvas.releasePointerCapture(event.pointerId);
      }
      state.canvas.style.cursor = state.caliper.hovered ? "ew-resize" : "default";
    }
  }

  function handleWheel(event) {
    if (
      state.screen !== "playing" ||
      state.gameplay.stage !== "active" ||
      state.gameplay.paused
    ) {
      return;
    }

    event.preventDefault();
    const stepMm = event.deltaY < 0 ? 2 : -2;
    setCaliperTargetWidthMm(state.caliper.targetWidthMm + stepMm);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      if (state.screen === "menu" && state.activeModal === "resetConfirm") {
        playWorkshopSound("click");
        closeResetConfirmModal();
      } else if (state.screen === "menu" && state.activeModal) {
        playWorkshopSound("click");
        closeModals();
      } else if (state.screen === "playing") {
        playWorkshopSound("click");
        setScreen("menu");
      }
      return;
    }

    if (state.screen !== "playing") {
      return;
    }

    if (event.key === "p" || event.key === "P") {
      event.preventDefault();
      togglePause();
      return;
    }

    if (state.gameplay.stage !== "active" || state.gameplay.paused) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
      event.preventDefault();
      state.caliper.keysHeld.shift = Boolean(event.shiftKey);
      if (!state.caliper.keysHeld.left) {
        const stepMm = event.shiftKey ? 0.5 : 1;
        setCaliperTargetWidthMm(state.caliper.targetWidthMm - stepMm);
      }
      state.caliper.keysHeld.left = true;
    } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
      event.preventDefault();
      state.caliper.keysHeld.shift = Boolean(event.shiftKey);
      if (!state.caliper.keysHeld.right) {
        const stepMm = event.shiftKey ? 0.5 : 1;
        setCaliperTargetWidthMm(state.caliper.targetWidthMm + stepMm);
      }
      state.caliper.keysHeld.right = true;
    } else if (event.key === "Shift") {
      state.caliper.keysHeld.shift = true;
    } else if (event.key === " ") {
      event.preventDefault();
      toggleDiverterRoute();
    } else if (event.key === "b" || event.key === "B") {
      event.preventDefault();
      toggleFeedBrake();
    } else if (event.key === "Enter") {
      const measuring = getMeasuringPart();
      if (measuring) {
        event.preventDefault();
        evaluateMeasurementDetection(measuring);
      }
    }
  }

  function handleKeyUp(event) {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
      state.caliper.keysHeld.left = false;
    } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
      state.caliper.keysHeld.right = false;
    } else if (event.key === "Shift") {
      state.caliper.keysHeld.shift = false;
    }
  }

  function clearHeldMovementKeys() {
    state.caliper.keysHeld.left = false;
    state.caliper.keysHeld.right = false;
    state.caliper.keysHeld.shift = false;
  }

  function isAdjustableJawHit(px, py) {
    const jawX = getAdjustableJawX();
    const nodeHit = Math.hypot(px - jawX, py - CALIPER_CFG.nodeY) <= CALIPER_CFG.nodeRadius + 8;
    const jawBladeHit =
      px >= jawX - 10 &&
      px <= jawX + 26 &&
      py >= CALIPER_CFG.nodeY &&
      py <= 432;
    return nodeHit || jawBladeHit;
  }

  function isCaliperRailHit(px, py) {
    const minX = CALIPER_CFG.fixedJawX + CALIPER_CFG.minWidthMm * CALIPER_CFG.pxPerMm - 8;
    const maxX = CALIPER_CFG.fixedJawX + CALIPER_CFG.maxWidthMm * CALIPER_CFG.pxPerMm + 8;
    return px >= minX && px <= maxX && py >= 262 && py <= 354;
  }

  function isMeasureButtonHit(px, py) {
    return (
      px >= MEASURE_BTN_CFG.x &&
      px <= MEASURE_BTN_CFG.x + MEASURE_BTN_CFG.w &&
      py >= MEASURE_BTN_CFG.y &&
      py <= MEASURE_BTN_CFG.y + MEASURE_BTN_CFG.h
    );
  }

  function isDiverterHit(px, py) {
    return (
      Math.hypot(px - DIVERTER_CFG.x, py - DIVERTER_CFG.y) <=
      DIVERTER_CFG.hitRadius
    );
  }

  function toggleDiverterRoute() {
    state.diverter.route =
      state.diverter.route === "upper" ? "lower" : "upper";
    playWorkshopSound("latch");
  }

  function isFeedBrakeHit(px, py) {
    return (
      px >= FEED_BRAKE_CFG.x &&
      px <= FEED_BRAKE_CFG.x + FEED_BRAKE_CFG.w &&
      py >= FEED_BRAKE_CFG.y &&
      py <= FEED_BRAKE_CFG.y + FEED_BRAKE_CFG.h
    );
  }

  function toggleFeedBrake() {
    state.parts.manualBrakeHeld = !state.parts.manualBrakeHeld;
    playWorkshopSound("click");
  }

  // --------------------------------------------------------------------------
  // Ambient Particles & Core Game Loop
  // --------------------------------------------------------------------------

  function createDustMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * CANVAS_WIDTH,
        y: 65 + Math.random() * (CANVAS_HEIGHT - 150),
        radius: 1 + Math.random() * 2.1,
        speedX: 4 + Math.random() * 11,
        speedY: -2.5 + Math.random() * 5,
        alpha: 0.12 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return motes;
  }

  /**
   * Main requestAnimationFrame loop.
   * @param {number} timestamp
   */
  function gameLoop(timestamp) {
    if (state.lastTimestamp === 0) {
      state.lastTimestamp = timestamp;
    }

    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.05);
    state.lastTimestamp = timestamp;

    update(dt);
    render(state.ctx);

    window.requestAnimationFrame(gameLoop);
  }

  /**
   * Updates environmental motion (belts, gears, diverter easing, dust motes).
   * @param {number} dt - Delta time in seconds
   */
  function update(dt) {
    if (state.screen === "playing" && state.gameplay.paused) {
      return;
    }

    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const progressRatio =
      state.gameplay.totalSupply > 0
        ? clamp(state.gameplay.partsProcessed / state.gameplay.totalSupply, 0, 1)
        : 0;
    const speedFactor =
      shift.speedMultiplier +
      (shift.progressiveDifficulty ? progressRatio * (shift.maxSpeedBoost || 0) : 0);
    const isPlayingActive =
      state.screen === "playing" && state.gameplay.stage === "active";

    if (isPlayingActive && state.gameplay.timeRemaining > 0) {
      state.gameplay.timeRemaining = Math.max(
        0,
        state.gameplay.timeRemaining - dt
      );
      updateHUD();
      if (
        state.gameplay.timeRemaining === 0 &&
        state.gameplay.partsProcessed < state.gameplay.totalSupply
      ) {
        completeLevel("timeout");
        return;
      }
    }

    // Apply continuous keyboard jaw movement (Left/Right Arrows) with smooth easing
    if (isPlayingActive) {
      const moveDir =
        (state.caliper.keysHeld.right ? 1 : 0) -
        (state.caliper.keysHeld.left ? 1 : 0);
      if (moveDir !== 0) {
        const rateMult = state.caliper.keysHeld.shift ? 0.32 : 1.0;
        setCaliperTargetWidthMm(
          state.caliper.targetWidthMm +
            moveDir * CALIPER_CFG.keyboardSpeedMmPerSec * rateMult * dt
        );
      }

      const blend = 1 - Math.exp(-CALIPER_CFG.smoothingSpeed * dt);
      state.caliper.currentWidthMm +=
        (state.caliper.targetWidthMm - state.caliper.currentWidthMm) * blend;
      if (Math.abs(state.caliper.targetWidthMm - state.caliper.currentWidthMm) < 0.02) {
        state.caliper.currentWidthMm = state.caliper.targetWidthMm;
      }
      syncCaliperToGameState(true);
    }

    state.elapsedTime += dt;
    tickWorkshopMusic(dt);
    updateEffects(dt);
    state.beltOffset = (state.beltOffset + BELT_SPEED * speedFactor * dt) % 32;
    state.gearAngle = (state.gearAngle + dt * 0.85 * speedFactor) % (Math.PI * 2);

    // Phase 6, 10 & 11: Update parts & moving warp thread hazards during active play
    if (isPlayingActive) {
      updateHazards(dt);
      updateParts(dt, speedFactor);

      const allProcessed =
        state.gameplay.partsProcessed >= state.gameplay.totalSupply;
      const anyExitingOrColliding = state.parts.items.some(
        (p) => p.phase === "exiting" || p.phase === "failed_collision"
      );
      if (allProcessed && !anyExitingOrColliding) {
        state.gameplay.completionDelayTimer += dt;
        if (state.gameplay.completionDelayTimer >= 0.45) {
          completeLevel("finished");
        }
      }
    } else {
      state.incomingBeltOffset =
        (state.incomingBeltOffset + BELT_SPEED * speedFactor * dt) % 32;
    }

    // Smooth mechanical easing for the sorting diverter blade
    const targetAngle = state.diverter.route === "upper" ? -0.46 : 0.44;
    state.diverter.angle += (targetAngle - state.diverter.angle) * Math.min(1, dt * 12);

    // Drift dust motes across warm workshop beams
    for (const mote of state.dustMotes) {
      mote.x += mote.speedX * dt;
      mote.y += (mote.speedY + Math.sin(state.elapsedTime * 1.2 + mote.phase) * 3) * dt;

      if (mote.x > CANVAS_WIDTH + 10) {
        mote.x = -10;
      }
      if (mote.y < 55) {
        mote.y = CANVAS_HEIGHT - 110;
      } else if (mote.y > CANVAS_HEIGHT - 105) {
        mote.y = 60;
      }
    }
  }

  // --------------------------------------------------------------------------
  // Phase 6: Incoming Parts Spawning, Queuing & Processing Logic
  // --------------------------------------------------------------------------

  function getMeasuringPart() {
    return state.parts.items.find((p) => p.phase === "measuring") || null;
  }

  /**
   * Generates a new workshop part if supply remains in the current shift.
   */
  function spawnIncomingPart() {
    if (state.gameplay.partsSpawned >= state.gameplay.totalSupply) {
      return;
    }

    state.gameplay.partsSpawned += 1;
    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const accents = [
      PALETTE.crimson,
      PALETTE.indigo,
      PALETTE.sage,
      PALETTE.ochre,
      PALETTE.copperMid,
    ];
    const accent = accents[Math.floor(Math.random() * accents.length)];

    let bp;
    let widthMm;
    let categoryMeta = null;

    if (shift.useCategories) {
      // Cycle/balance across Narrow, Medium, and Wide categories (Levels 3–5)
      const catIndex =
        (state.gameplay.partsSpawned - 1 + Math.floor(Math.random() * 2)) %
        PART_CATEGORIES.length;
      categoryMeta = PART_CATEGORIES[catIndex];

      const compatibleBps = PART_BLUEPRINTS.filter(
        (item) =>
          item.maxMm >= categoryMeta.minMm && item.minMm <= categoryMeta.maxMm
      );
      bp = compatibleBps[Math.floor(Math.random() * compatibleBps.length)];

      const lowMm = Math.max(categoryMeta.minMm, bp.minMm);
      const highMm = Math.min(categoryMeta.maxMm, bp.maxMm);
      if (shift.allowHalfMm) {
        const halfSteps = Math.max(0, Math.round((highMm - lowMm) * 2));
        widthMm = lowMm + Math.floor(Math.random() * (halfSteps + 1)) * 0.5;
        if (widthMm === state.parts.lastWidthMm && halfSteps > 0) {
          widthMm = widthMm + 0.5 <= highMm ? widthMm + 0.5 : widthMm - 0.5;
        }
      } else {
        widthMm = lowMm + Math.floor(Math.random() * (highMm - lowMm + 1));
        if (widthMm === state.parts.lastWidthMm && highMm > lowMm) {
          widthMm = widthMm + 1 <= highMm ? widthMm + 1 : widthMm - 1;
        }
      }
    } else {
      bp = PART_BLUEPRINTS[Math.floor(Math.random() * PART_BLUEPRINTS.length)];
      const validWidths = (shift.beginnerWidths || []).filter(
        (w) => w >= bp.minMm && w <= bp.maxMm
      );
      widthMm = validWidths.length
        ? validWidths[Math.floor(Math.random() * validWidths.length)]
        : bp.minMm + Math.floor(Math.random() * (bp.maxMm - bp.minMm + 1));

      if (widthMm === state.parts.lastWidthMm && validWidths.length > 1) {
        const idx = validWidths.indexOf(widthMm);
        widthMm = validWidths[(idx + 1) % validWidths.length];
      }
    }
    state.parts.lastWidthMm = widthMm;

    const catScale = shift.categoryToleranceScale || 1.0;
    const minTolFloor = shift.minCategoryToleranceMm || 1.0;
    const resolvedCategoryTol = categoryMeta
      ? Math.max(minTolFloor, Math.round(categoryMeta.toleranceMm * catScale * 10) / 10)
      : null;

    const widthPx = widthMm * CALIPER_CFG.pxPerMm;
    state.parts.items.push({
      id: state.parts.nextId++,
      type: bp.type,
      name: bp.name,
      categoryLabel: categoryMeta ? categoryMeta.label : null,
      categoryShort: categoryMeta ? categoryMeta.shortTag : null,
      categoryToleranceMm: resolvedCategoryTol,
      categoryColor: categoryMeta ? categoryMeta.badgeColor : null,
      widthMm,
      widthPx,
      heightPx: bp.heightPx,
      accent,
      leftX: PARTS_CFG.spawnLeftX - widthPx,
      y: CALIPER_CFG.centerY,
      phase: "incoming", // "incoming" | "measuring" | "exiting" | "failed_collision"
      exitRoute: "upper",
      wasAccepted: false,
      hitHazard: false,
      collided: false,
      collisionCounted: false,
      collisionReason: null,
      collisionTimer: 0,
      imminentHazard: false,
      vx: 0,
      vy: 0,
      rotation: 0,
      enteredChute: false,
      processed: false,
      lockTimer: 0,
      alpha: 1,
    });

    if (state.screen === "playing" && state.gameplay.stage === "active") {
      playWorkshopSound("partEnter");
    }
  }

  /**
   * Phase 11, 13 & 16: Builds moving warp thread hazards across exit and
   * incoming lanes whenever the shift enables warp hazards.
   */
  function buildHazardThreads(shift) {
    if (!shift.hasThreadHazards) {
      return [];
    }

    const incomingThread = {
      id: 0,
      x: 414,
      lane: "incoming",
      pattern: "sine",
      topAnchorY: 312,
      botAnchorY: 454,
      minY: 320,
      maxY: 386,
      dangerMinY: 354,
      dangerMaxY: 416,
      speed: shift.useEmergencyThreads ? 1.28 : 1.16,
      phase: 1.2,
      hazardY: 320,
      isDangerous: false,
      isApproaching: false,
      nearbyPart: false,
      label: "INCOMING WARP",
    };

    if (shift.useEmergencyThreads) {
      return [
        incomingThread,
        {
          id: 1,
          x: 788,
          lane: "upper",
          pattern: "sine",
          topAnchorY: 212,
          botAnchorY: 336,
          minY: 220,
          maxY: 304,
          dangerMinY: 268,
          dangerMaxY: 316,
          speed: 1.5,
          phase: 0,
          hazardY: 220,
          isDangerous: false,
          isApproaching: false,
          nearbyPart: false,
          label: "UPPER SINE WARP",
        },
        {
          id: 2,
          x: 966,
          lane: "upper",
          pattern: "triangle",
          topAnchorY: 212,
          botAnchorY: 336,
          minY: 220,
          maxY: 304,
          dangerMinY: 268,
          dangerMaxY: 316,
          speed: 1.5,
          phase: 4.1,
          hazardY: 220,
          isDangerous: false,
          isApproaching: false,
          nearbyPart: false,
          label: "UPPER TRIANGLE WARP",
        },
        {
          id: 3,
          x: 782,
          lane: "lower",
          pattern: "pulse",
          topAnchorY: 426,
          botAnchorY: 554,
          minY: 462,
          maxY: 544,
          dangerMinY: 454,
          dangerMaxY: 502,
          speed: 1.45,
          phase: 0.8,
          hazardY: 544,
          isDangerous: false,
          isApproaching: false,
          nearbyPart: false,
          label: "LOWER PULSE WARP",
        },
        {
          id: 4,
          x: 860,
          lane: "lower",
          pattern: "bounce",
          topAnchorY: 426,
          botAnchorY: 554,
          minY: 462,
          maxY: 544,
          dangerMinY: 454,
          dangerMaxY: 502,
          speed: 1.38,
          phase: 0.4,
          hazardY: 544,
          isDangerous: false,
          isApproaching: false,
          nearbyPart: false,
          label: "LOWER BOUNCE WARP",
        },
      ];
    }

    return [
      incomingThread,
      {
        id: 1,
        x: 792,
        lane: "upper",
        pattern: "sine",
        topAnchorY: 212,
        botAnchorY: 336,
        minY: 222,
        maxY: 304,
        dangerMinY: 268,
        dangerMaxY: 316,
        speed: 1.45,
        phase: 0,
        hazardY: 222,
        isDangerous: false,
        isApproaching: false,
        nearbyPart: false,
        label: "UPPER WARP",
      },
      {
        id: 2,
        x: 854,
        lane: "lower",
        pattern: "sine",
        topAnchorY: 426,
        botAnchorY: 554,
        minY: 462,
        maxY: 544,
        dangerMinY: 454,
        dangerMaxY: 502,
        speed: 1.32,
        phase: 2.2,
        hazardY: 544,
        isDangerous: false,
        isApproaching: false,
        nearbyPart: false,
        label: "LOWER WARP",
      },
    ];
  }

  /**
   * Phase 16: Builds consistent physical workshop obstacles across all 5 levels
   * plus oscillating weft tension presses on hazard-enabled shifts.
   */
  function buildWorkshopObstacles(shift) {
    const obstacles = [
      {
        id: "obs_diverter",
        kind: "diverter_baffle",
        lane: "diverter",
        x: 722,
        width: 24,
        label: "DIVERTER GATE",
        penalty: 50,
        isDangerous: false,
        isApproaching: false,
        nearbyPart: false,
        blockedRoute: null,
      },
      {
        id: "obs_divider",
        kind: "chute_divider",
        lane: "divider",
        x: 882,
        y: 334,
        width: 20,
        height: 100,
        label: "CHUTE PILLAR",
        penalty: 50,
        isDangerous: true,
        isApproaching: false,
        nearbyPart: false,
      },
    ];

    if (shift.hasThreadHazards) {
      obstacles.push({
        id: "obs_press",
        kind: "loom_press",
        lane: "upper",
        x: 874,
        width: 26,
        height: 28,
        topAnchorY: 214,
        botAnchorY: 324,
        minY: 224,
        maxY: 290,
        dangerMinY: 266,
        dangerMaxY: 316,
        pattern: "pulse",
        speed: shift.useEmergencyThreads ? 1.24 : 1.08,
        phase: 2.3,
        currentY: 224,
        label: "WEFT PRESS",
        penalty: 60,
        isDangerous: false,
        isApproaching: false,
        nearbyPart: false,
      });
    }

    return obstacles;
  }

  function computeThreadWave(pattern, time, speed, phase) {
    const arg = time * speed + phase;
    if (pattern === "triangle") {
      const cyc = ((arg / (Math.PI * 2)) % 1 + 1) % 1;
      return cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
    }
    if (pattern === "pulse") {
      return Math.pow(Math.max(0, Math.sin(arg)), 1.75);
    }
    if (pattern === "bounce") {
      return Math.abs(Math.sin(arg * 0.65));
    }
    return (Math.sin(arg) + 1) * 0.5;
  }

  function boxesIntersect(a, b) {
    return (
      a.left <= b.right &&
      a.right >= b.left &&
      a.top <= b.bottom &&
      a.bottom >= b.top
    );
  }

  function getPartHitbox(part) {
    return {
      left: part.leftX,
      right: part.leftX + part.widthPx,
      top: part.y - part.heightPx / 2,
      bottom: part.y + part.heightPx / 2,
    };
  }

  function getThreadHitbox(thread) {
    return {
      left: thread.x - 9,
      right: thread.x + 9,
      top: thread.hazardY - 15,
      bottom: thread.hazardY + 15,
    };
  }

  function getObstacleHitbox(obs, part) {
    if (obs.kind === "loom_press") {
      return {
        left: obs.x - obs.width / 2,
        right: obs.x + obs.width / 2,
        top: obs.currentY - obs.height / 2,
        bottom: obs.currentY + obs.height / 2,
      };
    }
    if (obs.kind === "chute_divider") {
      return {
        left: obs.x,
        right: obs.x + obs.width,
        top: obs.y,
        bottom: obs.y + obs.height,
      };
    }
    if (obs.kind === "diverter_baffle" && part) {
      return {
        left: obs.x,
        right: obs.x + obs.width,
        top: part.exitRoute === "upper" ? 276 : 446,
        bottom: part.exitRoute === "upper" ? 390 : 510,
      };
    }
    return null;
  }

  /**
   * Phase 11, 13, 14 & 16: Updates warp threads, workshop obstacles, and pre-collision alerts.
   */
  function updateHazards(dt) {
    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const progressRatio =
      state.gameplay.totalSupply > 0
        ? clamp(state.gameplay.partsProcessed / state.gameplay.totalSupply, 0, 1)
        : 0;
    const hazardSpeedMult =
      (shift.hazardSpeedMultiplier || 1.0) +
      (shift.progressiveDifficulty ? progressRatio * (shift.maxHazardBoost || 0) : 0);

    // Integrate scaled waveTime smoothly so mid-shift acceleration never causes phase jumps
    state.hazards.waveTime += dt * hazardSpeedMult;
    state.hazards.collisionFlashTimer = Math.max(
      0,
      state.hazards.collisionFlashTimer - dt
    );

    const movableParts = state.parts.items.filter(
      (p) =>
        (p.phase === "incoming" || p.phase === "exiting") &&
        !p.enteredChute &&
        !p.collided
    );

    for (const part of movableParts) {
      part.imminentHazard = false;
    }

    if (state.hazards.enabled) {
      for (const thread of state.hazards.threads) {
        const wave = computeThreadWave(
          thread.pattern,
          state.hazards.waveTime,
          thread.speed,
          thread.phase
        );
        thread.hazardY = thread.minY + wave * (thread.maxY - thread.minY);
        thread.isDangerous =
          thread.hazardY >= thread.dangerMinY &&
          thread.hazardY <= thread.dangerMaxY;
        thread.isApproaching =
          !thread.isDangerous &&
          thread.hazardY >= thread.dangerMinY - 22 &&
          thread.hazardY <= thread.dangerMaxY + 22;

        thread.nearbyPart = false;
        if (thread.isDangerous || thread.isApproaching) {
          for (const part of movableParts) {
            const laneMatches =
              thread.lane === "incoming"
                ? part.phase === "incoming"
                : part.phase === "exiting" && part.exitRoute === thread.lane;
            if (!laneMatches) {
              continue;
            }
            const rightEdge = part.leftX + part.widthPx;
            if (rightEdge >= thread.x - 115 && part.leftX <= thread.x + 18) {
              thread.nearbyPart = true;
              part.imminentHazard = true;
            }
          }
        }
      }
    }

    for (const obs of state.hazards.obstacles) {
      obs.nearbyPart = false;

      if (obs.kind === "loom_press") {
        const wave = computeThreadWave(
          obs.pattern,
          state.hazards.waveTime,
          obs.speed,
          obs.phase
        );
        obs.currentY = obs.minY + wave * (obs.maxY - obs.minY);
        obs.isDangerous =
          obs.currentY >= obs.dangerMinY && obs.currentY <= obs.dangerMaxY;
        obs.isApproaching =
          !obs.isDangerous &&
          obs.currentY >= obs.dangerMinY - 22 &&
          obs.currentY <= obs.dangerMaxY + 22;

        if (obs.isDangerous || obs.isApproaching) {
          for (const part of movableParts) {
            if (part.phase !== "exiting" || part.exitRoute !== obs.lane) {
              continue;
            }
            const rightEdge = part.leftX + part.widthPx;
            if (rightEdge >= obs.x - 115 && part.leftX <= obs.x + 20) {
              obs.nearbyPart = true;
              part.imminentHazard = true;
            }
          }
        }
      } else if (obs.kind === "diverter_baffle") {
        obs.isDangerous = false;
        obs.blockedRoute = null;
        for (const part of movableParts) {
          if (part.phase !== "exiting") {
            continue;
          }
          if (state.diverter.route !== part.exitRoute && part.leftX <= obs.x + 8) {
            const rightEdge = part.leftX + part.widthPx;
            if (rightEdge >= obs.x - 110) {
              obs.isDangerous = true;
              obs.nearbyPart = true;
              obs.blockedRoute = part.exitRoute;
              part.imminentHazard = true;
            }
          }
        }
      }
    }

    for (const spark of state.hazards.sparks) {
      spark.timer -= dt;
    }
    state.hazards.sparks = state.hazards.sparks.filter((s) => s.timer > 0);
  }

  /**
   * Phase 16: Unified single-collision handler preventing pass-through and double-counting.
   */
  function handlePartCollision(part, source) {
    if (part.collided || part.collisionCounted || part.enteredChute) {
      return false;
    }

    part.collided = true;
    part.collisionCounted = true;
    part.hitHazard = true;
    part.collisionReason = source.label;

    // Prevent part from passing through dangerous objects by halting at impact edge
    part.leftX = Math.min(part.leftX, source.hitBox.left - part.widthPx - 2);
    part.phase = "failed_collision";
    part.collisionTimer = 0.72;
    part.lockTimer = 0;
    part.vx = -32;
    part.vy = -52;

    state.gameplay.collisionCount += 1;
    state.hazards.snagCount += 1;
    state.hazards.collisionFlashTimer = 0.45;
    state.hazards.sparks.push({
      x: source.impactX,
      y: source.impactY,
      timer: 0.75,
    });

    const penalty = source.penalty || 50;
    state.gameplay.score = Math.max(0, state.gameplay.score - penalty);
    state.gameplay.streak = 0;

    if (!part.processed) {
      // Incoming collision before reaching measurement caliper
      part.processed = true;
      state.gameplay.partsProcessed += 1;
      state.gameplay.rejectedCount += 1;
      state.gameplay.failureCount += 1;
      state.parts.incomingBeltStopped = false;
    } else if (part.wasAccepted) {
      // Measured PASS part spoiled during exit collision
      part.wasAccepted = false;
      state.gameplay.correctCount = Math.max(0, state.gameplay.correctCount - 1);
      state.gameplay.acceptedCount = Math.max(0, state.gameplay.acceptedCount - 1);
      state.gameplay.rejectedCount += 1;
      state.gameplay.failureCount += 1;
    }

    state.parts.feedback = {
      status: "FAIL",
      headline: `COLLISION \u2022 ${source.label}`,
      detail: `FAILURE RECORDED \u2022 -${penalty} PTS`,
      color: "#ff7b6b",
      timer: 1.9,
    };

    playWorkshopSound("collision");
    updateHUD();
    return true;
  }

  /**
   * Phase 16: Checks moving warp threads and workshop obstacles consistently across all levels.
   */
  function checkPartCollisions(part) {
    if (part.collided || part.collisionCounted || part.enteredChute) {
      return false;
    }

    const partBox = getPartHitbox(part);

    // 1. Check moving warp threads (both incoming and exit lanes)
    if (state.hazards.enabled) {
      for (const thread of state.hazards.threads) {
        if (!thread.isDangerous) {
          continue;
        }
        const laneMatch =
          thread.lane === "incoming"
            ? part.phase === "incoming"
            : part.phase === "exiting" && part.exitRoute === thread.lane;
        if (!laneMatch) {
          continue;
        }

        const threadBox = getThreadHitbox(thread);
        if (boxesIntersect(partBox, threadBox)) {
          return handlePartCollision(part, {
            label: thread.label || "WARP THREAD",
            hitBox: threadBox,
            impactX: thread.x,
            impactY: thread.hazardY,
            penalty: 50,
          });
        }
      }
    }

    // 2. Check workshop obstacles across all 5 levels
    for (const obs of state.hazards.obstacles) {
      if (obs.kind === "loom_press") {
        if (!obs.isDangerous || part.phase !== "exiting" || part.exitRoute !== obs.lane) {
          continue;
        }
        const pressBox = getObstacleHitbox(obs, part);
        if (pressBox && boxesIntersect(partBox, pressBox)) {
          return handlePartCollision(part, {
            label: obs.label,
            hitBox: pressBox,
            impactX: obs.x,
            impactY: obs.currentY,
            penalty: obs.penalty,
          });
        }
      } else if (obs.kind === "diverter_baffle") {
        if (
          part.phase !== "exiting" ||
          state.diverter.route === part.exitRoute ||
          part.leftX > obs.x + 8
        ) {
          continue;
        }
        const baffleBox = getObstacleHitbox(obs, part);
        if (baffleBox && boxesIntersect(partBox, baffleBox)) {
          return handlePartCollision(part, {
            label: obs.label,
            hitBox: baffleBox,
            impactX: obs.x,
            impactY: part.y,
            penalty: obs.penalty,
          });
        }
      } else if (obs.kind === "chute_divider") {
        if (part.phase !== "exiting") {
          continue;
        }
        const dividerBox = getObstacleHitbox(obs, part);
        if (dividerBox && boxesIntersect(partBox, dividerBox)) {
          return handlePartCollision(part, {
            label: obs.label,
            hitBox: dividerBox,
            impactX: obs.x,
            impactY: part.y,
            penalty: obs.penalty,
          });
        }
      }
    }

    return false;
  }

  function checkQueuedIncomingCollisions() {
    for (const queued of state.parts.items) {
      if (queued.phase === "incoming") {
        checkPartCollisions(queued);
      }
    }
  }

  /**
   * Moves incoming parts, halts when measuring or manually braked, runs unified
   * collision detection, and handles recovery removal after collisions.
   */
  function updateParts(dt, speedFactor) {
    const beltDelta = BELT_SPEED * speedFactor * dt;
    const measuringPart = getMeasuringPart();

    if (measuringPart) {
      // Halt incoming conveyor while the current part sits in the caliper
      state.parts.incomingBeltStopped = true;
      state.gameplay.targetWidthMm = measuringPart.widthMm;
      syncCaliperToGameState(true);
      checkQueuedIncomingCollisions();

      if (state.gameplay.inTolerance) {
        measuringPart.lockTimer += dt;
        if (measuringPart.lockTimer >= PARTS_CFG.lockHoldSeconds) {
          evaluateMeasurementDetection(measuringPart);
        }
      } else {
        measuringPart.lockTimer = Math.max(0, measuringPart.lockTimer - dt * 1.8);
      }
    } else {
      const incomingParts = state.parts.items
        .filter((p) => p.phase === "incoming")
        .sort((a, b) => b.leftX - a.leftX);

      const supplyDepleted =
        state.gameplay.partsSpawned >= state.gameplay.totalSupply &&
        incomingParts.length === 0;

      if (supplyDepleted || state.parts.manualBrakeHeld) {
        // Stop incoming conveyor on supply depletion or player Feed Brake hold
        state.parts.incomingBeltStopped = true;
        if (state.parts.manualBrakeHeld) {
          checkQueuedIncomingCollisions();
        }
      } else {
        // Resume incoming conveyor and advance queued parts toward the caliper
        state.parts.incomingBeltStopped = false;
        state.incomingBeltOffset = (state.incomingBeltOffset + beltDelta) % 32;

        for (let i = 0; i < incomingParts.length; i++) {
          const part = incomingParts[i];
          const nextX = part.leftX + beltDelta;

          if (i === 0) {
            if (nextX >= CALIPER_CFG.fixedJawX) {
              part.leftX = CALIPER_CFG.fixedJawX;
              if (checkPartCollisions(part)) {
                continue;
              }
              part.phase = "measuring";
              part.lockTimer = 0;
              state.parts.incomingBeltStopped = true;
              state.gameplay.targetWidthMm = part.widthMm;
              syncCaliperToGameState(false);
              playWorkshopSound("latch");
              break;
            }
            part.leftX = nextX;
          } else {
            const leadPart = incomingParts[i - 1];
            const maxFollowX = leadPart.collided
              ? nextX
              : Math.min(
                  PARTS_CFG.waitStopRightX - part.widthPx,
                  leadPart.leftX - PARTS_CFG.minSpacingPx - part.widthPx
                );
            part.leftX = Math.min(nextX, maxFollowX);
          }

          checkPartCollisions(part);
        }

        // Automatic part generation while supply remains and belt is running
        if (
          !state.parts.incomingBeltStopped &&
          state.gameplay.partsSpawned < state.gameplay.totalSupply
        ) {
          state.parts.spawnCooldown -= dt;
          const activeIncomingCount = state.parts.items.filter(
            (p) => p.phase === "incoming"
          ).length;

          if (
            state.parts.spawnCooldown <= 0 &&
            activeIncomingCount < PARTS_CFG.maxQueuedIncoming
          ) {
            const leftmost = incomingParts[incomingParts.length - 1];
            const entryClear =
              !leftmost ||
              leftmost.leftX >= PARTS_CFG.spawnLeftX + PARTS_CFG.minSpacingPx;
            if (entryClear) {
              spawnIncomingPart();
              state.parts.spawnCooldown = PARTS_CFG.spawnIntervalSec / speedFactor;
            }
          }
        }
      }
    }

    // Advance processed parts through the diverter/output lanes or collision recovery
    const exitSpeed = BELT_SPEED * 1.45 * speedFactor;
    for (const part of state.parts.items) {
      if (part.phase === "failed_collision") {
        part.collisionTimer -= dt;
        part.vy += 420 * dt;
        part.leftX += part.vx * dt;
        part.y += part.vy * dt;
        part.rotation += (part.vx < 0 ? -2.2 : 2.2) * dt;
        part.alpha = clamp(part.collisionTimer / 0.45, 0, 1);
        continue;
      }

      if (part.phase !== "exiting") {
        continue;
      }

      const targetY = part.exitRoute === "upper" ? 296 : 474;
      const chuteDropX = part.exitRoute === "upper" ? 1102 : 946;
      const centerX = part.leftX + part.widthPx / 2;

      if (centerX < chuteDropX) {
        part.leftX += exitSpeed * dt;
        if (centerX > 714) {
          part.y += (targetY - part.y) * Math.min(1, dt * 8);
        }
        checkPartCollisions(part);
      } else {
        // Tilt and drop smoothly inside the respective chute mouth
        part.y += exitSpeed * 1.45 * dt;
        part.rotation = clamp(part.rotation + 1.9 * dt, 0, 0.55);

        if (!part.enteredChute && part.y >= targetY - 12) {
          part.enteredChute = true;
          if (part.exitRoute === "upper") {
            state.chutes.acceptFlash = 1.0;
            playWorkshopSound("acceptChute");
            emitPulseRing(1102, 296, "#70e292", 48);
            emitParticles(1102, 296, "#70e292", 8, "+1 ACCEPTED");
          } else {
            state.chutes.rejectFlash = 1.0;
            playWorkshopSound("rejectChute");
            emitPulseRing(946, 474, "#ff8e72", 42);
            emitParticles(946, 474, "#ff8e72", 6, "REJECTED");
          }
        }

        if (part.y > targetY + 12) {
          part.alpha = Math.max(0, part.alpha - dt * 3.2);
        }
      }
    }

    // Decay chute arrival glow smoothly
    state.chutes.acceptFlash = Math.max(0, state.chutes.acceptFlash - dt * 2.2);
    state.chutes.rejectFlash = Math.max(0, state.chutes.rejectFlash - dt * 2.2);

    // Remove finished exiting parts and completed collision-recovery parts cleanly
    state.parts.items = state.parts.items.filter((p) => {
      if (p.phase === "exiting") {
        return p.alpha > 0.02 && p.y < 570;
      }
      if (p.phase === "failed_collision") {
        return p.collisionTimer > 0 && p.alpha > 0.02 && p.y < 590;
      }
      return true;
    });

    // Tick floating confirmation feedback
    if (state.parts.feedback) {
      state.parts.feedback.timer -= dt;
      if (state.parts.feedback.timer <= 0) {
        state.parts.feedback = null;
      }
    }
  }

  /**
   * Phase 7: Compares actual incoming part width against caliper measurement
   * using rounded millimeter boundary precision and configurable tolerance.
   */
  function evaluateMeasurementDetection(part) {
    const actualMm = part.widthMm;
    const measuredMm = Math.round(state.caliper.currentWidthMm * 10) / 10;
    const toleranceMm = getActiveToleranceMm();
    const diffMm = Math.round((measuredMm - actualMm) * 10) / 10;
    const absDiffMm = Math.round(Math.abs(diffMm) * 10) / 10;
    const passed = absDiffMm <= toleranceMm;

    processCurrentPart(part, {
      passed,
      actualMm,
      measuredMm,
      diffMm,
      absDiffMm,
      toleranceMm,
    });
  }

  function formatSignedDiffMm(diffMm) {
    const sign = diffMm > 0 ? "+" : "";
    return `${sign}${diffMm.toFixed(1)}`;
  }

  /**
   * Applies PASS/FAIL scoring, updates accuracy & HUD, routes accepted/rejected
   * parts to their respective chutes, and resumes the incoming conveyor.
   */
  function processCurrentPart(part, detection) {
    if (
      part.processed ||
      state.gameplay.partsProcessed >= state.gameplay.totalSupply
    ) {
      return;
    }

    part.processed = true;
    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const signedDiff = formatSignedDiffMm(detection.diffMm);

    state.gameplay.partsProcessed += 1;

    if (detection.passed) {
      state.gameplay.streak += 1;
      const accuracyReward =
        detection.absDiffMm <= 0.5
          ? 50
          : detection.absDiffMm <= detection.toleranceMm * 0.5
            ? 25
            : 0;
      const streakBonus = Math.min(40, (state.gameplay.streak - 1) * 10);
      const points = Math.round(
        (100 + accuracyReward + streakBonus) * shift.speedMultiplier
      );

      state.gameplay.correctCount += 1;
      state.gameplay.acceptedCount += 1;
      state.gameplay.score += points;
      state.diverter.route = "upper";
      part.exitRoute = "upper";
      part.wasAccepted = true;

      state.parts.feedback = {
        status: "PASS",
        headline:
          accuracyReward >= 50
            ? "PASS \u2022 PRECISION!"
            : "PASS \u2022 ACCEPTED",
        detail: `DIFF ${signedDiff} mm \u2022 +${points} PTS`,
        color: "#6ee08e",
        timer: 1.65,
      };
      emitPulseRing(CALIPER_CFG.centerX, CALIPER_CFG.centerY, "#70e292", 68);
      emitParticles(CALIPER_CFG.centerX, CALIPER_CFG.centerY, "#70e292", 10, "PASS");
      playWorkshopSound("pass");
    } else {
      const penalty = 40;
      state.gameplay.streak = 0;
      state.gameplay.rejectedCount += 1;
      state.gameplay.score = Math.max(0, state.gameplay.score - penalty);
      state.diverter.route = "lower";
      part.exitRoute = "lower";
      part.wasAccepted = false;

      state.parts.feedback = {
        status: "FAIL",
        headline: "FAIL \u2022 REJECTED",
        detail: `DIFF ${signedDiff} mm \u2022 -${penalty} PTS`,
        color: "#ff7b6b",
        timer: 1.65,
      };
      emitPulseRing(CALIPER_CFG.centerX, CALIPER_CFG.centerY, "#ff7b6b", 62);
      emitParticles(CALIPER_CFG.centerX, CALIPER_CFG.centerY, "#ff7b6b", 8, "FAIL");
      playWorkshopSound("fail");
    }

    part.phase = "exiting";
    part.lockTimer = 0;

    state.parts.incomingBeltStopped = false;
    state.caliper.wasInTolerance = false;
    state.caliper.measureBtnHovered = false;
    updateHUD();
  }

  // --------------------------------------------------------------------------
  // Master Rendering Pipeline
  // --------------------------------------------------------------------------

  /**
   * Draws all workshop layers in strict back-to-front depth order.
   * @param {CanvasRenderingContext2D} ctx
   */
  function render(ctx) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    drawWorkshopWallsAndFloor(ctx);
    drawArchedWindowAndSunbeam(ctx);
    drawDecorativeTapestries(ctx);
    drawBackgroundTextileMachinery(ctx);
    drawMetalStructuresAndPipes(ctx);

    drawGroundShadows(ctx);

    drawIncomingEntryAndConveyor(ctx);
    drawMeasurementStage(ctx);
    drawRightOutputSystem(ctx);
    drawWorkshopParts(ctx);
    drawMovingWarpThreads(ctx);
    drawWorkshopObstacles(ctx);
    drawShuttleWeftCaliper(ctx);
    drawVisualEffects(ctx);

    drawWarmLightingAndAtmosphere(ctx);
    drawWorkshopTitlePlaque(ctx);
  }

  // --------------------------------------------------------------------------
  // 1. Wooden Workshop Walls & Perspective Wooden Floor
  // --------------------------------------------------------------------------

  function drawWorkshopWallsAndFloor(ctx) {
    const floorY = 556;

    // Upper wooden planked & timbered wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, PALETTE.wallUpper);
    wallGrad.addColorStop(0.6, "#21140d");
    wallGrad.addColorStop(1, PALETTE.wallLower);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, floorY);

    // Horizontal timber wall planking with subtle alternating grain tones
    const plankHeight = 36;
    for (let py = 52; py < 376; py += plankHeight) {
      const shade = ((py / plankHeight) | 0) % 2 === 0 ? 0.04 : 0.015;
      ctx.fillStyle = `rgba(255, 206, 150, ${shade})`;
      ctx.fillRect(0, py, CANVAS_WIDTH, plankHeight - 2);

      ctx.strokeStyle = "rgba(10, 5, 2, 0.48)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(CANVAS_WIDTH, py);
      ctx.stroke();
    }

    // Vertical oak wainscoting lower wall (y = 376..556)
    const wainscotY = 376;
    const wainscotH = floorY - wainscotY;
    const wGrad = ctx.createLinearGradient(0, wainscotY, 0, floorY);
    wGrad.addColorStop(0, PALETTE.wainscotLight);
    wGrad.addColorStop(0.35, PALETTE.wainscotDark);
    wGrad.addColorStop(1, "#1c1009");
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, wainscotY, CANVAS_WIDTH, wainscotH);

    // Tongue-and-groove vertical wall boards
    for (let wx = 0; wx < CANVAS_WIDTH; wx += 28) {
      ctx.strokeStyle = "rgba(12, 6, 3, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx, wainscotY);
      ctx.lineTo(wx, floorY);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 210, 155, 0.04)";
      ctx.beginPath();
      ctx.moveTo(wx + 2, wainscotY);
      ctx.lineTo(wx + 2, floorY);
      ctx.stroke();
    }

    // Carved dado rail separating upper & lower wooden walls
    drawWoodBeam(ctx, 0, wainscotY - 12, CANVAS_WIDTH, 14, false);

    // Perspective wooden floorboards (y = 556..700)
    drawWoodenFloor(ctx, floorY);

    // Heavy structural oak columns & ceiling beam
    drawWoodBeam(ctx, 0, 0, 30, CANVAS_HEIGHT, true);
    drawWoodBeam(ctx, 1170, 0, 30, CANVAS_HEIGHT, true);
    drawWoodBeam(ctx, 242, 46, 22, floorY - 46, true);
    drawWoodBeam(ctx, 944, 46, 22, floorY - 46, true);
    drawWoodBeam(ctx, 0, 0, CANVAS_WIDTH, 48, false);

    // Angled knee-braces with forged iron gussets
    drawTimberBrace(ctx, 30, 124, 108, 48);
    drawTimberBrace(ctx, 242, 114, 180, 48);
    drawTimberBrace(ctx, 264, 114, 326, 48);
    drawTimberBrace(ctx, 944, 114, 882, 48);
    drawTimberBrace(ctx, 966, 114, 1028, 48);
    drawTimberBrace(ctx, 1170, 124, 1092, 48);
  }

  /**
   * Draws perspective oak floorboards with wood grain seams and brass nail studs.
   */
  function drawWoodenFloor(ctx, floorY) {
    const floorH = CANVAS_HEIGHT - floorY;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, CANVAS_HEIGHT);
    floorGrad.addColorStop(0, PALETTE.floorDark);
    floorGrad.addColorStop(0.28, PALETTE.floorMid);
    floorGrad.addColorStop(1, PALETTE.floorLight);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, CANVAS_WIDTH, floorH);

    // Baseboard trim along wall-floor seam
    ctx.fillStyle = "#160c06";
    ctx.fillRect(0, floorY, CANVAS_WIDTH, 6);

    // Perspective floor planks radiating from center vanishing focal point
    const vanishX = CANVAS_WIDTH / 2;
    const plankCount = 16;
    for (let i = 0; i <= plankCount; i++) {
      const topX = (i / plankCount) * CANVAS_WIDTH;
      const botX = vanishX + (topX - vanishX) * 1.32;

      ctx.strokeStyle = "rgba(12, 6, 2, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(topX, floorY + 4);
      ctx.lineTo(botX, CANVAS_HEIGHT);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 206, 145, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(topX + 2, floorY + 4);
      ctx.lineTo(botX + 2, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // Horizontal board butt-joints and subtle grain waves
    const jointRows = [586, 622, 662];
    for (const jy of jointRows) {
      ctx.strokeStyle = "rgba(12, 6, 2, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, jy);
      ctx.lineTo(CANVAS_WIDTH, jy);
      ctx.stroke();
    }
  }

  // --------------------------------------------------------------------------
  // 2. Arched Workshop Window & Decorative Tapestry Wall Hangings
  // --------------------------------------------------------------------------

  /**
   * Draws an arched mullioned workshop window on the upper-left wooden wall
   * casting a warm diagonal shaft of daylight across the looms.
   */
  function drawArchedWindowAndSunbeam(ctx) {
    const winX = 68;
    const winY = 80;
    const winW = 142;
    const winH = 160;
    const archR = winW / 2;

    ctx.save();

    // Soft outer window frame shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    traceArchPath(ctx, winX + 4, winY + 5, winW, winH, archR);
    ctx.fill();

    // Warm sunlit golden glass gradient
    traceArchPath(ctx, winX, winY, winW, winH, archR);
    const glassGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    glassGrad.addColorStop(0, "#f5cc7d");
    glassGrad.addColorStop(0.55, "#d89747");
    glassGrad.addColorStop(1, "#9a5d29");
    ctx.fillStyle = glassGrad;
    ctx.fill();

    // Clip to window pane for leaded mullions
    ctx.save();
    traceArchPath(ctx, winX, winY, winW, winH, archR);
    ctx.clip();

    ctx.strokeStyle = PALETTE.beamDark;
    ctx.lineWidth = 5;
    for (let mx = winX + 35; mx < winX + winW; mx += 36) {
      ctx.beginPath();
      ctx.moveTo(mx, winY);
      ctx.lineTo(mx, winY + winH);
      ctx.stroke();
    }
    for (let my = winY + 56; my < winY + winH; my += 46) {
      ctx.beginPath();
      ctx.moveTo(winX, my);
      ctx.lineTo(winX + winW, my);
      ctx.stroke();
    }
    ctx.restore();

    // Heavy timber arch casing and window sill
    traceArchPath(ctx, winX, winY, winW, winH, archR);
    ctx.strokeStyle = PALETTE.beamMid;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.beamDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    drawWoodBeam(ctx, winX - 10, winY + winH - 4, winW + 20, 14, false);

    // Small glass dye bottles resting on the wooden window sill
    drawDyeBottle(ctx, winX + 24, winY + winH - 22, PALETTE.crimson);
    drawDyeBottle(ctx, winX + 46, winY + winH - 20, PALETTE.indigo);
    drawDyeBottle(ctx, winX + 114, winY + winH - 21, PALETTE.sage);

    // Diagonal warm sunbeam shaft entering the workshop
    const beamGrad = ctx.createLinearGradient(winX, winY, winX + 340, winY + 340);
    beamGrad.addColorStop(0, "rgba(255, 214, 130, 0.16)");
    beamGrad.addColorStop(0.65, "rgba(255, 198, 105, 0.05)");
    beamGrad.addColorStop(1, "rgba(255, 198, 105, 0)");

    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(winX + 12, winY + 42);
    ctx.lineTo(winX + winW - 8, winY + 50);
    ctx.lineTo(winX + 450, 490);
    ctx.lineTo(winX + 185, 515);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawDyeBottle(ctx, x, y, liquidColor) {
    ctx.fillStyle = liquidColor;
    ctx.beginPath();
    ctx.arc(x, y + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 3, y, 6, 8);
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.fillRect(x - 2, y + 2, 2, 9);
  }

  /**
   * Draws an ornate hanging woven tapestry on the upper-right wall with
   * geometric heraldic patterns, shaded fabric folds, and bottom tassels.
   */
  function drawDecorativeTapestries(ctx) {
    const tapX = 988;
    const tapY = 74;
    const tapW = 152;
    const tapH = 164;

    ctx.save();

    // Wall drop shadow behind hanging tapestry
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.fillRect(tapX + 7, tapY + 12, tapW, tapH);

    // Hanging cord and brass rod
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tapX + 14, tapY + 6);
    ctx.lineTo(tapX + tapW / 2, tapY - 12);
    ctx.lineTo(tapX + tapW - 14, tapY + 6);
    ctx.stroke();

    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(tapX - 10, tapY + 4, tapW + 20, 7);
    drawRivet(ctx, tapX - 10, tapY + 7.5, 5);
    drawRivet(ctx, tapX + tapW + 10, tapY + 7.5, 5);

    // Woven tapestry cloth with subtle wave along bottom edge
    ctx.beginPath();
    ctx.moveTo(tapX, tapY + 11);
    ctx.lineTo(tapX + tapW, tapY + 11);
    ctx.lineTo(tapX + tapW, tapY + tapH);
    ctx.quadraticCurveTo(tapX + tapW * 0.75, tapY + tapH + 5, tapX + tapW * 0.5, tapY + tapH);
    ctx.quadraticCurveTo(tapX + tapW * 0.25, tapY + tapH - 4, tapX, tapY + tapH);
    ctx.closePath();

    const clothGrad = ctx.createLinearGradient(tapX, tapY, tapX + tapW, tapY);
    clothGrad.addColorStop(0, "#243b57");
    clothGrad.addColorStop(0.5, PALETTE.indigo);
    clothGrad.addColorStop(1, "#1e324a");
    ctx.fillStyle = clothGrad;
    ctx.fill();

    // Ornate golden tapestry border
    ctx.strokeStyle = PALETTE.ochre;
    ctx.lineWidth = 4;
    ctx.strokeRect(tapX + 9, tapY + 19, tapW - 18, tapH - 28);

    // Crimson center field & woven diamond medallions
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(tapX + 18, tapY + 28, tapW - 36, tapH - 46);

    const cx = tapX + tapW / 2;
    const cy = tapY + 86;
    drawTapestryMedallion(ctx, cx, cy, 34, PALETTE.ochre, PALETTE.parchment);
    drawTapestryMedallion(ctx, cx, cy - 36, 14, PALETTE.sage, PALETTE.ochre);
    drawTapestryMedallion(ctx, cx, cy + 36, 14, PALETTE.sage, PALETTE.ochre);

    // Subtle vertical fabric fold highlights
    for (let fx = tapX + 20; fx < tapX + tapW - 10; fx += 34) {
      ctx.fillStyle = "rgba(255, 235, 195, 0.05)";
      ctx.fillRect(fx, tapY + 11, 10, tapH - 11);
    }

    // Bottom woven fringe tassels
    ctx.strokeStyle = PALETTE.ochre;
    ctx.lineWidth = 2;
    for (let tx = tapX + 6; tx <= tapX + tapW - 6; tx += 8) {
      ctx.beginPath();
      ctx.moveTo(tx, tapY + tapH);
      ctx.lineTo(tx, tapY + tapH + 12);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawTapestryMedallion(ctx, cx, cy, r, outerColor, innerColor) {
    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = innerColor;
    const ir = r * 0.48;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ir);
    ctx.lineTo(cx + ir, cy);
    ctx.lineTo(cx, cy + ir);
    ctx.lineTo(cx - ir, cy);
    ctx.closePath();
    ctx.fill();
  }

  // --------------------------------------------------------------------------
  // 3. Background Textile Machinery, Loom, Flywheel & Threads
  // --------------------------------------------------------------------------

  /**
   * Draws the main upright tapestry loom, spinning flywheel & belt drive,
   * meshed brass gear train, yarn creel rack, and taut background threads.
   */
  function drawBackgroundTextileMachinery(ctx) {
    drawFlywheelAndBeltDrive(ctx);
    drawUprightTapestryLoom(ctx);
    drawMeshedGearTrain(ctx);
    drawYarnCreelRack(ctx);
    drawBackgroundThreads(ctx);
  }

  /**
   * Draws a cast-iron flywheel and animated stitched leather drive belt.
   */
  function drawFlywheelAndBeltDrive(ctx) {
    const bigX = 312;
    const bigY = 202;
    const smallX = 354;
    const smallY = 114;

    ctx.save();

    // Animated leather belt loop connecting flywheel to upper loom pulley
    ctx.strokeStyle = "#5c341d";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(bigX - 28, bigY - 4);
    ctx.lineTo(smallX - 14, smallY - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bigX + 28, bigY + 4);
    ctx.lineTo(smallX + 14, smallY + 4);
    ctx.stroke();

    // Moving belt stitch marks
    ctx.strokeStyle = "rgba(243, 207, 114, 0.35)";
    ctx.setLineDash([4, 10]);
    ctx.lineDashOffset = -state.beltOffset;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bigX - 28, bigY - 4);
    ctx.lineTo(smallX - 14, smallY - 4);
    ctx.stroke();
    ctx.setLineDash([]);

    // Spoked cast-iron flywheel & upper brass pulley
    drawSpokedWheel(ctx, bigX, bigY, 32, -state.gearAngle * 0.8, PALETTE.ironMid);
    drawSpokedWheel(ctx, smallX, smallY, 16, -state.gearAngle * 1.6, PALETTE.brassMid);

    ctx.restore();
  }

  /**
   * Draws the traditional upright tapestry weaving loom in center-left background.
   */
  function drawUprightTapestryLoom(ctx) {
    const lx = 376;
    const ly = 64;
    const lw = 356;
    const lh = 170;

    ctx.save();

    // Wall shadow behind the loom
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(lx + 8, ly + 8, lw, lh);

    // Timber uprights and top/bottom warp beams
    drawWoodBeam(ctx, lx, ly, 18, lh, true);
    drawWoodBeam(ctx, lx + lw - 18, ly, 18, lh, true);
    drawWoodBeam(ctx, lx - 12, ly + 10, lw + 24, 16, false);
    drawWoodBeam(ctx, lx - 12, ly + lh - 24, lw + 24, 16, false);

    // Decorative turned wooden finials on top of loom posts
    drawRivet(ctx, lx + 9, ly, 8);
    drawRivet(ctx, lx + lw - 9, ly, 8);

    // Stretched vertical warp threads with subtle tension shimmer
    const innerX = lx + 26;
    const innerW = lw - 52;
    const topY = ly + 26;
    const botY = ly + lh - 24;

    ctx.strokeStyle = "rgba(243, 227, 195, 0.34)";
    ctx.lineWidth = 1;
    for (let tx = innerX; tx <= innerX + innerW; tx += 6) {
      const sway = Math.sin(state.elapsedTime * 1.8 + tx * 0.08) * 0.6;
      ctx.beginPath();
      ctx.moveTo(tx, topY);
      ctx.lineTo(tx + sway, botY);
      ctx.stroke();
    }

    // Half-woven tapestry panel on the loom
    const tapX = innerX + 6;
    const tapW = innerW - 12;
    const tapY = topY + 42;
    const tapH = botY - tapY - 3;

    ctx.fillStyle = PALETTE.indigo;
    ctx.fillRect(tapX, tapY, tapW, tapH);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(tapX, tapY + 8, tapW, 24);
    ctx.fillStyle = PALETTE.ochre;
    ctx.fillRect(tapX, tapY + 36, tapW, 10);
    ctx.fillStyle = PALETTE.sage;
    ctx.fillRect(tapX, tapY + 50, tapW, 20);

    // Woven geometric diamond row
    ctx.fillStyle = PALETTE.parchment;
    for (let dx = tapX + 20; dx < tapX + tapW - 16; dx += 30) {
      ctx.beginPath();
      ctx.moveTo(dx, tapY + 11);
      ctx.lineTo(dx + 8, tapY + 20);
      ctx.lineTo(dx, tapY + 29);
      ctx.lineTo(dx - 8, tapY + 20);
      ctx.closePath();
      ctx.fill();
    }

    // Heddle reed bar and rocking wooden boat shuttle
    drawWoodBeam(ctx, lx + 16, topY + 28, lw - 32, 9, false);
    const shuttleX = lx + lw / 2 + Math.sin(state.elapsedTime * 1.05) * 26;
    const shuttleY = topY + 26;
    ctx.fillStyle = "#8a5228";
    ctx.beginPath();
    ctx.moveTo(shuttleX - 30, shuttleY);
    ctx.quadraticCurveTo(shuttleX, shuttleY - 9, shuttleX + 30, shuttleY);
    ctx.quadraticCurveTo(shuttleX, shuttleY + 9, shuttleX - 30, shuttleY);
    ctx.fill();
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(shuttleX - 9, shuttleY - 3, 18, 6);

    ctx.restore();
  }

  /**
   * Draws an interlocking pair of rotating brass cogwheels on the loom's right.
   */
  function drawMeshedGearTrain(ctx) {
    drawGear(ctx, 764, 128, 26, 12, state.gearAngle, PALETTE.brassMid);
    drawGear(ctx, 804, 158, 19, 9, -state.gearAngle * (12 / 9) + 0.2, PALETTE.copperMid);
    drawGear(ctx, 770, 190, 15, 8, state.gearAngle * 1.5, PALETTE.brassDark);
  }

  /**
   * Draws a wooden yarn spool creel rack holding colored thread cones.
   */
  function drawYarnCreelRack(ctx) {
    const rx = 834;
    const ry = 88;
    drawWoodBeam(ctx, rx, ry, 96, 12, false);
    drawWoodBeam(ctx, rx, ry + 56, 96, 12, false);

    const colors = [
      PALETTE.crimson,
      PALETTE.ochre,
      PALETTE.indigo,
      PALETTE.sage,
      PALETTE.parchment,
      PALETTE.copperBright,
    ];

    for (let i = 0; i < 3; i++) {
      drawYarnCone(ctx, rx + 18 + i * 30, ry - 26, colors[i]);
      drawYarnCone(ctx, rx + 18 + i * 30, ry + 30, colors[i + 3]);
    }
  }

  function drawYarnCone(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 24);
    ctx.lineTo(x - 6, y + 2);
    ctx.lineTo(x + 6, y + 2);
    ctx.lineTo(x + 10, y + 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.fillRect(x - 3, y + 3, 3, 20);

    ctx.fillStyle = PALETTE.beamDark;
    ctx.fillRect(x - 11, y + 24, 22, 3);
  }

  /**
   * Draws taut background textile guide threads spanning from spool racks and
   * ceiling eyelets down into the loom and inspection rig.
   */
  function drawBackgroundThreads(ctx) {
    ctx.save();
    const threads = [
      { x1: 852, y1: 66, x2: 718, y2: 88, color: "rgba(201, 137, 42, 0.36)" },
      { x1: 882, y1: 66, x2: 718, y2: 102, color: "rgba(151, 45, 43, 0.38)" },
      { x1: 912, y1: 66, x2: 718, y2: 118, color: "rgba(243, 227, 195, 0.3)" },
      { x1: 298, y1: 56, x2: 392, y2: 96, color: "rgba(243, 227, 195, 0.25)" },
      { x1: 324, y1: 56, x2: 392, y2: 114, color: "rgba(201, 137, 42, 0.25)" },
    ];

    ctx.lineWidth = 1.2;
    for (const th of threads) {
      const midX = (th.x1 + th.x2) / 2;
      const sag = 8 + Math.sin(state.elapsedTime * 1.6 + th.x1) * 1.5;
      ctx.strokeStyle = th.color;
      ctx.beginPath();
      ctx.moveTo(th.x1, th.y1);
      ctx.quadraticCurveTo(midX, (th.y1 + th.y2) / 2 + sag, th.x2, th.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. Overhead Metal Gantry, Copper Pipes & Pressure Gauge
  // --------------------------------------------------------------------------

  function drawMetalStructuresAndPipes(ctx) {
    ctx.save();

    // Copper steam/tension conduit pipe spanning upper workshop wall
    const pipeGrad = ctx.createLinearGradient(0, 52, 0, 62);
    pipeGrad.addColorStop(0, PALETTE.copperDark);
    pipeGrad.addColorStop(0.4, PALETTE.copperBright);
    pipeGrad.addColorStop(1, PALETTE.copperDark);
    ctx.fillStyle = pipeGrad;
    ctx.fillRect(30, 53, 1140, 8);

    // Pipe mounting collars
    for (let cx = 140; cx <= 1080; cx += 188) {
      ctx.fillStyle = PALETTE.ironMid;
      ctx.fillRect(cx - 4, 50, 8, 14);
      drawRivet(ctx, cx, 57, 2);
    }

    // Overhead wrought-iron I-beam gantry carrying central caliper support
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fillRect(430, 224, 290, 12);
    ctx.fillStyle = PALETTE.ironLight;
    ctx.fillRect(430, 224, 290, 3);

    // Brass tension pressure gauge on left-center iron column
    drawBrassPressureGauge(ctx, 253, 210, 18);

    ctx.restore();
  }

  function drawBrassPressureGauge(ctx, cx, cy, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ironDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fill();

    // Animated subtly oscillating needle
    const needleAngle = -0.9 + Math.sin(state.elapsedTime * 1.7) * 0.22;
    ctx.strokeStyle = PALETTE.crimson;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(needleAngle) * (r - 6),
      cy + Math.sin(needleAngle) * (r - 6)
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fill();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. Ground Contact Shadows
  // --------------------------------------------------------------------------

  function drawGroundShadows(ctx) {
    drawShadowEllipse(ctx, 74, 594, 56, 15, 0.55); // Left entry stand
    drawShadowEllipse(ctx, 275, 588, 130, 14, 0.45); // Incoming conveyor legs
    drawShadowEllipse(ctx, 572, 622, 118, 22, 0.6); // Central caliper pedestal
    drawShadowEllipse(ctx, 790, 588, 72, 13, 0.45); // Right conveyor struts
    drawShadowEllipse(ctx, 945, 624, 72, 17, 0.58); // Left output chute basket
    drawShadowEllipse(ctx, 1102, 624, 72, 17, 0.58); // Right output chute basket
  }

  function drawShadowEllipse(ctx, cx, cy, rx, ry, alpha) {
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    grad.addColorStop(0, `rgba(8, 4, 2, ${alpha})`);
    grad.addColorStop(1, "rgba(8, 4, 2, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 6. LEFT SIDE: Incoming Entry Point & Incoming Conveyor Belt
  // --------------------------------------------------------------------------

  function drawIncomingEntryAndConveyor(ctx) {
    // Wooden & iron support legs descending from incoming conveyor to floor
    drawWoodBeam(ctx, 152, 418, 18, 170, true);
    drawWoodBeam(ctx, 386, 418, 18, 170, true);
    drawWoodBeam(ctx, 166, 512, 224, 14, false);

    const supplyExhausted =
      state.gameplay.partsProcessed >= state.gameplay.totalSupply;
    const beltLabel = supplyExhausted
      ? "SUPPLY COMPLETE"
      : state.parts.manualBrakeHeld
        ? "FEED BRAKE HELD"
        : state.parts.incomingBeltStopped
          ? "BELT HALTED"
          : "INCOMING FEED";

    // Incoming Conveyor Belt (x = 100..458, y = 374, h = 48)
    drawConveyorBelt(ctx, {
      x: 100,
      y: 374,
      width: 358,
      height: 48,
      rollerCount: 5,
      direction: 1,
      beltOffset: state.incomingBeltOffset,
      label: beltLabel,
      labelX: 256,
    });

    // Phase 16: Interactive Incoming Feed Brake Lever ([B] or click)
    const fb = FEED_BRAKE_CFG;
    const brakeActive = state.parts.manualBrakeHeld;
    ctx.save();
    drawRoundedRect(ctx, fb.x, fb.y, fb.w, fb.h, 5);
    ctx.fillStyle = brakeActive
      ? "#6b231b"
      : state.parts.brakeHovered
        ? "#452c1b"
        : "#2a1b11";
    ctx.fill();
    ctx.strokeStyle = brakeActive
      ? "#ff9c84"
      : state.parts.brakeHovered
        ? PALETTE.brassBright
        : PALETTE.brassMid;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = brakeActive ? "#ffd9cf" : PALETTE.brassBright;
    ctx.font = "bold 8.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      brakeActive ? "[B] RESUME FEED" : "[B] HOLD FEED",
      fb.x + fb.w / 2,
      fb.y + fb.h / 2 + 0.5
    );
    ctx.restore();

    // Left-side Incoming Parts Entry Gate / Hopper (x = 18..126, y = 264..456)
    drawIncomingEntryGate(ctx);
  }

  /**
   * Draws the riveted cast-iron & brass incoming parts entry gate on the left.
   */
  function drawIncomingEntryGate(ctx) {
    const gx = 20;
    const gy = 276;
    const gw = 104;
    const gh = 172;

    ctx.save();

    // Support legs anchoring the entry gate to the wooden floor
    drawWoodBeam(ctx, gx + 14, gy + gh - 8, 20, 594 - (gy + gh - 8), true);
    drawWoodBeam(ctx, gx + gw - 34, gy + gh - 8, 20, 594 - (gy + gh - 8), true);

    // Tapered overhead intake funnel hood
    ctx.beginPath();
    ctx.moveTo(gx + 8, gy - 32);
    ctx.lineTo(gx + gw - 6, gy - 12);
    ctx.lineTo(gx + gw - 12, gy + 24);
    ctx.lineTo(gx + 14, gy + 24);
    ctx.closePath();

    const hoodGrad = ctx.createLinearGradient(gx, gy - 32, gx + gw, gy + 24);
    hoodGrad.addColorStop(0, PALETTE.copperDark);
    hoodGrad.addColorStop(0.5, PALETTE.copperMid);
    hoodGrad.addColorStop(1, PALETTE.copperDark);
    ctx.fillStyle = hoodGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Main sculpted cast-iron gate housing
    const bodyGrad = ctx.createLinearGradient(gx, gy, gx + gw, gy);
    bodyGrad.addColorStop(0, PALETTE.ironDark);
    bodyGrad.addColorStop(0.45, PALETTE.ironMid);
    bodyGrad.addColorStop(1, PALETTE.ironDark);

    drawRoundedRect(ctx, gx, gy + 16, gw, gh - 16, 10);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Archway exit mouth onto the incoming conveyor belt
    const mouthX = gx + 38;
    const mouthY = 342;
    const mouthW = 66;
    const mouthH = 82;
    traceArchPath(ctx, mouthX, mouthY, mouthW, mouthH, 28);
    ctx.fillStyle = "#0e0906";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Heavy canvas strip curtains hanging inside the entry tunnel
    for (let sx = mouthX + 10; sx < mouthX + mouthW - 10; sx += 14) {
      const sway = Math.sin(state.elapsedTime * 2.4 + sx) * 2;
      ctx.fillStyle = "#5b3b25";
      ctx.beginPath();
      ctx.moveTo(sx, mouthY + 12);
      ctx.lineTo(sx + 10, mouthY + 12);
      ctx.lineTo(sx + 10 + sway, mouthY + 62);
      ctx.lineTo(sx + sway, mouthY + 62);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing amber pilot lamp & "ENTRY" brass plaque
    const glow = ctx.createRadialGradient(gx + 52, gy + 36, 2, gx + 52, gy + 36, 18);
    glow.addColorStop(0, "rgba(255, 210, 110, 0.95)");
    glow.addColorStop(1, "rgba(255, 180, 60, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx + 52, gy + 36, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(gx + 52, gy + 36, 6, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fill();

    const hopperReserve = Math.max(
      0,
      state.gameplay.totalSupply - state.gameplay.partsSpawned
    );
    const supplyTag =
      hopperReserve > 0 ? `SUPPLY: ${hopperReserve}` : "HOPPER EMPTY";
    drawLabelPlaque(
      ctx,
      gx + 10,
      gy + 48,
      gw - 20,
      20,
      supplyTag,
      9.5,
      null,
      hopperReserve > 0 ? PALETTE.brassBright : "#ff8e72"
    );

    drawRivet(ctx, gx + 10, gy + 26, 3);
    drawRivet(ctx, gx + gw - 10, gy + 26, 3);
    drawRivet(ctx, gx + 10, gy + gh - 12, 3);
    drawRivet(ctx, gx + gw - 10, gy + gh - 12, 3);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 7. CENTER: Measurement Stage & Large Two-Node Shuttle-Weft Caliper
  // --------------------------------------------------------------------------

  /**
   * Draws the central cast-iron pedestal and illuminated measurement platen.
   */
  function drawMeasurementStage(ctx) {
    const cx = CALIPER_CFG.centerX;

    ctx.save();

    // Heavy cast-iron pedestal anchored to the wooden floor
    ctx.beginPath();
    ctx.moveTo(cx - 58, 434);
    ctx.lineTo(cx + 58, 434);
    ctx.lineTo(cx + 96, 616);
    ctx.lineTo(cx - 96, 616);
    ctx.closePath();

    const pedGrad = ctx.createLinearGradient(cx - 96, 434, cx + 96, 616);
    pedGrad.addColorStop(0, PALETTE.ironMid);
    pedGrad.addColorStop(0.5, PALETTE.ironDark);
    pedGrad.addColorStop(1, "#121417");
    ctx.fillStyle = pedGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Recessed arched relief inside the pedestal base
    traceArchPath(ctx, cx - 34, 520, 68, 86, 34);
    ctx.fillStyle = "#120d09";
    ctx.fill();
    ctx.strokeStyle = PALETTE.ironLight;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Brass bolted floor flange
    drawRoundedRect(ctx, cx - 106, 608, 212, 16, 5);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawRivet(ctx, cx - 90, 616, 3.5);
    drawRivet(ctx, cx + 90, 616, 3.5);

    // Central inspection frame housing (x = 456..706, y = 236..556)
    drawRoundedRect(ctx, 456, 236, 250, 320, 16);
    const frameGrad = ctx.createLinearGradient(456, 236, 706, 556);
    frameGrad.addColorStop(0, "rgba(38, 28, 20, 0.94)");
    frameGrad.addColorStop(1, "rgba(18, 13, 9, 0.96)");
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Horizontal measurement platen / stage connecting incoming belt to diverter
    const platenY = 374;
    const platenH = 48;
    drawRoundedRect(ctx, 452, platenY, 256, platenH, 6);
    ctx.fillStyle = PALETTE.ironMid;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Frosted amber backlit measurement inspection window under the jaws
    const winX = 478;
    const winW = 194;
    const winGrad = ctx.createLinearGradient(winX, platenY, winX + winW, platenY);
    winGrad.addColorStop(0, "#3b2c1a");
    winGrad.addColorStop(0.5, "#6b4f2a");
    winGrad.addColorStop(1, "#3b2c1a");
    ctx.fillStyle = winGrad;
    ctx.fillRect(winX, platenY + 8, winW, platenH - 16);

    // Etched optical alignment crosshairs inside the measurement platen
    ctx.strokeStyle = "rgba(243, 207, 114, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(winX + 6, CALIPER_CFG.centerY);
    ctx.lineTo(winX + winW - 6, CALIPER_CFG.centerY);
    ctx.moveTo(528, platenY + 10);
    ctx.lineTo(528, platenY + platenH - 10);
    ctx.stroke();

    // Corner brass bolts on inspection stage
    drawRivet(ctx, 470, 250, 4);
    drawRivet(ctx, 692, 250, 4);
    drawRivet(ctx, 470, 542, 4);
    drawRivet(ctx, 692, 542, 4);

    drawLabelPlaque(ctx, 466, 240, 134, 18, "MEASUREMENT ZONE", 8.8);

    // Phase 12: Display active part category & tolerance in Measurement Zone
    const measuringPart = getMeasuringPart();
    if (measuringPart && measuringPart.categoryLabel) {
      const catTol = getActiveToleranceMm(measuringPart);
      drawLabelPlaque(
        ctx,
        604,
        240,
        92,
        18,
        `${measuringPart.categoryLabel.toUpperCase()} \u00b1${catTol.toFixed(1)}`,
        8.5,
        null,
        measuringPart.categoryColor || PALETTE.brassBright
      );
    }

    const activeShift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    if (activeShift.progressiveDifficulty && state.gameplay.stage === "active") {
      const progressRatio =
        state.gameplay.totalSupply > 0
          ? clamp(state.gameplay.partsProcessed / state.gameplay.totalSupply, 0, 1)
          : 0;
      const surgePct = Math.round(progressRatio * 100);
      drawLabelPlaque(
        ctx,
        506,
        532,
        150,
        18,
        `SURGE PACE +${surgePct}%`,
        8.2,
        null,
        surgePct >= 65 ? "#f58c73" : PALETTE.brassBright
      );
    }

    ctx.restore();
  }

  /**
   * Draws the horizontal two-jaw shuttle-weft caliper in the center of the
   * workshop, featuring a fixed left jaw, smooth sliding right jaw, millimeter
   * graduated scale, min/max stops, and live tolerance indicator.
   */
  function drawShuttleWeftCaliper(ctx) {
    const fixedX = CALIPER_CFG.fixedJawX;
    const jawX = getAdjustableJawX(state.caliper.currentWidthMm);
    const beamY = CALIPER_CFG.beamY;
    const minX = fixedX + CALIPER_CFG.minWidthMm * CALIPER_CFG.pxPerMm;
    const maxX = fixedX + CALIPER_CFG.maxWidthMm * CALIPER_CFG.pxPerMm;

    const measuredMm = state.gameplay.measuredWidthMm;
    const targetMm = state.gameplay.targetWidthMm;
    const tolMm = state.gameplay.toleranceMm;
    const inTol = state.gameplay.inTolerance;

    const tolMinX = clamp(
      fixedX + (targetMm - tolMm) * CALIPER_CFG.pxPerMm,
      minX,
      maxX
    );
    const tolMaxX = clamp(
      fixedX + (targetMm + tolMm) * CALIPER_CFG.pxPerMm,
      minX,
      maxX
    );

    const beamColor = inTol
      ? "rgba(92, 224, 138, 0.85)"
      : "rgba(243, 207, 114, 0.72)";
    const beamGlowColor = inTol
      ? "rgba(92, 224, 138, 0.24)"
      : "rgba(243, 207, 114, 0.14)";

    ctx.save();

    // Illuminated measurement span between the two jaw inner faces over the platen
    ctx.fillStyle = beamGlowColor;
    ctx.fillRect(fixedX, 376, Math.max(0, jawX - fixedX), 44);

    ctx.strokeStyle = beamColor;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fixedX, CALIPER_CFG.centerY);
    ctx.lineTo(jawX, CALIPER_CFG.centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Horizontal machined steel caliper rail spanning across the inspection bay
    const railX = fixedX - 18;
    const railW = 216;
    const railGrad = ctx.createLinearGradient(railX, beamY - 9, railX, beamY + 9);
    railGrad.addColorStop(0, PALETTE.steelBright);
    railGrad.addColorStop(0.5, PALETTE.steelMid);
    railGrad.addColorStop(1, PALETTE.ironDark);
    drawRoundedRect(ctx, railX, beamY - 9, railW, 18, 4);
    ctx.fillStyle = railGrad;
    ctx.fill();
    ctx.strokeStyle = "#111316";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Brushed top specular highlight & knurled end grips on steel rail
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.fillRect(railX + 8, beamY - 7, railW - 16, 2);
    ctx.strokeStyle = "rgba(20, 24, 28, 0.45)";
    ctx.lineWidth = 1;
    for (let kx = railX + 6; kx <= railX + 16; kx += 3) {
      ctx.beginPath();
      ctx.moveTo(kx, beamY - 6);
      ctx.lineTo(kx, beamY + 6);
      ctx.moveTo(railX + railW - (kx - railX), beamY - 6);
      ctx.lineTo(railX + railW - (kx - railX), beamY + 6);
      ctx.stroke();
    }

    // Graduated Brass & Ivory Millimeter Scale Bar above the rail
    const scaleX = minX - 12;
    const scaleW = maxX - minX + 24;
    const scaleY = beamY + 11;
    const scaleH = 34;

    drawRoundedRect(ctx, scaleX, scaleY, scaleW, scaleH, 4);
    const scaleGrad = ctx.createLinearGradient(scaleX, scaleY, scaleX, scaleY + scaleH);
    scaleGrad.addColorStop(0, PALETTE.ivory);
    scaleGrad.addColorStop(0.8, "#d9c297");
    scaleGrad.addColorStop(1, PALETTE.brassMid);
    ctx.fillStyle = scaleGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Required Tolerance Band highlighted directly on the millimeter scale
    ctx.fillStyle = inTol
      ? "rgba(46, 178, 96, 0.38)"
      : "rgba(217, 164, 65, 0.28)";
    ctx.fillRect(tolMinX, scaleY + 2, Math.max(4, tolMaxX - tolMinX), 11);
    ctx.strokeStyle = inTol ? "#248f4d" : PALETTE.brassDark;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tolMinX, scaleY + 2, Math.max(4, tolMaxX - tolMinX), 11);

    // Millimeter tick marks & numerals (10 mm .. 80 mm)
    ctx.strokeStyle = "#2b1c08";
    ctx.fillStyle = "#2b1c08";
    ctx.font = "bold 8.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let mm = CALIPER_CFG.minWidthMm; mm <= CALIPER_CFG.maxWidthMm; mm += 2) {
      const tx = fixedX + mm * CALIPER_CFG.pxPerMm;
      const isMajor = mm % 10 === 0;
      const tickH = isMajor ? 12 : 6;

      ctx.lineWidth = isMajor ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.moveTo(tx, scaleY + 2);
      ctx.lineTo(tx, scaleY + 2 + tickH);
      ctx.stroke();

      if (isMajor) {
        ctx.fillText(String(mm), tx, scaleY + 17);
      }
    }

    ctx.fillStyle = PALETTE.copperDark;
    ctx.font = "bold 7.2px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText("MM", scaleX + scaleW - 5, scaleY + 18);

    // Physical brass end-stop pins marking minimum (10 mm) and maximum (80 mm)
    drawRivet(ctx, minX - 6, beamY, 4);
    drawRivet(ctx, maxX + 14, beamY, 4);

    // Fixed Left Measuring Jaw (Anvil / N1)
    drawHorizontalJaw(ctx, fixedX, -1, "N1", false, inTol);

    // Adjustable Sliding Right Measuring Jaw (N2)
    const jawActive = state.caliper.hovered || state.caliper.dragging;
    drawHorizontalJaw(ctx, jawX, 1, "N2", jawActive, inTol);

    // Crimson vernier needle pointing down onto the millimeter scale
    ctx.fillStyle = PALETTE.crimson;
    ctx.beginPath();
    ctx.moveTo(jawX, scaleY + 3);
    ctx.lineTo(jawX - 5, scaleY - 5);
    ctx.lineTo(jawX + 5, scaleY - 5);
    ctx.closePath();
    ctx.fill();

    // Target tolerance badge, live difference & millimeter measurement display
    const measuringPart = getMeasuringPart();
    const shift = LEVEL_SHIFTS[state.selectedLevel] || LEVEL_SHIFTS[1];
    const supplyComplete =
      !measuringPart &&
      state.gameplay.partsProcessed >= state.gameplay.totalSupply;
    const targetBadgeText = measuringPart
      ? measuringPart.categoryLabel
        ? `${measuringPart.categoryLabel.toUpperCase()} \u2022 ${targetMm.toFixed(1)} mm (\u00b1${tolMm.toFixed(1)} mm)`
        : `${measuringPart.name.toUpperCase()} \u2022 ${targetMm.toFixed(1)} mm (\u00b1${tolMm.toFixed(1)})`
      : supplyComplete
        ? `SUPPLY COMPLETE \u2022 TARGET ${state.gameplay.acceptedCount}/${shift.targetQuota}`
        : `AWAITING PART (\u00b1${tolMm.toFixed(1)} mm)`;

    drawLabelPlaque(ctx, 472, 434, 218, 22, targetBadgeText, 9);

    // Tolerance hold-to-lock progress bar when matching a part in the caliper
    if (measuringPart && measuringPart.lockTimer > 0) {
      const lockPct = clamp(
        measuringPart.lockTimer / PARTS_CFG.lockHoldSeconds,
        0,
        1
      );
      ctx.fillStyle = "#5ce08a";
      ctx.fillRect(476, 452, 210 * lockPct, 3);
    }

    const diffLabel = measuringPart
      ? `DIFF ${formatSignedDiffMm(state.gameplay.diffMm)} mm`
      : "DIFF -- mm";
    const statusText = measuringPart
      ? inTol
        ? `${diffLabel} \u2022 PASS READY`
        : `${diffLabel} \u2022 OUT OF TOL`
      : "READY FOR PART";
    const statusColor = measuringPart
      ? inTol
        ? "#6ee08e"
        : "#ff9e86"
      : PALETTE.brassBright;

    drawLabelPlaque(
      ctx,
      472,
      460,
      218,
      40,
      `MEASURED: ${measuredMm.toFixed(1)} mm`,
      11.5,
      statusText,
      statusColor
    );

    // Small tolerance indicator LED mounted beside the readout
    if (measuringPart && inTol) {
      const ledGlow = ctx.createRadialGradient(485, 480, 1, 485, 480, 12);
      ledGlow.addColorStop(0, "rgba(92, 224, 138, 0.65)");
      ledGlow.addColorStop(1, "rgba(92, 224, 138, 0)");
      ctx.fillStyle = ledGlow;
      ctx.beginPath();
      ctx.arc(485, 480, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(485, 480, 5, 0, Math.PI * 2);
    ctx.fillStyle = measuringPart
      ? inTol
        ? "#5ce08a"
        : "#b83b2e"
      : "#5e4626";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Interactive on-canvas Measure / Detect button
    drawMeasureButton(ctx, Boolean(measuringPart), inTol);

    ctx.restore();
  }

  function drawMeasureButton(ctx, enabled, inTolerance) {
    const { x, y, w, h } = MEASURE_BTN_CFG;
    const hovered = enabled && state.caliper.measureBtnHovered;

    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 5);

    if (!enabled) {
      ctx.fillStyle = "rgba(30, 20, 14, 0.7)";
      ctx.fill();
      ctx.strokeStyle = "rgba(126, 87, 24, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "rgba(194, 160, 114, 0.55)";
    } else {
      const btnGrad = ctx.createLinearGradient(x, y, x, y + h);
      if (inTolerance) {
        btnGrad.addColorStop(0, hovered ? "#3eb26a" : "#2f8f53");
        btnGrad.addColorStop(1, "#1e5d36");
      } else {
        btnGrad.addColorStop(0, hovered ? "#b3423d" : "#8e2d29");
        btnGrad.addColorStop(1, "#5c1b18");
      }
      ctx.fillStyle = btnGrad;
      ctx.fill();
      ctx.strokeStyle = hovered ? PALETTE.brassBright : PALETTE.brassMid;
      ctx.lineWidth = hovered ? 1.8 : 1.4;
      ctx.stroke();
      ctx.fillStyle = "#fff3d6";
    }

    ctx.font = "bold 10px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      enabled ? "MEASURE PART (ENTER)" : "WAITING FOR PART...",
      x + w / 2,
      y + h / 2 + 0.5
    );
    ctx.restore();
  }

  /**
   * Draws either the fixed left jaw (dir = -1) or adjustable right jaw (dir = +1)
   * with chamfered steel blade, brass carriage, and tactile circular handle.
   */
  function drawHorizontalJaw(ctx, jx, dir, tag, active, inTolerance) {
    const beamY = CALIPER_CFG.beamY;
    const nodeY = CALIPER_CFG.nodeY;
    const nr = CALIPER_CFG.nodeRadius;

    ctx.save();

    // Sculpted machined-steel jaw descending to the measurement platen (y=424)
    ctx.beginPath();
    ctx.moveTo(jx, beamY + 8);
    ctx.lineTo(jx, 424);
    ctx.lineTo(jx + 14 * dir, 412);
    ctx.lineTo(jx + 16 * dir, 344);
    ctx.lineTo(jx + 18 * dir, beamY + 8);
    ctx.closePath();

    const jawGrad = ctx.createLinearGradient(jx - 18, beamY, jx + 18, 424);
    jawGrad.addColorStop(0, PALETTE.steelBright);
    jawGrad.addColorStop(0.55, PALETTE.steelMid);
    jawGrad.addColorStop(1, PALETTE.ironMid);
    ctx.fillStyle = jawGrad;
    ctx.fill();
    ctx.strokeStyle = "#16191e";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Glowing inner-edge tip sensor dot on the measurement platen
    ctx.beginPath();
    ctx.arc(jx, CALIPER_CFG.centerY, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = inTolerance ? "#6ee08e" : PALETTE.brassBright;
    ctx.fill();

    // Brass carriage housing around the horizontal beam
    const carX = dir < 0 ? jx - 20 : jx - 4;
    const carW = 24;
    const carGrad = ctx.createLinearGradient(carX, beamY - 14, carX, beamY + 14);
    carGrad.addColorStop(0, PALETTE.brassBright);
    carGrad.addColorStop(0.5, PALETTE.brassMid);
    carGrad.addColorStop(1, PALETTE.brassDark);
    drawRoundedRect(ctx, carX, beamY - 14, carW, 28, 4);
    ctx.fillStyle = carGrad;
    ctx.fill();
    ctx.strokeStyle = "#2b1c07";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Short brass stem rising to tactile circular node (N1 / N2)
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(jx - 3, nodeY, 6, beamY - 14 - nodeY);

    if (dir > 0) {
      const haloR = active ? 30 : 23;
      const haloColor = inTolerance
        ? `rgba(92, 224, 138, ${active ? 0.65 : 0.38})`
        : `rgba(243, 207, 114, ${active ? 0.65 : 0.32})`;
      const glow = ctx.createRadialGradient(jx, nodeY, 2, jx, nodeY, haloR);
      glow.addColorStop(0, haloColor);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(jx, nodeY, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    const knobGrad = ctx.createRadialGradient(jx - 4, nodeY - 4, 2, jx, nodeY, nr);
    if (dir < 0) {
      knobGrad.addColorStop(0, PALETTE.steelBright);
      knobGrad.addColorStop(0.65, PALETTE.steelMid);
      knobGrad.addColorStop(1, PALETTE.ironMid);
    } else {
      knobGrad.addColorStop(0, active ? "#fff2c2" : PALETTE.brassBright);
      knobGrad.addColorStop(0.6, PALETTE.brassMid);
      knobGrad.addColorStop(1, PALETTE.brassDark);
    }

    ctx.beginPath();
    ctx.arc(jx, nodeY, nr, 0, Math.PI * 2);
    ctx.fillStyle = knobGrad;
    ctx.fill();
    ctx.strokeStyle = active ? "#fff3c4" : "#241605";
    ctx.lineWidth = active ? 2.4 : 1.8;
    ctx.stroke();

    ctx.fillStyle = dir < 0 ? "#121519" : "#221404";
    ctx.font = "bold 9.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tag, jx, nodeY + 0.5);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 8. RIGHT SIDE: Diverter, Upper & Lower Conveyors, Left & Right Output Chutes
  // --------------------------------------------------------------------------

  function drawRightOutputSystem(ctx) {
    // Structural legs supporting the right-side conveyor assembly
    drawWoodBeam(ctx, 782, 488, 16, 100, true);
    drawWoodBeam(ctx, 846, 314, 16, 274, true);

    // Diagonal iron truss strut supporting the cantilevered upper conveyor
    ctx.save();
    ctx.strokeStyle = PALETTE.ironMid;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(854, 420);
    ctx.lineTo(954, 314);
    ctx.stroke();
    ctx.restore();

    // Diverter routing manifold connecting measurement platen to upper & lower lines
    drawDiverterManifold(ctx);

    // Upper Output Conveyor (feeds Right Output Chute)
    drawConveyorBelt(ctx, {
      x: 740,
      y: 276,
      width: 314,
      height: 40,
      rollerCount: 5,
      direction: 1,
      label: "UPPER OUTPUT CONVEYOR",
      labelX: 897,
    });

    // Lower Output Conveyor (feeds Left Output Chute)
    drawConveyorBelt(ctx, {
      x: 740,
      y: 454,
      width: 162,
      height: 40,
      rollerCount: 3,
      direction: 1,
      label: "LOWER OUTPUT CONVEYOR",
      labelX: 821,
    });

    // Second Chute: REJECTED (fed by Lower Output Conveyor)
    drawOutputChute(ctx, {
      variant: "rejected",
      x: 886,
      y: 462,
      width: 120,
      height: 156,
      title: "REJECTED",
      subtitle: "FAIL \u2022 SALVAGE",
      count: state.gameplay.rejectedCount,
      flash: state.chutes.rejectFlash,
    });

    // First Chute: ACCEPTED (fed by Upper Output Conveyor)
    drawOutputChute(ctx, {
      variant: "accepted",
      x: 1042,
      y: 292,
      width: 120,
      height: 326,
      title: "ACCEPTED",
      subtitle: "PASS \u2022 FINE WARP",
      count: state.gameplay.acceptedCount,
      flash: state.chutes.acceptFlash,
    });
  }

  /**
   * Draws the interactive brass-and-iron Y-junction diverter manifold.
   */
  function drawDiverterManifold(ctx) {
    const dx = DIVERTER_CFG.x;
    const dy = DIVERTER_CFG.y;

    ctx.save();

    // Y-shaped steel chute manifold branching up (y=296) and down (y=474)
    ctx.beginPath();
    ctx.moveTo(702, 372);
    ctx.lineTo(748, 276);
    ctx.lineTo(754, 316);
    ctx.lineTo(732, 398);
    ctx.lineTo(754, 454);
    ctx.lineTo(748, 494);
    ctx.lineTo(702, 424);
    ctx.closePath();

    const manGrad = ctx.createLinearGradient(702, 276, 754, 494);
    manGrad.addColorStop(0, PALETTE.ironMid);
    manGrad.addColorStop(0.5, PALETTE.ironDark);
    manGrad.addColorStop(1, PALETTE.ironMid);
    ctx.fillStyle = manGrad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating brass diverter tongue/gate inside the Y-junction
    ctx.save();
    ctx.translate(dx - 8, dy);
    ctx.rotate(state.diverter.angle);

    ctx.fillStyle = state.diverter.hovered ? PALETTE.brassBright : PALETTE.brassMid;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(36, -3);
    ctx.lineTo(36, 3);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2b1c06";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Central pivot hub knob
    ctx.beginPath();
    ctx.arc(dx - 8, dy, 10, 0, Math.PI * 2);
    ctx.fillStyle = state.diverter.hovered ? PALETTE.brassBright : PALETTE.brassMid;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ironDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws two visually distinct output chutes on the right side:
   *  - "accepted": Polished brass & mahogany guild chute with emerald indicator
   *  - "rejected": Stepped dark cast-iron & copper salvage chute with crimson indicator
   */
  function drawOutputChute(ctx, cfg) {
    const { variant, x, y, width, height, title, subtitle, count, flash } = cfg;
    const isAccepted = variant === "accepted";
    const basketH = 64;
    const neckH = height - basketH;
    const catchBounceY = flash > 0 ? Math.sin(flash * Math.PI) * 3 : 0;

    ctx.save();
    if (catchBounceY !== 0) {
      ctx.translate(0, catchBounceY);
    }

    // 1. Flared Hopper Mouth (distinct silhouettes & finishes)
    ctx.beginPath();
    if (isAccepted) {
      // Polished flared brass guild bell
      ctx.moveTo(x - 8, y);
      ctx.lineTo(x + width + 8, y);
      ctx.quadraticCurveTo(x + width - 4, y + 26, x + width - 10, y + 36);
      ctx.lineTo(x + 10, y + 36);
      ctx.quadraticCurveTo(x + 4, y + 26, x - 8, y);
    } else {
      // Stepped industrial cast-iron salvage funnel
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + width + 4, y);
      ctx.lineTo(x + width + 4, y + 12);
      ctx.lineTo(x + width - 10, y + 34);
      ctx.lineTo(x + 10, y + 34);
      ctx.lineTo(x - 4, y + 12);
    }
    ctx.closePath();

    const hopperGrad = ctx.createLinearGradient(x, y, x + width, y);
    if (isAccepted) {
      hopperGrad.addColorStop(0, PALETTE.brassDark);
      hopperGrad.addColorStop(0.48, PALETTE.brassBright);
      hopperGrad.addColorStop(1, PALETTE.brassDark);
    } else {
      hopperGrad.addColorStop(0, PALETTE.ironDark);
      hopperGrad.addColorStop(0.5, PALETTE.ironLight);
      hopperGrad.addColorStop(1, PALETTE.ironDark);
    }
    ctx.fillStyle = hopperGrad;
    ctx.fill();
    ctx.strokeStyle = isAccepted ? "#4a3208" : PALETTE.copperMid;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Caution stripe trim on REJECTED hopper collar
    if (!isAccepted) {
      ctx.fillStyle = PALETTE.ochre;
      for (let sx = x + 6; sx < x + width - 12; sx += 18) {
        ctx.fillRect(sx, y + 5, 9, 4);
      }
    }

    // Dark interior hopper throat (glows subtly on part arrival)
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + 4, width * 0.43, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#100a07";
    ctx.fill();

    // Rim indicator highlight strip on mouth entrance
    ctx.strokeStyle = isAccepted
      ? "rgba(112, 226, 146, 0.55)"
      : "rgba(255, 142, 114, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 12);
    ctx.lineTo(x + width - 12, y + 12);
    ctx.stroke();

    if (flash > 0.02) {
      const glowColor = isAccepted
        ? `rgba(92, 224, 138, ${flash * 0.55})`
        : `rgba(255, 123, 107, ${flash * 0.55})`;
      const throatGlow = ctx.createRadialGradient(
        x + width / 2,
        y + 8,
        4,
        x + width / 2,
        y + 8,
        52
      );
      throatGlow.addColorStop(0, glowColor);
      throatGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = throatGlow;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + 8, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Chute Slide Body
    const bodyX = x + 12;
    const bodyW = width - 24;
    const bodyY = y + 34;
    const bodyH = neckH - 34;

    const neckGrad = ctx.createLinearGradient(bodyX, bodyY, bodyX + bodyW, bodyY);
    if (isAccepted) {
      neckGrad.addColorStop(0, "#3a1e12");
      neckGrad.addColorStop(0.5, "#6b3822");
      neckGrad.addColorStop(1, "#2c160d");
    } else {
      neckGrad.addColorStop(0, PALETTE.ironDark);
      neckGrad.addColorStop(0.45, PALETTE.ironMid);
      neckGrad.addColorStop(1, "#15181c");
    }
    ctx.fillStyle = neckGrad;
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);
    ctx.strokeStyle = isAccepted ? PALETTE.brassMid : PALETTE.ironLight;
    ctx.lineWidth = 2;
    ctx.strokeRect(bodyX, bodyY, bodyW, bodyH);

    // Distinct chute detailing: ACCEPTED gilded downward chevrons vs REJECTED steel rib
    if (isAccepted) {
      ctx.strokeStyle = "rgba(243, 207, 114, 0.35)";
      ctx.lineWidth = 2;
      for (let cy = bodyY + 18; cy < bodyY + 72; cy += 22) {
        ctx.beginPath();
        ctx.moveTo(bodyX + 20, cy);
        ctx.lineTo(bodyX + bodyW / 2, cy + 10);
        ctx.lineTo(bodyX + bodyW - 20, cy);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(bodyX + bodyW / 2 - 3, bodyY + 4, 6, bodyH - 8);
    }

    // Status LED & Banner + Chute Name Plaque on the chute neck
    const plaqueY = isAccepted ? bodyY + 86 : bodyY + 10;
    const ledColor = isAccepted
      ? flash > 0.1
        ? "#8effb0"
        : "#4cd17b"
      : flash > 0.1
        ? "#ff9c8f"
        : "#d15849";

    ctx.fillStyle = isAccepted ? PALETTE.crimson : PALETTE.indigo;
    ctx.fillRect(bodyX + 5, plaqueY, bodyW - 10, 7);

    drawLabelPlaque(
      ctx,
      bodyX + 3,
      plaqueY + 9,
      bodyW - 6,
      30,
      title,
      10,
      subtitle,
      isAccepted ? "#70e292" : "#ff8e72"
    );

    // Indicator lamp beside the chute plaque
    ctx.beginPath();
    ctx.arc(bodyX + 11, plaqueY + 24, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = ledColor;
    ctx.fill();

    // 3. Catch Container at Floor (Guild Chest vs Iron Salvage Crate)
    const binX = x + 4;
    const binY = y + neckH - 4;
    const binW = width - 8;
    const binH = basketH;

    if (isAccepted) {
      // Guild tapestry catch chest with brass straps
      const binGrad = ctx.createLinearGradient(binX, binY, binX + binW, binY);
      binGrad.addColorStop(0, "#4f2d18");
      binGrad.addColorStop(0.5, "#7d4a29");
      binGrad.addColorStop(1, "#3b2011");

      ctx.beginPath();
      ctx.moveTo(binX, binY);
      ctx.lineTo(binX + binW, binY);
      ctx.lineTo(binX + binW - 7, binY + binH);
      ctx.lineTo(binX + 7, binY + binH);
      ctx.closePath();
      ctx.fillStyle = binGrad;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Gold vertical straps & basket weave
      ctx.fillStyle = PALETTE.brassMid;
      ctx.fillRect(binX + 16, binY + 4, 6, binH - 6);
      ctx.fillRect(binX + binW - 22, binY + 4, 6, binH - 6);

      ctx.strokeStyle = "rgba(24, 12, 5, 0.4)";
      ctx.lineWidth = 1.5;
      for (let wy = binY + 14; wy < binY + binH - 6; wy += 12) {
        ctx.beginPath();
        ctx.moveTo(binX + 6, wy);
        ctx.lineTo(binX + binW - 6, wy);
        ctx.stroke();
      }
    } else {
      // Heavy iron-strapped wooden salvage crate
      const crateGrad = ctx.createLinearGradient(binX, binY, binX + binW, binY);
      crateGrad.addColorStop(0, "#26282c");
      crateGrad.addColorStop(0.5, "#3d3129");
      crateGrad.addColorStop(1, "#202226");

      drawRoundedRect(ctx, binX + 2, binY, binW - 4, binH, 3);
      ctx.fillStyle = crateGrad;
      ctx.fill();
      ctx.strokeStyle = PALETTE.ironLight;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Diagonal salvage crate brace & corner bolts
      ctx.strokeStyle = PALETTE.ironLight;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(binX + 8, binY + 8);
      ctx.lineTo(binX + binW - 8, binY + binH - 8);
      ctx.stroke();
      drawRivet(ctx, binX + 10, binY + 12, 2.5);
      drawRivet(ctx, binX + binW - 10, binY + binH - 12, 2.5);
    }

    // Top collar rim on catch container
    drawRoundedRect(ctx, binX - 3, binY - 4, binW + 6, 10, 4);
    ctx.fillStyle = isAccepted ? PALETTE.beamMid : PALETTE.ironMid;
    ctx.fill();
    ctx.strokeStyle = isAccepted ? PALETTE.brassMid : PALETTE.copperMid;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Live Count Plaque mounted cleanly on the front of the catch bin
    drawLabelPlaque(
      ctx,
      binX + 15,
      binY + 22,
      binW - 30,
      21,
      `COUNT: ${count}`,
      10,
      null,
      isAccepted ? "#70e292" : "#ff8e72"
    );

    ctx.restore();
  }

  /**
   * Phase 11 & 13: Draws moving warp thread hazards, nearby alerts & exit beacon.
   */
  function drawMovingWarpThreads(ctx) {
    if (!state.hazards.enabled) {
      return;
    }

    ctx.save();

    let upperAnyDanger = false;
    let upperAnyWarn = false;

    for (const thread of state.hazards.threads) {
      const {
        x,
        topAnchorY,
        botAnchorY,
        hazardY,
        isDangerous,
        isApproaching,
        nearbyPart,
        lane,
      } = thread;

      if (lane === "upper") {
        if (isDangerous) upperAnyDanger = true;
        if (isApproaching) upperAnyWarn = true;
      }

      // Brass upper & lower guide pulley anchors
      drawRivet(ctx, x, topAnchorY, 5.5);
      drawRivet(ctx, x, botAnchorY, 5.5);

      // Taut vertical warp strand with slight tension vibration
      const vib = Math.sin(state.elapsedTime * 18 + thread.id) * 0.8;
      ctx.strokeStyle = isDangerous
        ? "rgba(255, 118, 98, 0.88)"
        : isApproaching
          ? "rgba(255, 198, 94, 0.72)"
          : "rgba(243, 207, 114, 0.42)";
      ctx.lineWidth = isDangerous ? 2.6 : isApproaching ? 2.1 : 1.7;
      ctx.beginPath();
      ctx.moveTo(x, topAnchorY);
      ctx.quadraticCurveTo(x + vib, (topAnchorY + botAnchorY) / 2, x, botAnchorY);
      ctx.stroke();

      // Nearby part pulsing warning ring
      if (nearbyPart) {
        const pulseR = 24 + Math.sin(state.elapsedTime * 16) * 5;
        ctx.strokeStyle = "rgba(255, 128, 96, 0.9)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, hazardY, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Warning halo around active or approaching warp snag shuttle
      if (isDangerous || isApproaching) {
        const glowColor = isDangerous
          ? "rgba(255, 95, 72, 0.65)"
          : "rgba(255, 192, 84, 0.45)";
        const glow = ctx.createRadialGradient(x, hazardY, 2, x, hazardY, 28);
        glow.addColorStop(0, glowColor);
        glow.addColorStop(1, "rgba(255, 95, 72, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, hazardY, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle shimmering vertical trail on moving warp shuttle
      const trailWave = computeThreadWave(
        thread.pattern,
        Math.max(0, state.hazards.waveTime - 0.08),
        thread.speed,
        thread.phase
      );
      const trailY = thread.minY + trailWave * (thread.maxY - thread.minY);
      ctx.fillStyle = isDangerous
        ? "rgba(255, 118, 98, 0.25)"
        : "rgba(243, 207, 114, 0.2)";
      ctx.beginPath();
      ctx.moveTo(x, trailY - 12);
      ctx.lineTo(x + 7, trailY);
      ctx.lineTo(x, trailY + 12);
      ctx.lineTo(x - 7, trailY);
      ctx.closePath();
      ctx.fill();

      // Moving brass-and-crimson warp snag shuttle
      ctx.beginPath();
      ctx.moveTo(x, hazardY - 16);
      ctx.lineTo(x + 9, hazardY);
      ctx.lineTo(x, hazardY + 16);
      ctx.lineTo(x - 9, hazardY);
      ctx.closePath();
      ctx.fillStyle = isDangerous
        ? "#d94338"
        : isApproaching
          ? "#e09a36"
          : PALETTE.brassMid;
      ctx.fill();
      ctx.strokeStyle = isDangerous ? "#ffd6c9" : "#2b1c07";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Lane status tag ("CLEAR" vs "WARN" vs "HAZARD") beside anchor
      const tagY = lane === "lower" ? botAnchorY + 15 : topAnchorY - 15;
      const tagText = nearbyPart
        ? lane === "incoming"
          ? "! HOLD [B] !"
          : "! NEARBY !"
        : isDangerous
          ? "HAZARD"
          : isApproaching
            ? "WARN"
            : "CLEAR";
      const tagColor = isDangerous || nearbyPart
        ? "#ff8e72"
        : isApproaching
          ? "#ffd278"
          : "#70e292";
      drawLabelPlaque(ctx, x - 34, tagY - 7, 68, 14, tagText, 7.6, null, tagColor);
    }

    // Exit Gate Warning Beacon beside the diverter so player spots release windows
    const exitText = upperAnyDanger
      ? "LANE HAZARD"
      : upperAnyWarn
        ? "THREAD WARN"
        : "EXIT CLEAR";
    const exitColor = upperAnyDanger
      ? "#ff8e72"
      : upperAnyWarn
        ? "#ffd278"
        : "#70e292";
    drawLabelPlaque(ctx, 704, 344, 72, 16, exitText, 7.6, null, exitColor);

    // Collision spark bursts on thread snag or obstacle impact
    for (const spark of state.hazards.sparks) {
      const alpha = clamp(spark.timer * 1.6, 0, 1);
      ctx.strokeStyle = `rgba(255, 195, 120, ${alpha})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + spark.timer * 3;
        const r1 = 6;
        const r2 = 22 * (1 - spark.timer * 0.4);
        ctx.beginPath();
        ctx.moveTo(spark.x + Math.cos(a) * r1, spark.y + Math.sin(a) * r1);
        ctx.lineTo(spark.x + Math.cos(a) * r2, spark.y + Math.sin(a) * r2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Phase 16: Draws physical workshop obstacles (Chute Pillar, Diverter Blade
   * Gate, and Loom Tension Press) with matching collision geometry & warnings.
   */
  function drawWorkshopObstacles(ctx) {
    if (!state.hazards.obstacles || state.hazards.obstacles.length === 0) {
      return;
    }

    ctx.save();

    for (const obs of state.hazards.obstacles) {
      if (obs.kind === "chute_divider") {
        // Steel partition wall physically separating Upper and Lower output lanes
        const grad = ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.width, obs.y);
        grad.addColorStop(0, PALETTE.ironDark);
        grad.addColorStop(0.5, PALETTE.ironMid);
        grad.addColorStop(1, PALETTE.ironDark);
        drawRoundedRect(ctx, obs.x, obs.y, obs.width, obs.height, 4);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = PALETTE.brassDark;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        drawRivet(ctx, obs.x + obs.width / 2, obs.y + 10, 2.5);
        drawRivet(ctx, obs.x + obs.width / 2, obs.y + obs.height - 10, 2.5);
      } else if (obs.kind === "diverter_baffle" && obs.isDangerous) {
        const blockY = obs.blockedRoute === "upper" ? 296 : 474;
        const pulse = 0.55 + Math.sin(state.elapsedTime * 18) * 0.35;
        ctx.strokeStyle = `rgba(255, 110, 88, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(obs.x, blockY - 22, obs.width, 44);
        drawLabelPlaque(
          ctx,
          obs.x - 28,
          blockY - 40,
          80,
          14,
          "! GATE BLOCKED !",
          7.3,
          null,
          "#ff8e72"
        );
      } else if (obs.kind === "loom_press") {
        const { x, width, height, currentY, topAnchorY, isDangerous, isApproaching, nearbyPart } = obs;

        // Overhead guide piston rod descending from upper frame
        ctx.fillStyle = PALETTE.steelMid;
        ctx.fillRect(x - 4, topAnchorY, 8, Math.max(4, currentY - topAnchorY));
        drawRivet(ctx, x, topAnchorY, 5);

        if (nearbyPart) {
          const ringR = 24 + Math.sin(state.elapsedTime * 16) * 4;
          ctx.strokeStyle = "rgba(255, 128, 96, 0.9)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, currentY, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Solid beveled cast-iron & brass weft press block
        const bx = x - width / 2;
        const by = currentY - height / 2;
        drawRoundedRect(ctx, bx, by, width, height, 4);
        ctx.fillStyle = isDangerous
          ? "#a8332a"
          : isApproaching
            ? "#b57824"
            : PALETTE.brassMid;
        ctx.fill();
        ctx.strokeStyle = isDangerous ? "#ffd6c9" : "#241605";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Hazard chevron stripe along bottom edge of press head
        ctx.fillStyle = isDangerous ? "#ffd6c9" : "#22160a";
        ctx.fillRect(bx + 3, by + height - 5, width - 6, 3);

        const pressTag = nearbyPart
          ? "! PRESS !"
          : isDangerous
            ? "PRESS"
            : isApproaching
              ? "WARN"
              : "OPEN";
        const pressColor =
          isDangerous || nearbyPart
            ? "#ff8e72"
            : isApproaching
              ? "#ffd278"
              : "#70e292";
        drawLabelPlaque(ctx, x - 30, topAnchorY - 22, 60, 14, pressTag, 7.6, null, pressColor);
      }
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Phase 6: Workshop Parts Rendering
  // --------------------------------------------------------------------------

  /**
   * Renders incoming, measuring, and exiting textile parts with distinct
   * procedural silhouettes, width tags, and entry/chute clipping.
   */
  function drawWorkshopParts(ctx) {
    if (state.parts.items.length === 0 && !state.parts.feedback) {
      return;
    }

    ctx.save();

    // Clip parts cleanly at the entry gate archway exit on the left (x >= 112)
    ctx.beginPath();
    ctx.rect(112, 240, CANVAS_WIDTH - 112, 340);
    ctx.clip();

    for (const part of state.parts.items) {
      drawSingleWorkshopPart(ctx, part);
    }

    ctx.restore();

    // Prominent PASS / FAIL detection feedback stamp above the inspection bay
    if (state.parts.feedback) {
      const fb = state.parts.feedback;
      ctx.save();
      ctx.globalAlpha = clamp(fb.timer * 1.5, 0, 1);

      drawRoundedRect(ctx, 458, 196, 246, 36, 7);
      ctx.fillStyle = "rgba(18, 11, 7, 0.95)";
      ctx.fill();
      ctx.strokeStyle = fb.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fb.color;
      ctx.font = "bold 11.5px Georgia, serif";
      ctx.fillText(fb.headline, 581, 208);

      ctx.fillStyle = PALETTE.parchment;
      ctx.font = "10px Georgia, serif";
      ctx.fillText(fb.detail, 581, 223);
      ctx.restore();
    }
  }

  /**
   * Draws an individual workshop part whose exact pixel width matches widthMm * 2.
   */
  function drawSingleWorkshopPart(ctx, part) {
    const x = part.leftX;
    const w = part.widthPx;
    const h = part.heightPx;
    const beltBob =
      part.phase === "incoming" && !state.parts.incomingBeltStopped
        ? Math.sin(state.elapsedTime * 8 + part.id) * 0.75
        : 0;
    const cy = part.y + beltBob;
    const top = cy - h / 2;

    ctx.save();
    ctx.globalAlpha = part.alpha;
    if (part.rotation) {
      const centerX = x + w / 2;
      ctx.translate(centerX, cy);
      ctx.rotate(part.rotation);
      ctx.translate(-centerX, -cy);
    }

    // Soft drop shadow on belt/platen beneath the part
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    drawRoundedRect(ctx, x + 2, top + 4, w, h, 4);
    ctx.fill();

    // Phase 16: Highlight part with clear pulsing warning halo before dangerous collision
    if (part.imminentHazard && !part.collided) {
      const pulse = 0.55 + Math.sin(state.elapsedTime * 20) * 0.35;
      ctx.strokeStyle = `rgba(255, 118, 86, ${pulse})`;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, x - 4, top - 4, w + 8, h + 8, 6);
      ctx.stroke();
    } else if (part.collided) {
      ctx.strokeStyle = "rgba(255, 76, 62, 0.9)";
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, x - 3, top - 3, w + 6, h + 6, 5);
      ctx.stroke();
    }

    if (part.type === "shuttle") {
      // Pointed wooden boat shuttle with brass tips and recessed yarn spool
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.quadraticCurveTo(x + w * 0.2, top, x + w * 0.5, top);
      ctx.quadraticCurveTo(x + w * 0.8, top, x + w, cy);
      ctx.quadraticCurveTo(x + w * 0.8, top + h, x + w * 0.5, top + h);
      ctx.quadraticCurveTo(x + w * 0.2, top + h, x, cy);
      ctx.closePath();
      ctx.fillStyle = PALETTE.beamLight;
      ctx.fill();
      ctx.strokeStyle = PALETTE.beamDark;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Brass nose caps
      ctx.fillStyle = PALETTE.brassMid;
      ctx.fillRect(x + 1, cy - 3, 5, 6);
      ctx.fillRect(x + w - 6, cy - 3, 5, 6);

      // Recessed yarn core
      drawRoundedRect(ctx, x + w * 0.24, cy - 5, w * 0.52, 10, 3);
      ctx.fillStyle = part.accent;
      ctx.fill();
    } else if (part.type === "bobbin") {
      // Turned oak flanges on both ends + wound yarn cylinder
      const flangeW = Math.max(5, Math.min(8, w * 0.14));
      ctx.fillStyle = part.accent;
      ctx.fillRect(x + flangeW, top + 4, w - flangeW * 2, h - 8);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1;
      for (let tx = x + flangeW + 4; tx < x + w - flangeW - 2; tx += 5) {
        ctx.beginPath();
        ctx.moveTo(tx, top + 5);
        ctx.lineTo(tx, top + h - 5);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.beamLight;
      ctx.fillRect(x, top, flangeW, h);
      ctx.fillRect(x + w - flangeW, top, flangeW, h);
      ctx.strokeStyle = PALETTE.beamDark;
      ctx.strokeRect(x, top, flangeW, h);
      ctx.strokeRect(x + w - flangeW, top, flangeW, h);
    } else if (part.type === "reed") {
      // Wooden & brass weaving reed comb with steel vertical teeth
      drawRoundedRect(ctx, x, top, w, h, 3);
      ctx.fillStyle = PALETTE.beamMid;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#1c140e";
      ctx.fillRect(x + 4, top + 5, w - 8, h - 10);
      ctx.strokeStyle = PALETTE.steelBright;
      ctx.lineWidth = 1.2;
      for (let rx = x + 7; rx < x + w - 5; rx += 4.5) {
        ctx.beginPath();
        ctx.moveTo(rx, top + 5);
        ctx.lineTo(rx, top + h - 5);
        ctx.stroke();
      }
    } else if (part.type === "weight") {
      // Beveled industrial brass tension block
      const blockGrad = ctx.createLinearGradient(x, top, x, top + h);
      blockGrad.addColorStop(0, PALETTE.brassBright);
      blockGrad.addColorStop(0.5, PALETTE.brassMid);
      blockGrad.addColorStop(1, PALETTE.brassDark);
      drawRoundedRect(ctx, x, top, w, h, 4);
      ctx.fillStyle = blockGrad;
      ctx.fill();
      ctx.strokeStyle = "#2b1c07";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = PALETTE.ironDark;
      ctx.fillRect(x + 6, cy - 2.5, Math.max(4, w - 12), 5);
    } else {
      // Jacquard punched tapestry card with corner clasps
      drawRoundedRect(ctx, x, top, w, h, 3);
      ctx.fillStyle = PALETTE.ivory;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = part.accent;
      ctx.fillRect(x + 3, top + 3, 5, h - 6);
      ctx.fillRect(x + w - 8, top + 3, 5, h - 6);

      ctx.fillStyle = "#2b1c08";
      for (let hx = x + 13; hx < x + w - 11; hx += 8) {
        ctx.beginPath();
        ctx.arc(hx, cy - 4, 1.8, 0, Math.PI * 2);
        ctx.arc(hx, cy + 4, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Stamp category & actual millimeter width tag above incoming/measuring parts
    if (part.phase !== "exiting" && part.phase !== "failed_collision") {
      ctx.font = "bold 9px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = "rgba(18, 11, 7, 0.88)";
      const tagText = part.imminentHazard
        ? "! HAZARD !"
        : part.categoryShort
          ? `${part.categoryShort} ${part.widthMm}mm`
          : `${part.widthMm}mm`;
      const tagW = part.imminentHazard ? 62 : part.categoryShort ? 58 : 36;
      const tagX = x + w / 2 - tagW / 2;
      drawRoundedRect(ctx, tagX, top - 16, tagW, 13, 3);
      ctx.fill();
      ctx.fillStyle = part.imminentHazard
        ? "#ff8e72"
        : part.phase === "measuring" && state.gameplay.inTolerance
          ? "#6ee08e"
          : part.categoryColor || PALETTE.brassBright;
      ctx.fillText(tagText, x + w / 2, top - 4.5);
    }

    ctx.restore();
  }

  /**
   * Phase 17: Renders lightweight pulse rings, particle sparks, and floating badges.
   */
  function drawVisualEffects(ctx) {
    if (
      state.effects.rings.length === 0 &&
      state.effects.particles.length === 0
    ) {
      return;
    }

    ctx.save();

    for (const ring of state.effects.rings) {
      const alpha = clamp(ring.life / ring.maxLife, 0, 1);
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const pt of state.effects.particles) {
      const alpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fill();

      if (pt.text) {
        ctx.font = "bold 10px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(pt.text, pt.x, pt.y - 6);
      }
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 9. Warm Industrial Lighting, Dust Motes & Title Plaque
  // --------------------------------------------------------------------------

  function drawWarmLightingAndAtmosphere(ctx) {
    const lamps = [278, 572, 922];
    const flicker = state.settings.highAtmosphere
      ? 0.94 + Math.sin(state.elapsedTime * 3.2) * 0.04
      : 0.96;

    ctx.save();

    for (const lx of lamps) {
      // Soft radial overhead warm light cone
      const coneGrad = ctx.createRadialGradient(lx, 86, 10, lx, 340, 360);
      coneGrad.addColorStop(0, `rgba(255, 208, 122, ${0.22 * flicker})`);
      coneGrad.addColorStop(0.5, `rgba(235, 162, 72, ${0.08 * flicker})`);
      coneGrad.addColorStop(1, "rgba(235, 162, 72, 0)");

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(lx - 22, 82);
      ctx.lineTo(lx + 22, 82);
      ctx.lineTo(lx + 240, 580);
      ctx.lineTo(lx - 240, 580);
      ctx.closePath();
      ctx.fill();

      // Iron chain descending from ceiling beam
      ctx.strokeStyle = PALETTE.ironLight;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(lx, 46);
      ctx.lineTo(lx, 70);
      ctx.stroke();

      // Warm glowing filament bulb
      ctx.beginPath();
      ctx.arc(lx, 86, 9, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 234, 174, ${0.95 * flicker})`;
      ctx.fill();

      // Flared copper/enamel industrial lamp shade
      ctx.beginPath();
      ctx.moveTo(lx - 28, 84);
      ctx.lineTo(lx - 9, 68);
      ctx.lineTo(lx + 9, 68);
      ctx.lineTo(lx + 28, 84);
      ctx.closePath();
      ctx.fillStyle = PALETTE.copperMid;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Floating illuminated textile dust motes (toggled via Settings)
    if (state.settings.highAtmosphere) {
      for (const mote of state.dustMotes) {
        ctx.fillStyle = `rgba(255, 224, 165, ${mote.alpha})`;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle atmospheric workshop edge vignette
    const vignette = ctx.createRadialGradient(
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      280,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      740
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(8, 4, 2, 0.42)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Phase 16: Brief crimson perimeter flash upon obstacle or warp collision
    if (state.hazards.collisionFlashTimer > 0) {
      const flashAlpha = clamp(state.hazards.collisionFlashTimer * 0.85, 0, 0.38);
      const hitGrad = ctx.createRadialGradient(
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2,
        240,
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2,
        680
      );
      hitGrad.addColorStop(0, "rgba(255, 68, 52, 0)");
      hitGrad.addColorStop(1, `rgba(255, 68, 52, ${flashAlpha})`);
      ctx.fillStyle = hitGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    ctx.restore();
  }

  /**
   * Draws the engraved brass-and-oak workshop title plaque along the top beam.
   */
  function drawWorkshopTitlePlaque(ctx) {
    const w = 264;
    const h = 34;
    const x = (CANVAS_WIDTH - w) / 2;
    const y = 7;

    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = "#1e120a";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRivet(ctx, x + 12, y + h / 2, 2.5);
    drawRivet(ctx, x + w - 12, y + h / 2, 2.5);

    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = "bold 18px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LOOM CALIPER", CANVAS_WIDTH / 2, y + h / 2 + 1);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Shared Procedural Drawing Helpers
  // --------------------------------------------------------------------------

  /**
   * Draws a conveyor belt track with wrought-iron housing, moving canvas slats,
   * brass guide rails, rotating rollers, and a nameplate plaque.
   */
  function drawConveyorBelt(ctx, cfg) {
    const {
      x,
      y,
      width,
      height,
      rollerCount,
      direction,
      beltOffset,
      label,
      labelX,
    } = cfg;
    const activeOffset = beltOffset !== undefined ? beltOffset : state.beltOffset;

    ctx.save();

    // Outer rounded cast-iron conveyor frame
    const frameGrad = ctx.createLinearGradient(x, y, x, y + height);
    frameGrad.addColorStop(0, PALETTE.ironLight);
    frameGrad.addColorStop(0.5, PALETTE.ironMid);
    frameGrad.addColorStop(1, PALETTE.ironDark);

    drawRoundedRect(ctx, x, y, width, height, height / 2);
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.strokeStyle = "#101216";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner moving woven belt channel
    const trackX = x + 20;
    const trackW = width - 40;
    const trackY = y + 5;
    const trackH = height - 10;

    ctx.fillStyle = "#1b1613";
    ctx.fillRect(trackX, trackY, trackW, trackH);

    // Clipped animated slats & chevrons
    ctx.save();
    ctx.beginPath();
    ctx.rect(trackX, trackY, trackW, trackH);
    ctx.clip();

    const spacing = 32;
    const offset = direction >= 0 ? activeOffset : spacing - activeOffset;
    for (let sx = trackX - spacing + offset; sx < trackX + trackW + spacing; sx += spacing) {
      ctx.fillStyle = "#3a2f25";
      ctx.fillRect(sx, trackY + 2, 7, trackH - 4);
      ctx.fillStyle = "rgba(243, 207, 114, 0.16)";
      ctx.fillRect(sx, trackY + 2, 2, trackH - 4);

      ctx.strokeStyle = "rgba(201, 148, 53, 0.36)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx + 14, trackY + 7);
      ctx.lineTo(sx + 20, trackY + trackH / 2);
      ctx.lineTo(sx + 14, trackY + trackH - 7);
      ctx.stroke();
    }
    ctx.restore();

    // Top & bottom brass guide rails with end rivets
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(trackX, y + 2, trackW, 3);
    ctx.fillRect(trackX, y + height - 5, trackW, 3);
    ctx.fillStyle = "rgba(245, 214, 130, 0.25)";
    ctx.fillRect(trackX, y + 2, trackW, 1);
    drawRivet(ctx, x + 7, y + height / 2, 2.2);
    drawRivet(ctx, x + width - 7, y + height / 2, 2.2);

    // Animated drive & idler rollers
    for (let i = 0; i < rollerCount; i++) {
      const rx = x + 20 + ((width - 40) * i) / (rollerCount - 1);
      const ry = y + height / 2;
      const r = i === 0 || i === rollerCount - 1 ? height * 0.32 : height * 0.18;
      drawRoller(ctx, rx, ry, r, activeOffset * 0.14 * direction);
    }

    // Small engraved brass label tag above belt
    if (label) {
      drawLabelPlaque(ctx, labelX - 78, y - 22, 156, 18, label, 9);
    }

    ctx.restore();
  }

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

    ctx.strokeStyle = "rgba(0, 0, 0, 0.48)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = "rgba(20, 10, 4, 0.24)";
    ctx.lineWidth = 1;
    if (vertical) {
      for (let gx = x + 5; gx < x + w - 4; gx += 6) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 4);
        ctx.lineTo(gx, y + h - 4);
        ctx.stroke();
      }
    } else {
      for (let gy = y + 6; gy < y + h - 4; gy += 8) {
        ctx.beginPath();
        ctx.moveTo(x + 4, gy);
        ctx.lineTo(x + w - 4, gy);
        ctx.stroke();
      }
    }
  }

  function drawTimberBrace(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = PALETTE.beamMid;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRivet(ctx, (x1 + x2) / 2, (y1 + y2) / 2, 3);
    ctx.restore();
  }

  function drawSpokedWheel(ctx, cx, cy, r, angle, rimColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2));
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fill();
    ctx.restore();
  }

  function drawGear(ctx, cx, cy, radius, teeth, angle, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = "#2b1b06";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const r = i % 2 === 0 ? radius + 4 : radius - 2;
      const a = (i * Math.PI) / teeth;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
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
    ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fill();
    ctx.restore();
  }

  function drawLabelPlaque(ctx, x, y, w, h, title, fontSize, subtitle, titleColor) {
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 4);
    ctx.fillStyle = "rgba(18, 11, 7, 0.9)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = titleColor || PALETTE.brassBright;
    ctx.font = `bold ${fontSize}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (subtitle) {
      ctx.fillText(title, x + w / 2, y + h * 0.36);
      ctx.fillStyle = PALETTE.parchment;
      ctx.font = `${Math.max(8, fontSize - 1.5)}px Georgia, serif`;
      ctx.fillText(subtitle, x + w / 2, y + h * 0.72);
    } else {
      ctx.fillText(title, x + w / 2, y + h / 2 + 0.5);
    }
    ctx.restore();
  }

  function drawRivet(ctx, cx, cy, radius) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function traceArchPath(ctx, x, y, w, h, r) {
    const archRadius = Math.min(r, w / 2);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + archRadius);
    ctx.arc(x + archRadius, y + archRadius, archRadius, Math.PI, Math.PI * 1.5);
    ctx.lineTo(x + w - archRadius, y);
    ctx.arc(x + w - archRadius, y + archRadius, archRadius, Math.PI * 1.5, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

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

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // Boot once DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
