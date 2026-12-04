(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const els = {};
  const app = {
    progress: null,
    mode: 'free',
    variantId: 'classic',
    endgameCatId: 'linear_mate',
    endgameDrillId: 'linear_1_guided',
    endgameHintOpen: true,
    endgameCoachMove: null,
    endgamePromoPending: 0,
    sideChoice: 'white',
    nextAutoSide: 'w',
    humanColor: 'w',
    aiColor: 'b',
    flipped: false,
    state: null,
    undoStack: [],
    selectedSq: null,
    pendingPush: null,
    swapFirstSq: null,
    pendingPromoMoves: null,
    aiThinking: false,
    searchToken: 0,
    inspectedPieceKind: null,
    currentMood: 'idle',
    dragStartSq: null,
    gameScored: false,
    renderedMascotKey: '',
    activeFlights: [],
    flightHiddenKeys: new Set(),
    lastPath: null
  };

  function cacheDom() {
    els.body = document.body;
    els.variantSelect = document.getElementById('variantSelect');
    els.sideSelect = document.getElementById('sideSelect');
    els.variantRibbon = document.getElementById('variantRibbon');
    els.btnProgression = document.getElementById('btnProgression');
    els.headerRankIcon = document.getElementById('headerRankIcon');
    els.headerRankText = document.getElementById('headerRankText');
    els.btnEndgameMode = document.getElementById('btnEndgameMode');
    els.endgameModeBtnText = document.getElementById('endgameModeBtnText');
    els.btnSound = document.getElementById('btnSound');
    els.btnHelp = document.getElementById('btnHelp');

    els.tierBadge = document.getElementById('tierBadge');
    els.mascotName = document.getElementById('mascotName');
    els.mascotTitle = document.getElementById('mascotTitle');
    els.aiSpecBadge = document.getElementById('aiSpecBadge');
    els.mascotPortraitBtn = document.getElementById('mascotPortraitBtn');
    els.mascotPortrait = document.getElementById('mascotPortrait');
    els.mascotMoodTag = document.getElementById('mascotMoodTag');
    els.pawGauge = document.getElementById('pawGauge');
    els.xpFill = document.getElementById('xpFill');
    els.playerStatsSummary = document.getElementById('playerStatsSummary');
    els.nextTierHint = document.getElementById('nextTierHint');
    els.speechBubble = document.getElementById('speechBubble');
    els.speechText = document.getElementById('speechText');

    els.btnNewGame = document.getElementById('btnNewGame');
    els.btnUndo = document.getElementById('btnUndo');
    els.btnFlip = document.getElementById('btnFlip');
    els.btnHints = document.getElementById('btnHints');
    els.capturedByAi = document.getElementById('capturedByAi');
    els.capturedByPlayer = document.getElementById('capturedByPlayer');
    els.aiAdvBadge = document.getElementById('aiAdvBadge');
    els.playerAdvBadge = document.getElementById('playerAdvBadge');

    els.activeVariantName = document.getElementById('activeVariantName');
    els.boardSizeBadge = document.getElementById('boardSizeBadge');
    els.turnDot = document.getElementById('turnDot');
    els.turnStatusText = document.getElementById('turnStatusText');
    els.arimaaBar = document.getElementById('arimaaBar');
    els.arimaaStepPips = document.getElementById('arimaaStepPips');
    els.arimaaStepText = document.getElementById('arimaaStepText');
    els.arimaaHintText = document.getElementById('arimaaHintText');
    els.btnArimaaSwap = document.getElementById('btnArimaaSwap');
    els.btnArimaaUndoStep = document.getElementById('btnArimaaUndoStep');
    els.btnArimaaEndTurn = document.getElementById('btnArimaaEndTurn');
    els.endgameBar = document.getElementById('endgameBar');
    els.endgameLevelBadge = document.getElementById('endgameLevelBadge');
    els.endgameDrillTitle = document.getElementById('endgameDrillTitle');
    els.endgameGoalChip = document.getElementById('endgameGoalChip');
    els.endgameMovesChip = document.getElementById('endgameMovesChip');
    els.endgameLevelsStrip = document.getElementById('endgameLevelsStrip');
    els.endgameHintBox = document.getElementById('endgameHintBox');
    els.endgameHintText = document.getElementById('endgameHintText');
    els.endgameCoachNote = document.getElementById('endgameCoachNote');
    els.btnEndgameHint = document.getElementById('btnEndgameHint');
    els.btnEndgameSuggestMove = document.getElementById('btnEndgameSuggestMove');
    els.btnEndgameRestart = document.getElementById('btnEndgameRestart');
    els.btnEndgameNext = document.getElementById('btnEndgameNext');
    els.specialAlert = document.getElementById('specialAlert');
    els.boardFrame = document.getElementById('boardFrame');
    els.boardMount = document.getElementById('boardMount');

    els.variantTagChip = document.getElementById('variantTagChip');
    els.variantSummary = document.getElementById('variantSummary');
    els.variantRulesList = document.getElementById('variantRulesList');
    els.pieceGuidePills = document.getElementById('pieceGuidePills');
    els.pieceMiniGrid = document.getElementById('pieceMiniGrid');
    els.piecePreviewTitle = document.getElementById('piecePreviewTitle');
    els.piecePreviewDesc = document.getElementById('piecePreviewDesc');
    els.moveCountChip = document.getElementById('moveCountChip');
    els.moveHistoryList = document.getElementById('moveHistoryList');

    els.promotionModal = document.getElementById('promotionModal');
    els.promotionChoices = document.getElementById('promotionChoices');
    els.gameOverModal = document.getElementById('gameOverModal');
    els.gameOverPortrait = document.getElementById('gameOverPortrait');
    els.gameOverTitle = document.getElementById('gameOverTitle');
    els.gameOverReason = document.getElementById('gameOverReason');
    els.gameOverQuip = document.getElementById('gameOverQuip');
    els.gameOverXpBox = document.getElementById('gameOverXpBox');
    els.btnModalNextDrill = document.getElementById('btnModalNextDrill');
    els.btnPlayAgain = document.getElementById('btnPlayAgain');
    els.btnSwitchVariant = document.getElementById('btnSwitchVariant');

    els.progressionModal = document.getElementById('progressionModal');
    els.btnCloseProg = document.getElementById('btnCloseProg');
    els.progStatsRow = document.getElementById('progStatsRow');
    els.difficultyModeSelect = document.getElementById('difficultyModeSelect');
    els.quickDifficultySelect = document.getElementById('quickDifficultySelect');
    els.btnResetProgress = document.getElementById('btnResetProgress');
    els.tiersShowcase = document.getElementById('tiersShowcase');
    els.variantMasteryGrid = document.getElementById('variantMasteryGrid');

    els.helpModal = document.getElementById('helpModal');
    els.btnCloseHelp = document.getElementById('btnCloseHelp');
  }

  function activeTier() {
    return CC.getActiveTierNumber(app.progress);
  }

  function activeTierCfg() {
    return CC.getTierConfig(activeTier());
  }

  function setSpeech(text, mood, actionAnim) {
    if (mood) app.currentMood = mood;
    els.speechText.textContent = text;
    els.speechBubble.classList.remove('pop');
    void els.speechBubble.offsetWidth;
    els.speechBubble.classList.add('pop');
    renderMascot();
    if (actionAnim) triggerMascotAction(actionAnim);
  }

  function triggerMascotAction(cls) {
    const el = els.mascotPortrait;
    if (!el) return;
    el.classList.remove('anim-hop', 'anim-gasp', 'anim-boop', 'anim-chuckle');
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function populateDifficultyControls() {
    const modeVal = (app.progress && app.progress.difficultyMode) || 'auto';
    [els.quickDifficultySelect, els.difficultyModeSelect].forEach(function (sel) {
      if (!sel) return;
      sel.innerHTML = '';
      const autoOpt = document.createElement('option');
      autoOpt.value = 'auto';
      autoOpt.textContent = 'Auto (Adaptive)';
      sel.appendChild(autoOpt);

      CC.TIERS.forEach(function (t) {
        const opt = document.createElement('option');
        opt.value = String(t.tier);
        const depthTag = (t.depthLabel || '').split(' • ')[0];
        opt.textContent = `Lv ${t.tier}: ${t.name}${depthTag ? ' (' + depthTag + ')' : ''}`;
        sel.appendChild(opt);
      });
      sel.value = modeVal;
    });
  }

  function setDifficultyMode(modeVal) {
    app.progress.difficultyMode = modeVal || 'auto';
    CC.saveProgress(app.progress);
    populateDifficultyControls();
    renderMascot();
    if (!els.progressionModal.classList.contains('hidden')) {
      openProgressionModal();
    }
  }

  function renderMascot() {
    const tier = activeTier();
    const cfg = activeTierCfg();
    const vTier = cfg.visualTier || Math.min(6, tier);
    const mood = app.aiThinking ? 'thinking' : app.currentMood;
    const key = tier + ':' + mood;

    els.body.setAttribute('data-tier', String(vTier));
    els.tierBadge.textContent = `Level ${tier} / ${CC.TIERS.length}`;
    els.mascotName.textContent = 'Pippin Paws';
    els.mascotTitle.textContent = cfg.title;
    els.aiSpecBadge.textContent = cfg.depthLabel;
    if (app.renderedMascotKey !== key) {
      els.mascotPortrait.innerHTML = CC.renderMascotSvg(tier, mood);
      app.renderedMascotKey = key;
    }
    els.mascotPortrait.classList.toggle('thinking', app.aiThinking);

    const moodLabels = {
      idle: cfg.moodDefault,
      thinking: 'Calculating Paws...',
      happy: 'Cheerful!',
      smug: 'Extra Sassy',
      shocked: 'Whiskers Shook!',
      sweating: 'Nervous Fluff!',
      victory: 'Victory Dance!',
      defeat: 'Bamboozled!'
    };
    els.mascotMoodTag.textContent = moodLabels[mood] || cfg.moodDefault;

    // Paw Gauge (6 visual pips scaled cleanly across levels)
    let pawsHtml = '';
    for (let i = 1; i <= 6; i++) {
      pawsHtml += `<span class="paw-pip ${i <= vTier ? 'lit' : ''}">🐾</span>`;
    }
    els.pawGauge.innerHTML = pawsHtml;

    const nextInfo = CC.getNextTierProgress(app.progress);
    els.xpFill.style.width = nextInfo.percent + '%';
    els.playerStatsSummary.textContent = `${app.progress.wins}W • ${app.progress.losses}L • ${app.progress.draws}D`;
    els.nextTierHint.textContent = app.progress.difficultyMode === 'auto'
      ? nextInfo.label
      : 'Manual Level Selected';

    els.headerRankIcon.textContent = cfg.icon;
    els.headerRankText.textContent = `Lv ${tier} • ${app.progress.rating}`;
    if (els.quickDifficultySelect) {
      els.quickDifficultySelect.value = app.progress.difficultyMode || 'auto';
    }
  }

  function getActiveEndgameCat() {
    return CC.getEndgameCategory(app.endgameCatId);
  }

  function getActiveEndgameDrill() {
    return CC.getEndgameDrill(app.endgameCatId, app.endgameDrillId);
  }

  function isEndgameCatMastered(catId) {
    const cat = CC.getEndgameCategory(catId);
    const solvedMap = (app.progress && app.progress.completedEndgames) || {};
    return cat.drills.every(function (d) { return !!solvedMap[d.id]; });
  }

  function getNextEndgameTarget() {
    const cat = getActiveEndgameCat();
    const idx = cat.drills.findIndex(function (d) { return d.id === app.endgameDrillId; });
    if (idx >= 0 && idx + 1 < cat.drills.length) {
      return { catId: cat.id, drillId: cat.drills[idx + 1].id, drill: cat.drills[idx + 1], isLevelUp: false };
    }
    const cIdx = CC.ENDGAME_CATEGORIES.findIndex(function (c) { return c.id === cat.id; });
    if (cIdx >= 0 && cIdx + 1 < CC.ENDGAME_CATEGORIES.length) {
      const nextCat = CC.ENDGAME_CATEGORIES[cIdx + 1];
      return { catId: nextCat.id, drillId: nextCat.drills[0].id, drill: nextCat.drills[0], isLevelUp: true };
    }
    return null;
  }

  function isGuidedDrill(drill) {
    return !!(drill && drill.showNextMove);
  }

  function populateVariantControls() {
    els.variantSelect.innerHTML = '';
    els.variantRibbon.innerHTML = '';

    CC.VARIANTS.forEach(function (v) {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = `${v.icon} ${v.name}`;
      els.variantSelect.appendChild(opt);
    });
    els.variantSelect.value = app.variantId;

    const isEndgame = app.mode === 'endgame';
    if (els.btnEndgameMode) {
      els.btnEndgameMode.classList.toggle('active', isEndgame);
      els.endgameModeBtnText.textContent = isEndgame ? 'Back to Free Play' : 'Endgame Practice';
    }

    els.variantRibbon.classList.toggle('endgame-ladder', isEndgame);

    if (isEndgame && CC.ENDGAME_CATEGORIES) {
      const solvedMap = (app.progress && app.progress.completedEndgames) || {};
      CC.ENDGAME_CATEGORIES.forEach(function (cat, catIdx) {
        if (catIdx > 0) {
          const prevDone = isEndgameCatMastered(CC.ENDGAME_CATEGORIES[catIdx - 1].id);
          const conn = document.createElement('span');
          conn.className = 'ladder-connector' + (prevDone ? ' done' : '');
          conn.setAttribute('aria-hidden', 'true');
          els.variantRibbon.appendChild(conn);
        }

        const catDone = isEndgameCatMastered(cat.id);
        const isActive = cat.id === app.endgameCatId;
        const solvedCount = cat.drills.filter(function (d) { return !!solvedMap[d.id]; }).length;

        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'ladder-node' + (isActive ? ' active' : '') + (catDone ? ' done' : '');
        node.dataset.endgameCat = cat.id;

        const numGlyph = catDone ? '✓' : String(cat.levelNum || (catIdx + 1));
        const shortLbl = cat.shortName.replace(/^\d+\.\s*/, '');
        const segsHtml = cat.drills.map(function (d) {
          const segDone = !!solvedMap[d.id];
          const segCur = isActive && d.id === app.endgameDrillId;
          return `<span class="ladder-seg${segDone ? ' filled' : ''}${segCur ? ' current' : ''}"></span>`;
        }).join('');

        node.innerHTML = `<span class="ladder-num">${numGlyph}</span><span class="ladder-meta"><span>${shortLbl}</span><span class="ladder-segs" title="${solvedCount}/4 stages completed">${segsHtml}</span></span>`;
        node.addEventListener('click', function () {
          startEndgameDrill(cat.id, cat.drills[0].id);
        });
        els.variantRibbon.appendChild(node);
      });
      return;
    }

    CC.VARIANTS.forEach(function (v) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'variant-chip' + (v.id === app.variantId ? ' active' : '');
      chip.dataset.variant = v.id;
      const won = app.progress.masteredVariants && app.progress.masteredVariants[v.id];
      chip.innerHTML = `<span>${v.icon}</span><span>${v.shortName}</span>${won ? '<span class="mastered-dot" title="Beaten!">⭐</span>' : ''}`;
      chip.addEventListener('click', function () {
        selectVariant(v.id);
      });
      els.variantRibbon.appendChild(chip);
    });
  }

  function renderPieceGuidePills(pieceKinds) {
    els.pieceGuidePills.innerHTML = '';
    pieceKinds.forEach(function (kind, idx) {
      const info = CC.PIECE_INFO[kind];
      if (!info) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'piece-pill-btn' + ((app.inspectedPieceKind === kind || (!app.inspectedPieceKind && idx === 0)) ? ' active' : '');
      btn.dataset.kind = kind;
      const label = info.shortLabel || info.name.split(' ')[0];
      btn.innerHTML = `<span class="piece-pill-icon">${CC.renderPieceSvg({ color: 'w', kind: kind })}</span><span>${label}</span>`;
      btn.addEventListener('click', function () {
        inspectPieceKind(kind);
      });
      els.pieceGuidePills.appendChild(btn);
    });
    const initK = pieceKinds.includes(app.inspectedPieceKind) ? app.inspectedPieceKind : (pieceKinds[0] || 'K');
    inspectPieceKind(initK);
  }

  function renderVariantGuide() {
    if (app.mode === 'endgame') {
      const cat = getActiveEndgameCat();
      const drill = getActiveEndgameDrill();
      els.activeVariantName.textContent = `${cat.icon} ${cat.name}`;
      els.boardSizeBadge.textContent = drill.stageLabel || drill.difficulty;
      els.variantTagChip.textContent = cat.shortName;
      els.variantSummary.textContent = cat.description;
      const rules = [
        `Stage: ${drill.title}`,
        'Goal: Checkmate Pippin within 50 moves (strictly enforced).',
        isGuidedDrill(drill)
          ? 'Guided Practice: Next-move arrow is shown automatically after every turn!'
          : 'Solo Practice (Solo 1–3): Automatic arrows are off—click Suggest Move anytime for a next-move hint!'
      ];
      els.variantRulesList.innerHTML = rules.map(function (r) { return `<li>${r}</li>`; }).join('');

      const pieceKinds = [];
      drill.white.concat(drill.black).forEach(function (tok) {
        const k = tok[0];
        if (!pieceKinds.includes(k)) pieceKinds.push(k);
      });
      renderPieceGuidePills(pieceKinds);
      return;
    }

    const v = CC.getVariant(app.variantId);
    els.activeVariantName.textContent = v.name;
    els.boardSizeBadge.textContent = v.tag;
    els.variantTagChip.textContent = v.tag;
    els.variantSummary.textContent = v.summary;
    els.variantRulesList.innerHTML = v.rules.map(function (r) {
      return `<li>${r}</li>`;
    }).join('');
    renderPieceGuidePills(v.pieces);
  }

  function inspectPieceKind(kind) {
    app.inspectedPieceKind = kind;
    const info = CC.PIECE_INFO[kind];
    if (!info) return;

    const pills = els.pieceGuidePills.querySelectorAll('.piece-pill-btn');
    for (let i = 0; i < pills.length; i++) {
      pills[i].classList.toggle('active', pills[i].dataset.kind === kind);
    }

    els.piecePreviewTitle.textContent = info.name;
    els.piecePreviewDesc.textContent = info.desc;

    const moveSet = new Set((info.diagram.moves || []).map(function (d) { return d[0] + ',' + d[1]; }));
    const capSet = new Set((info.diagram.captures || []).map(function (d) { return d[0] + ',' + d[1]; }));
    const jumpSet = new Set((info.diagram.jumps || []).map(function (d) { return d[0] + ',' + d[1]; }));

    let html = '';
    for (let ry = -2; ry <= 2; ry++) {
      for (let rx = -2; rx <= 2; rx++) {
        const isDark = ((rx + ry + 4) % 2) === 1;
        const key = rx + ',' + ry;
        let cls = 'mini-cell ' + (isDark ? 'dark' : 'light');
        let content = '';
        if (rx === 0 && ry === 0) {
          cls += ' center';
          content = CC.renderPieceSvg({ color: 'w', kind: kind });
        } else if (jumpSet.has(key)) {
          cls += ' jump-dot';
        } else if (capSet.has(key)) {
          cls += ' capture-dot';
        } else if (moveSet.has(key)) {
          cls += ' move-dot';
        }
        html += `<div class="${cls}">${content}</div>`;
      }
    }
    els.pieceMiniGrid.innerHTML = html;
  }

  function selectVariant(id) {
    app.mode = 'free';
    app.variantId = id;
    app.endgameCoachMove = null;
    app.endgamePromoPending = 0;
    els.variantSelect.value = id;
    populateVariantControls();
    startNewGame();
    renderVariantGuide();
  }

  function startEndgameDrill(catId, drillId) {
    app.mode = 'endgame';
    app.variantId = 'classic';
    app.endgameCatId = catId || app.endgameCatId;
    app.endgameDrillId = drillId || CC.getEndgameCategory(app.endgameCatId).drills[0].id;
    const drill = getActiveEndgameDrill();
    app.endgameCoachMove = null;
    app.endgamePromoPending = 0;

    app.searchToken++;
    cancelActiveFlights();
    clearGameOverModalTimer();
    app.lastPath = null;
    app.blastEffect = null;
    app.gameOverAnimPlayed = false;
    app.aiThinking = false;
    app.selectedSq = null;
    app.pendingPush = null;
    app.swapFirstSq = null;
    app.pendingPromoMoves = null;
    app.undoStack = [];
    app.gameScored = false;
    app.illegalNotice = '';
    els.promotionModal.classList.add('hidden');
    els.gameOverModal.classList.add('hidden');

    app.humanColor = 'w';
    app.aiColor = 'b';
    app.flipped = false;
    app.state = CC.createEndgameState(drill);
    app.currentMood = 'idle';

    populateVariantControls();
    renderVariantGuide();
    setSpeech(CC.getQuip('endgame_start', { categoryId: app.endgameCatId, tier: activeTier() }), 'idle', 'anim-hop');
    renderAll();

    if (isGuidedDrill(drill) && app.progress.hintsEnabled) {
      suggestEndgameCoachMove(true);
    }
  }

  function toggleEndgameMode() {
    if (app.mode === 'endgame') {
      app.mode = 'free';
      app.endgameCoachMove = null;
      app.endgamePromoPending = 0;
      populateVariantControls();
      startNewGame();
      renderVariantGuide();
    } else {
      startEndgameDrill(app.endgameCatId, app.endgameDrillId);
    }
  }

  function resolvePlayerSides() {
    if (app.sideChoice === 'white') {
      app.humanColor = 'w';
    } else if (app.sideChoice === 'black') {
      app.humanColor = 'b';
    } else {
      app.humanColor = app.nextAutoSide;
      app.nextAutoSide = app.nextAutoSide === 'w' ? 'b' : 'w';
    }
    app.aiColor = app.humanColor === 'w' ? 'b' : 'w';
    app.flipped = app.humanColor === 'b';
  }

  function startNewGame() {
    if (app.mode === 'endgame') {
      startEndgameDrill(app.endgameCatId, app.endgameDrillId);
      return;
    }
    app.searchToken++;
    cancelActiveFlights();
    clearGameOverModalTimer();
    app.lastPath = null;
    app.blastEffect = null;
    app.gameOverAnimPlayed = false;
    app.aiThinking = false;
    app.selectedSq = null;
    app.pendingPush = null;
    app.swapFirstSq = null;
    app.pendingPromoMoves = null;
    app.undoStack = [];
    app.gameScored = false;
    app.illegalNotice = '';
    els.promotionModal.classList.add('hidden');
    els.gameOverModal.classList.add('hidden');

    resolvePlayerSides();

    const variant = CC.getVariant(app.variantId);
    if (variant.engine === 'arimaa') {
      app.state = CC.ArimaaEngine.createInitialState();
    } else {
      app.state = CC.ChessEngine.createInitialState(app.variantId);
    }

    app.currentMood = 'idle';
    setSpeech(CC.getQuip('start', { tier: activeTier(), variantId: app.variantId }), 'idle', 'anim-hop');
    renderAll();

    if (app.state.turn === app.aiColor) {
      triggerAiTurn();
    }
  }

  function getSquarePxSize() {
    const v = CC.getVariant(app.variantId);
    const displayCols = v.id === 'tamerlane' ? 13 : v.cols;
    const rows = app.mode === 'endgame' ? 8 : v.rows;
    const vw = global.innerWidth || 1200;
    const vh = global.innerHeight || 900;
    const availW = vw > 1180 ? Math.min(580, vw - 690) : (vw > 860 ? vw - 350 : vw - 64);
    const hintShown = app.mode === 'endgame' && app.endgameHintOpen;
    const reservedH = app.mode === 'endgame' ? (hintShown ? 500 : 410) : (v.engine === 'arimaa' ? 320 : 225);
    const availH = Math.max(280, vh - reservedH);
    const maxSq = v.id === 'tamerlane' ? 45 : (v.cols === 10 ? 54 : 64);
    return Math.max(26, Math.min(maxSq, Math.floor(Math.max(300, availW) / displayCols), Math.floor(availH / rows)));
  }

  function getActiveLegalMovesForSelected() {
    if (!app.selectedSq || !app.state || app.state.gameOver || app.aiThinking) return [];
    if (app.state.turn !== app.humanColor) return [];
    const variant = CC.getVariant(app.variantId);

    if (variant.engine === 'arimaa') {
      return CC.ArimaaEngine.getPieceMoves(app.state, app.selectedSq.x, app.selectedSq.y);
    }

    const all = CC.ChessEngine.generateLegalMoves(app.state);
    return all.filter(function (m) {
      return m.fromX === app.selectedSq.x && m.fromY === app.selectedSq.y;
    });
  }

  function renderBoard() {
    const state = app.state;
    const v = CC.getVariant(app.variantId);
    const isTamerlane = v.id === 'tamerlane';
    const isArimaa = v.engine === 'arimaa';
    const sqSize = getSquarePxSize();

    const xOrder = [];
    if (isTamerlane) {
      if (!app.flipped) {
        for (let x = -1; x <= 11; x++) xOrder.push(x);
      } else {
        for (let x = 11; x >= -1; x--) xOrder.push(x);
      }
    } else {
      if (!app.flipped) {
        for (let x = 0; x < state.cols; x++) xOrder.push(x);
      } else {
        for (let x = state.cols - 1; x >= 0; x--) xOrder.push(x);
      }
    }

    const yOrder = [];
    if (!app.flipped) {
      for (let y = 0; y < state.rows; y++) yOrder.push(y);
    } else {
      for (let y = state.rows - 1; y >= 0; y--) yOrder.push(y);
    }

    const grid = document.createElement('div');
    grid.className = 'board-grid' + (isTamerlane ? ' tamerlane-grid' : '');
    grid.style.gridTemplateColumns = `repeat(${xOrder.length}, ${sqSize}px)`;
    grid.style.gridTemplateRows = `repeat(${yOrder.length}, ${sqSize}px)`;

    const hintsOn = app.progress.hintsEnabled;
    const selectedMoves = getActiveLegalMovesForSelected();
    const pullTargets = (isArimaa && state.turn === app.humanColor && !app.aiThinking)
      ? CC.ArimaaEngine.getPullTargets(state)
      : [];
    const enemyNextMap = {};
    if (hintsOn && !isArimaa && !state.gameOver && state.lastMove &&
        state.lastMove.color === app.aiColor && state.turn === app.humanColor) {
      const ex = state.lastMove.toX;
      const ey = state.lastMove.toY;
      const movedEnemy = CC.ChessEngine.getPiece(state, ex, ey);
      if (movedEnemy && movedEnemy.color === app.aiColor) {
        const eMoves = CC.ChessEngine.generateLegalMoves(state, app.aiColor);
        for (let i = 0; i < eMoves.length; i++) {
          const em = eMoves[i];
          if (em.fromX === ex && em.fromY === ey) {
            const k = em.toX + ',' + em.toY;
            if (!enemyNextMap[k]) enemyNextMap[k] = { capture: !!em.capture };
            else if (em.capture) enemyNextMap[k].capture = true;
          }
        }
      }
    }

    // Identify king in check
    let checkedCoords = null;
    if (!isArimaa && !state.gameOver) {
      if (CC.ChessEngine.isInCheck(state, state.turn)) {
        const royals = CC.ChessEngine.findRoyals(state, state.turn);
        if (royals.length === 1) checkedCoords = { x: royals[0].x, y: royals[0].y };
      }
    }

    for (let yi = 0; yi < yOrder.length; yi++) {
      const y = yOrder[yi];
      for (let xi = 0; xi < xOrder.length; xi++) {
        const x = xOrder[xi];
        const cell = document.createElement('div');
        const isMain = x >= 0 && x < state.cols;
        const isCitadel = isTamerlane && ((x === 11 && y === 8) || (x === -1 && y === 1));

        if (!isMain && !isCitadel) {
          cell.className = 'sq void-cell';
          grid.appendChild(cell);
          continue;
        }

        const isDark = ((x + y + 10) % 2) === 1;
        let cls = 'sq ' + (isCitadel ? 'citadel-cell' : (isDark ? 'dark' : 'light'));

        if (v.id === 'koth' && (x === 3 || x === 4) && (y === 3 || y === 4)) {
          cls += ' hill-cell';
        }
        if (isArimaa && CC.ArimaaEngine.isTrap(x, y)) {
          cls += ' trap-cell';
        }
        if (app.selectedSq && app.selectedSq.x === x && app.selectedSq.y === y) {
          cls += ' selected';
        }
        if (app.swapFirstSq && app.swapFirstSq.x === x && app.swapFirstSq.y === y) {
          cls += ' swap-candidate';
        }
        if (state.lastMove && ((state.lastMove.fromX === x && state.lastMove.fromY === y) || (state.lastMove.toX === x && state.lastMove.toY === y))) {
          cls += ' last-move';
        }
        const pathIdx = app.lastPath && app.lastPath.steps
          ? app.lastPath.steps.findIndex(function (s) { return s.x === x && s.y === y; })
          : -1;
        const isHurdleSq = app.lastPath && app.lastPath.hurdle && app.lastPath.hurdle.x === x && app.lastPath.hurdle.y === y;
        if (pathIdx >= 0 || isHurdleSq) {
          cls += ' last-path';
        }
        const inBlastZone = state.lastMove && state.lastMove.exploded && Math.abs(state.lastMove.toX - x) <= 1 && Math.abs(state.lastMove.toY - y) <= 1;
        if (inBlastZone) {
          cls += ' blast-scorch';
        }
        if (checkedCoords && checkedCoords.x === x && checkedCoords.y === y) {
          cls += ' in-check';
        }
        if (app.endgameCoachMove && (hintsOn || app.endgameCoachMove.manual)) {
          if (app.endgameCoachMove.fromX === x && app.endgameCoachMove.fromY === y) cls += ' coach-from';
          if (app.endgameCoachMove.toX === x && app.endgameCoachMove.toY === y) cls += ' coach-to';
        }

        cell.className = cls;
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);

        if (isHurdleSq) {
          const hp = document.createElement('div');
          hp.className = 'path-trail-pip hurdle';
          cell.appendChild(hp);
        } else if (pathIdx >= 0) {
          const pip = document.createElement('div');
          pip.className = 'path-trail-pip' + (app.lastPath.settled ? ' persistent' : '');
          pip.style.setProperty('--step-idx', String(pathIdx));
          cell.appendChild(pip);
        }

        // Edge coordinate labels
        if (isMain) {
          const leftEdgeX = !app.flipped ? 0 : state.cols - 1;
          const bottomEdgeY = !app.flipped ? state.rows - 1 : 0;
          if (x === leftEdgeX) {
            const rLbl = document.createElement('span');
            rLbl.className = 'sq-coord-rank';
            rLbl.textContent = String(state.rows - y);
            cell.appendChild(rLbl);
          }
          if (y === bottomEdgeY) {
            const fLbl = document.createElement('span');
            fLbl.className = 'sq-coord-file';
            fLbl.textContent = String.fromCharCode(97 + x);
            cell.appendChild(fLbl);
          }
        }

        const piece = isArimaa
          ? state.board[y * 8 + x]
          : CC.ChessEngine.getPiece(state, x, y);

        if (piece) {
          const pw = document.createElement('div');
          const frozen = isArimaa && CC.ArimaaEngine.isFrozen(state.board, x, y);
          const hiddenForFlight = app.flightHiddenKeys && app.flightHiddenKeys.has(x + ',' + y);
          const isFallenLoserKing = app.gameOverAnimPlayed && state.gameOver && state.gameOver.winner !== 'draw' &&
            !isArimaa && (piece.kind === 'K' || piece.kind === 'S') && piece.color !== state.gameOver.winner;
          if (isFallenLoserKing) cell.classList.add('defeat-square');
          pw.className = 'piece-wrap' + (frozen ? ' frozen' : '') + (hiddenForFlight ? ' flight-hidden' : '') + (isFallenLoserKing ? ' king-fallen' : '');
          pw.innerHTML = CC.renderPieceSvg(piece);

          const pInfo = CC.PIECE_INFO[piece.kind];
          const sideLabel = isArimaa ? (piece.color === 'w' ? 'Gold' : 'Silver') : (piece.color === 'w' ? 'White' : 'Black');
          let tip = sideLabel + ' ' + (pInfo ? pInfo.name : piece.kind);
          if (piece.promoKind) {
            const targetInfo = CC.PIECE_INFO[piece.promoKind];
            tip += ' (promotes to ' + (targetInfo ? targetInfo.name.split(' ')[0] : piece.promoKind) + ')';
            if (piece.stage === 1) tip += ' [Immune until fork]';
          }
          if (frozen) tip += ' — FROZEN';
          pw.title = tip;

          if (!state.gameOver && !app.aiThinking && piece.color === app.humanColor && state.turn === app.humanColor) {
            pw.draggable = true;
            pw.addEventListener('dragstart', function (ev) {
              app.dragStartSq = { x: x, y: y };
              app.selectedSq = { x: x, y: y };
              app.pendingPush = null;
              inspectPieceKind(piece.kind);
              if (ev.dataTransfer) {
                ev.dataTransfer.effectAllowed = 'move';
                ev.dataTransfer.setData('text/plain', x + ',' + y);
              }
            });
          }
          cell.appendChild(pw);
        }

        if (!isArimaa && app.blastEffect && !app.blastEffect.detonated) {
          const ghost = app.blastEffect.victims.find(function (vItem) { return vItem.x === x && vItem.y === y; });
          if (ghost) {
            const gv = document.createElement('div');
            gv.className = 'blast-victim-ghost';
            gv.innerHTML = CC.renderPieceSvg(ghost.piece);
            cell.appendChild(gv);
          }
        }

        // Legal move / Push / Pull indicators
        if (hintsOn) {
          if (isArimaa) {
            if (app.pendingPush) {
              const matchPush = selectedMoves.find(function (m) {
                return m.type === 'push' &&
                  m.enemyX === app.pendingPush.enemyX &&
                  m.enemyY === app.pendingPush.enemyY &&
                  m.toX === x && m.toY === y;
              });
              if (matchPush) {
                const dot = document.createElement('div');
                dot.className = 'hint-push';
                cell.appendChild(dot);
              }
            } else {
              const stepMatch = selectedMoves.find(function (m) { return m.type === 'step' && m.toX === x && m.toY === y; });
              const pushMatch = selectedMoves.find(function (m) { return m.type === 'push' && m.enemyX === x && m.enemyY === y; });
              const pullMatch = pullTargets.find(function (p) { return p.fromX === x && p.fromY === y; });
              if (pullMatch) {
                const pr = document.createElement('div');
                pr.className = 'hint-pull';
                pr.title = 'Click to PULL this enemy into your vacated square!';
                cell.appendChild(pr);
              } else if (pushMatch) {
                const ph = document.createElement('div');
                ph.className = 'hint-push';
                ph.title = 'Click to PUSH this weaker enemy!';
                cell.appendChild(ph);
              } else if (stepMatch) {
                const hd = document.createElement('div');
                hd.className = 'hint-dot';
                cell.appendChild(hd);
              }
            }
          } else {
            const enemyReach = enemyNextMap[x + ',' + y];
            if (enemyReach) {
              const er = document.createElement('div');
              er.className = enemyReach.capture ? 'enemy-hint-capture' : 'enemy-hint-move';
              cell.appendChild(er);
            }
            const match = selectedMoves.find(function (m) {
              return (m.toX === x && m.toY === y) || (m.castle && m.rookFromX === x && m.toY === y);
            });
            if (match) {
              const ind = document.createElement('div');
              if (match.castle) ind.className = 'hint-castle';
              else if (match.capture) ind.className = 'hint-ring' + (v.id === 'atomic' ? ' atomic-hint' : '');
              else ind.className = 'hint-dot';
              cell.appendChild(ind);
            }
          }
        }

        cell.addEventListener('click', function () {
          handleSquareClick(x, y);
        });
        cell.addEventListener('dragover', function (ev) {
          ev.preventDefault();
        });
        cell.addEventListener('drop', function (ev) {
          ev.preventDefault();
          if (app.dragStartSq) {
            const from = app.dragStartSq;
            app.dragStartSq = null;
            if (from.x !== x || from.y !== y) {
              app.selectedSq = from;
              handleSquareClick(x, y);
            } else {
              renderBoard();
            }
          }
        });

        grid.appendChild(cell);
      }
    }

    if (app.mode === 'endgame' && app.endgameCoachMove && (hintsOn || app.endgameCoachMove.manual)) {
      const cm = app.endgameCoachMove;
      const fx = !app.flipped ? cm.fromX : (state.cols - 1 - cm.fromX);
      const fy = !app.flipped ? cm.fromY : (state.rows - 1 - cm.fromY);
      const tx = !app.flipped ? cm.toX : (state.cols - 1 - cm.toX);
      const ty = !app.flipped ? cm.toY : (state.rows - 1 - cm.toY);
      const w = xOrder.length * sqSize;
      const h = yOrder.length * sqSize;
      const x1 = (fx + 0.5) * sqSize;
      const y1 = (fy + 0.5) * sqSize;
      const x2 = (tx + 0.5) * sqSize;
      const y2 = (ty + 0.5) * sqSize;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const endX = x2 - ux * (sqSize * 0.24);
      const endY = y2 - uy * (sqSize * 0.24);
      const headLen = Math.max(12, sqSize * 0.28);
      const headW = Math.max(8, sqSize * 0.2);
      const tipX = x2 - ux * (sqSize * 0.08);
      const tipY = y2 - uy * (sqSize * 0.08);
      const b1x = tipX - ux * headLen - uy * headW;
      const b1y = tipY - uy * headLen + ux * headW;
      const b2x = tipX - ux * headLen + uy * headW;
      const b2y = tipY - uy * headLen - ux * headW;

      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'coach-arrow-svg');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', x1.toFixed(1));
      line.setAttribute('y1', y1.toFixed(1));
      line.setAttribute('x2', endX.toFixed(1));
      line.setAttribute('y2', endY.toFixed(1));
      line.setAttribute('stroke', 'rgba(13, 148, 136, 0.78)');
      line.setAttribute('stroke-width', String(Math.max(6, Math.round(sqSize * 0.14))));
      line.setAttribute('stroke-linecap', 'round');
      const head = document.createElementNS(svgNS, 'polygon');
      head.setAttribute('points', `${tipX.toFixed(1)},${tipY.toFixed(1)} ${b1x.toFixed(1)},${b1y.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)}`);
      head.setAttribute('fill', 'rgba(13, 148, 136, 0.9)');
      svg.appendChild(line);
      svg.appendChild(head);
      grid.appendChild(svg);
    }

    els.boardMount.innerHTML = '';
    els.boardMount.appendChild(grid);
  }

  function handleSquareClick(x, y) {
    if (!app.state || app.state.gameOver || app.aiThinking) return;
    const state = app.state;
    const v = CC.getVariant(app.variantId);
    const isArimaa = v.engine === 'arimaa';

    const clickedPiece = isArimaa ? state.board[y * 8 + x] : CC.ChessEngine.getPiece(state, x, y);
    if (clickedPiece) {
      inspectPieceKind(clickedPiece.kind);
    }

    if (state.turn !== app.humanColor) return;

    if (isArimaa) {
      handleArimaaClick(x, y, clickedPiece);
      return;
    }

    // Chess move attempt if a piece is already selected
    if (app.selectedSq) {
      const legal = CC.ChessEngine.generateLegalMoves(state);
      // Match normal move OR castling onto king target OR clicking rook directly in Chess960
      const matching = legal.filter(function (m) {
        if (m.fromX !== app.selectedSq.x || m.fromY !== app.selectedSq.y) return false;
        if (m.toX === x && m.toY === y) return true;
        if (m.castle && m.rookFromX === x && m.toY === y) return true;
        return false;
      });

      if (matching.length === 1) {
        executeHumanChessMove(matching[0]);
        return;
      }
      if (matching.length > 1) {
        // Multiple promotion options
        openPromotionModal(matching);
        return;
      }

      // If move was pseudo-legal (e.g. King stepping onto an attacked Hill square) explain why it's blocked
      const pseudo = CC.ChessEngine.generatePseudoMoves(state, app.humanColor).find(function (m) {
        return m.fromX === app.selectedSq.x && m.fromY === app.selectedSq.y && m.toX === x && m.toY === y;
      });
      if (pseudo) {
        const selPiece = CC.ChessEngine.getPiece(state, app.selectedSq.x, app.selectedSq.y);
        const destName = CC.ChessEngine.squareName(state, x, y);
        app.illegalNotice = selPiece && selPiece.kind === 'K'
          ? `Illegal move: ${destName} is attacked (you cannot move your King into check)!`
          : `Illegal move: moving to ${destName} leaves your King in check!`;
        if (app.illegalNoticeTimer) clearTimeout(app.illegalNoticeTimer);
        app.illegalNoticeTimer = setTimeout(function () {
          app.illegalNotice = '';
          if (app.state) renderStatusOnly();
        }, 3200);
        app.selectedSq = null;
        renderBoard();
        renderStatusOnly();
        return;
      }
    }

    // Otherwise select own piece
    if (clickedPiece && clickedPiece.color === app.humanColor) {
      if (app.selectedSq && app.selectedSq.x === x && app.selectedSq.y === y) {
        app.selectedSq = null;
      } else {
        app.selectedSq = { x: x, y: y };
      }
      renderBoard();
    } else {
      app.selectedSq = null;
      renderBoard();
    }
  }

  function openPromotionModal(moves) {
    app.pendingPromoMoves = moves;
    els.promotionChoices.innerHTML = '';
    moves.forEach(function (m) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promo-btn';
      const info = CC.PIECE_INFO[m.promo] || { name: m.promo };
      btn.innerHTML = `${CC.renderPieceSvg({ color: app.humanColor, kind: m.promo })}<span>${info.name.split(' ')[0]}</span>`;
      btn.addEventListener('click', function () {
        els.promotionModal.classList.add('hidden');
        app.pendingPromoMoves = null;
        executeHumanChessMove(m);
      });
      els.promotionChoices.appendChild(btn);
    });
    els.promotionModal.classList.remove('hidden');
  }

  function cancelActiveFlights() {
    if (app.activeFlights && app.activeFlights.length > 0) {
      app.activeFlights.forEach(function (entry) {
        if (entry.timer) clearTimeout(entry.timer);
        if (entry.anim && typeof entry.anim.cancel === 'function') {
          try { entry.anim.cancel(); } catch (_e) {}
        }
        if (entry.el && entry.el.parentNode) {
          entry.el.parentNode.removeChild(entry.el);
        }
      });
    }
    app.activeFlights = [];
    app.flightHiddenKeys = new Set();
    const hiddenEls = els.boardMount ? els.boardMount.querySelectorAll('.flight-hidden') : [];
    for (let i = 0; i < hiddenEls.length; i++) {
      hiddenEls[i].classList.remove('flight-hidden');
    }
    const oldFx = els.boardMount ? els.boardMount.querySelectorAll('.atomic-blast-fx, .blast-victim-ghost, .gameover-board-tag') : [];
    for (let i = 0; i < oldFx.length; i++) {
      if (oldFx[i].parentNode) oldFx[i].parentNode.removeChild(oldFx[i]);
    }
    if (els.boardFrame) els.boardFrame.classList.remove('board-shake');
  }

  function triggerGameOverBoardEffect() {
    if (app.gameOverAnimPlayed || !app.state || !app.state.gameOver) return;
    app.gameOverAnimPlayed = true;
    const go = app.state.gameOver;
    if (go.winner === 'draw') return;

    const mount = els.boardMount;
    if (!mount) return;
    const v = CC.getVariant(app.variantId);
    const winner = go.winner;
    const loser = winner === 'w' ? 'b' : 'w';

    if (v.engine === 'arimaa') {
      const goalY = winner === 'w' ? 0 : 7;
      for (let x = 0; x < 8; x++) {
        const p = app.state.board[goalY * 8 + x];
        if (p && p.color === winner && p.kind === 'A_R') {
          const cell = mount.querySelector(`.sq[data-x="${x}"][data-y="${goalY}"]`);
          const pw = cell && cell.querySelector('.piece-wrap');
          if (cell) {
            cell.classList.add('victory-square');
            const tag = document.createElement('div');
            tag.className = 'gameover-board-tag victor';
            tag.textContent = '🐇 Goal!';
            cell.appendChild(tag);
          }
          if (pw) pw.classList.add('king-victor');
        }
      }
      return;
    }

    // Highlight & bounce winning monarch
    const winRoyals = CC.ChessEngine.findRoyals(app.state, winner);
    winRoyals.forEach(function (r) {
      const wCell = mount.querySelector(`.sq[data-x="${r.x}"][data-y="${r.y}"]`);
      const wPw = wCell && wCell.querySelector('.piece-wrap');
      if (wCell) wCell.classList.add('victory-square');
      if (wPw) wPw.classList.add('king-victor');
    });

    // Tremble and topple losing King (unless vaporized in Atomic!)
    const loseRoyals = CC.ChessEngine.findRoyals(app.state, loser);
    loseRoyals.forEach(function (r) {
      const lCell = mount.querySelector(`.sq[data-x="${r.x}"][data-y="${r.y}"]`);
      const lPw = lCell && lCell.querySelector('.piece-wrap');
      if (lCell) {
        lCell.classList.add('defeat-square');
        const tag = document.createElement('div');
        tag.className = 'gameover-board-tag';
        let defeatText = '👑 Checkmate!';
        if (go.reason && go.reason.includes('Hill')) defeatText = '⛰ Out-climbed!';
        else if (go.reason && go.reason.includes('Stalemate')) defeatText = '🏳️ Stalemated!';
        tag.textContent = defeatText;
        lCell.appendChild(tag);
      }
      if (lPw) {
        lPw.classList.remove('king-fallen', 'king-topple');
        void lPw.offsetWidth;
        lPw.classList.add('king-topple');
      }
    });
  }

  function computeAtomicBlastEffect(prevState, move) {
    if (!prevState || prevState.variantId !== 'atomic' || !move || !move.capture) return null;
    const victims = [];
    if (move.ep && prevState.ep) {
      const epP = CC.ChessEngine.getPiece(prevState, prevState.ep.targetX, prevState.ep.targetY);
      if (epP) victims.push({ x: prevState.ep.targetX, y: prevState.ep.targetY, piece: epP });
    } else {
      const capP = CC.ChessEngine.getPiece(prevState, move.toX, move.toY);
      if (capP) victims.push({ x: move.toX, y: move.toY, piece: capP });
    }
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const bx = move.toX + dx;
        const by = move.toY + dy;
        if (!CC.ChessEngine.isMainSquare(prevState, bx, by)) continue;
        const np = CC.ChessEngine.getPiece(prevState, bx, by);
        if (np && np.kind !== 'P') {
          victims.push({ x: bx, y: by, piece: np });
        }
      }
    }
    return { cx: move.toX, cy: move.toY, victims: victims, detonated: false };
  }

  function detonateAtomicBlast() {
    if (!app.blastEffect || app.blastEffect.detonated) return;
    app.blastEffect.detonated = true;
    const mount = els.boardMount;
    if (!mount) return;
    const cx = app.blastEffect.cx;
    const cy = app.blastEffect.cy;

    // 1. Shake board frame & play boom on impact
    CC.playSound('boom', app.progress.soundEnabled);
    if (els.boardFrame) {
      els.boardFrame.classList.remove('board-shake');
      void els.boardFrame.offsetWidth;
      els.boardFrame.classList.add('board-shake');
    }

    // 2. Vaporize blast-victim ghosts and light up 3x3 cells
    const ghosts = mount.querySelectorAll('.blast-victim-ghost');
    for (let i = 0; i < ghosts.length; i++) {
      ghosts[i].classList.add('vaporizing');
    }
    setTimeout(function () {
      const staleGhosts = mount.querySelectorAll('.blast-victim-ghost');
      for (let i = 0; i < staleGhosts.length; i++) {
        if (staleGhosts[i].parentNode) staleGhosts[i].parentNode.removeChild(staleGhosts[i]);
      }
    }, 680);

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cell = mount.querySelector(`.sq[data-x="${cx + dx}"][data-y="${cy + dy}"]`);
        if (cell) cell.classList.add('explosion-flash', 'blast-scorch');
      }
    }

    // 3. Fireball, shockwave, sparks & BOOM label centered over 3x3 zone
    const centerCell = mount.querySelector(`.sq[data-x="${cx}"][data-y="${cy}"]`);
    if (centerCell) {
      const mountRect = mount.getBoundingClientRect();
      const cellRect = centerCell.getBoundingClientRect();
      const fx = document.createElement('div');
      fx.className = 'atomic-blast-fx';
      fx.style.left = (cellRect.left - mountRect.left + cellRect.width * 0.5) + 'px';
      fx.style.top = (cellRect.top - mountRect.top + cellRect.height * 0.5) + 'px';
      fx.style.width = (cellRect.width * 3.1) + 'px';
      fx.style.height = (cellRect.height * 3.1) + 'px';

      let sparksHtml = '';
      for (let s = 0; s < 10; s++) {
        const ang = s * 36 + (s % 2 ? 12 : 0);
        const dist = Math.round(cellRect.width * (1.25 + (s % 3) * 0.28));
        sparksHtml += `<div class="atomic-spark" style="--ang:${ang}deg;--dist:${dist}px;"></div>`;
      }
      fx.innerHTML = `
        <div class="atomic-shockwave"></div>
        <div class="atomic-core"></div>
        ${sparksHtml}
        <div class="atomic-boom-label">💥 BOOM!</div>
      `;
      mount.appendChild(fx);
      setTimeout(function () {
        if (fx.parentNode) fx.parentNode.removeChild(fx);
      }, 1020);
    }
  }

  function addLineSteps(fx, fy, tx, ty, outSteps) {
    const dx = tx - fx;
    const dy = ty - fy;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    if (steps <= 1) return;
    const ux = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
    const uy = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
    for (let k = 1; k < steps; k++) {
      outSteps.push({ x: fx + ux * k, y: fy + uy * k });
    }
  }

  function computeChessMoveTrail(prevState, move) {
    const mover = CC.ChessEngine.getPiece(prevState, move.fromX, move.fromY);
    if (!mover) return { steps: [], hurdle: null, flights: [] };

    const steps = [];
    let hurdle = null;
    const flights = [];

    if (move.castle) {
      const y = move.fromY;
      addLineSteps(move.fromX, y, move.toX, y, steps);
      addLineSteps(move.rookFromX, y, move.rookToX, y, steps);
      const rook = CC.ChessEngine.getPiece(prevState, move.rookFromX, y);
      flights.push({
        piece: mover,
        fromX: move.fromX, fromY: y,
        toX: move.toX, toY: y,
        waypoints: [{ x: move.fromX, y: y }, { x: move.toX, y: y }],
        isJump: false,
        delayMs: 0
      });
      if (rook) {
        flights.push({
          piece: rook,
          fromX: move.rookFromX, fromY: y,
          toX: move.rookToX, toY: y,
          waypoints: [{ x: move.rookFromX, y: y }, { x: move.rookToX, y: y }],
          isJump: false,
          delayMs: 35
        });
      }
      return { steps: steps, hurdle: null, flights: flights };
    }

    const dx = move.toX - move.fromX;
    const dy = move.toY - move.fromY;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const kind = mover.kind;
    let waypoints = [{ x: move.fromX, y: move.fromY }, { x: move.toX, y: move.toY }];
    let isJump = false;

    if (kind === 'Z') {
      // Tamerlane Giraffe: 1 step diagonal, then orthogonal >= 3
      const sx = move.fromX + (dx > 0 ? 1 : -1);
      const sy = move.fromY + (dy > 0 ? 1 : -1);
      steps.push({ x: sx, y: sy });
      addLineSteps(sx, sy, move.toX, move.toY, steps);
      waypoints = [{ x: move.fromX, y: move.fromY }, { x: sx, y: sy }, { x: move.toX, y: move.toY }];
    } else if (kind === 'Y') {
      // Nightrider: intermediate knight stops
      isJump = true;
      const hops = (adx >= 2 && ady >= 2 && (adx % 2 === 0 || ady % 2 === 0))
        ? (Math.max(adx, ady) / 2)
        : Math.min(adx, ady);
      if (hops >= 2) {
        const vx = dx / hops;
        const vy = dy / hops;
        waypoints = [{ x: move.fromX, y: move.fromY }];
        for (let k = 1; k < hops; k++) {
          const hx = move.fromX + vx * k;
          const hy = move.fromY + vy * k;
          steps.push({ x: hx, y: hy });
          waypoints.push({ x: hx, y: hy });
        }
        waypoints.push({ x: move.toX, y: move.toY });
      }
    } else if (kind === 'G') {
      // Grasshopper: slides to hurdle, vaults over hurdle!
      isJump = true;
      const ux = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
      const uy = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
      const hx = move.toX - ux;
      const hy = move.toY - uy;
      addLineSteps(move.fromX, move.fromY, hx, hy, steps);
      hurdle = { x: hx, y: hy };
      waypoints = [{ x: move.fromX, y: move.fromY }, { x: hx, y: hy }, { x: move.toX, y: move.toY }];
    } else if (kind === 'N' || kind === 'L' || kind === 'D' || kind === 'E' ||
      ((kind === 'A' || kind === 'C' || kind === 'M') && dx !== 0 && dy !== 0 && adx !== ady)) {
      // Leaper arc
      isJump = true;
      if (kind === 'D' || kind === 'E') {
        const mx = (move.fromX + move.toX) >> 1;
        const my = (move.fromY + move.toY) >> 1;
        steps.push({ x: mx, y: my });
        hurdle = { x: mx, y: my };
      } else if (adx >= 2 && ady === 1) {
        for (let k = 1; k < adx; k++) steps.push({ x: move.fromX + (dx > 0 ? k : -k), y: move.fromY });
      } else if (ady >= 2 && adx === 1) {
        for (let k = 1; k < ady; k++) steps.push({ x: move.fromX, y: move.fromY + (dy > 0 ? k : -k) });
      }
    } else if (move.pawnOfPawnsJump) {
      isJump = true;
    } else if (dx === 0 || dy === 0 || adx === ady) {
      addLineSteps(move.fromX, move.fromY, move.toX, move.toY, steps);
      if (steps.length > 0) {
        waypoints = [{ x: move.fromX, y: move.fromY }].concat(steps, [{ x: move.toX, y: move.toY }]);
      }
    }

    const displayPiece = move.promo
      ? { color: mover.color, kind: move.promo }
      : mover;

    flights.push({
      piece: displayPiece,
      fromX: move.fromX,
      fromY: move.fromY,
      toX: move.toX,
      toY: move.toY,
      waypoints: waypoints,
      isJump: isJump,
      delayMs: 0
    });

    return { steps: steps, hurdle: hurdle, flights: flights };
  }

  function computeArimaaStepFlights(prevState, action) {
    const flights = [];
    if (action.type === 'step' || action.type === 'pull') {
      const p = prevState.board[action.fromY * 8 + action.fromX];
      if (p) {
        flights.push({
          piece: p,
          fromX: action.fromX, fromY: action.fromY,
          toX: action.toX, toY: action.toY,
          waypoints: [{ x: action.fromX, y: action.fromY }, { x: action.toX, y: action.toY }],
          isJump: false,
          delayMs: 0
        });
      }
      return { steps: [], hurdle: null, flights: flights };
    }
    if (action.type === 'push') {
      const pusher = prevState.board[action.fromY * 8 + action.fromX];
      const enemy = prevState.board[action.enemyY * 8 + action.enemyX];
      if (enemy) {
        flights.push({
          piece: enemy,
          fromX: action.enemyX, fromY: action.enemyY,
          toX: action.toX, toY: action.toY,
          waypoints: [{ x: action.enemyX, y: action.enemyY }, { x: action.toX, y: action.toY }],
          isJump: false,
          delayMs: 0
        });
      }
      if (pusher) {
        flights.push({
          piece: pusher,
          fromX: action.fromX, fromY: action.fromY,
          toX: action.enemyX, toY: action.enemyY,
          waypoints: [{ x: action.fromX, y: action.fromY }, { x: action.enemyX, y: action.enemyY }],
          isJump: false,
          delayMs: 65
        });
      }
      return { steps: [{ x: action.enemyX, y: action.enemyY }], hurdle: null, flights: flights };
    }
    return { steps: [], hurdle: null, flights: flights };
  }

  function launchBoardFlights(flights) {
    if (!flights || flights.length === 0) return;
    const mount = els.boardMount;
    if (!mount) return;
    const mountRect = mount.getBoundingClientRect();

    flights.forEach(function (f) {
      const points = [];
      for (let i = 0; i < f.waypoints.length; i++) {
        const wp = f.waypoints[i];
        const cell = mount.querySelector(`.sq[data-x="${wp.x}"][data-y="${wp.y}"]`);
        if (cell) {
          const r = cell.getBoundingClientRect();
          points.push({
            x: r.left - mountRect.left,
            y: r.top - mountRect.top,
            w: r.width,
            h: r.height
          });
        }
      }
      if (points.length < 2) {
        revealDestination(f.toX, f.toY);
        return;
      }

      const flyer = document.createElement('div');
      flyer.className = 'flying-piece';
      flyer.style.width = points[0].w + 'px';
      flyer.style.height = points[0].h + 'px';
      flyer.innerHTML = CC.renderPieceSvg(f.piece);
      mount.appendChild(flyer);

      const keyframes = [];
      if (f.isJump && points.length === 2) {
        const p0 = points[0];
        const p1 = points[1];
        const mx = (p0.x + p1.x) * 0.5;
        const my = (p0.y + p1.y) * 0.5 - Math.max(10, p0.h * 0.24);
        keyframes.push({ transform: `translate(${p0.x}px, ${p0.y}px) scale(1)`, offset: 0 });
        keyframes.push({ transform: `translate(${mx}px, ${my}px) scale(1.24)`, offset: 0.5 });
        keyframes.push({ transform: `translate(${p1.x}px, ${p1.y}px) scale(1)`, offset: 1 });
      } else {
        for (let i = 0; i < points.length; i++) {
          const pt = points[i];
          const sc = (f.isJump && i > 0 && i < points.length - 1) ? 1.18 : 1;
          keyframes.push({
            transform: `translate(${pt.x}px, ${pt.y}px) scale(${sc})`,
            offset: i / (points.length - 1)
          });
        }
      }

      const totalDist = Math.abs(f.toX - f.fromX) + Math.abs(f.toY - f.fromY);
      const duration = Math.min(480, Math.max(260, 220 + totalDist * 34 + (points.length - 2) * 35));

      const entry = { el: flyer, anim: null, timer: null, done: false };
      app.activeFlights.push(entry);

      function finishOne() {
        if (entry.done) return;
        entry.done = true;
        if (entry.timer) { clearTimeout(entry.timer); entry.timer = null; }
        if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
        revealDestination(f.toX, f.toY);
        if (app.lastPath) {
          app.lastPath.settled = true;
          const pips = mount.querySelectorAll('.path-trail-pip:not(.hurdle)');
          for (let i = 0; i < pips.length; i++) pips[i].classList.add('persistent');
        }
        if (app.blastEffect && !app.blastEffect.detonated) {
          detonateAtomicBlast();
        }
        if (app.state && app.state.gameOver && !app.gameOverAnimPlayed) {
          triggerGameOverBoardEffect();
        }
      }

      if (typeof flyer.animate === 'function') {
        entry.anim = flyer.animate(keyframes, {
          duration: duration,
          delay: f.delayMs || 0,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards'
        });
        entry.anim.onfinish = finishOne;
        entry.anim.oncancel = function () {
          if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
          revealDestination(f.toX, f.toY);
        };
      }
      entry.timer = setTimeout(finishOne, duration + (f.delayMs || 0) + 90);
    });
  }

  function revealDestination(x, y) {
    const key = x + ',' + y;
    if (app.flightHiddenKeys) app.flightHiddenKeys.delete(key);
    const cell = els.boardMount && els.boardMount.querySelector(`.sq[data-x="${x}"][data-y="${y}"] .piece-wrap`);
    if (cell) cell.classList.remove('flight-hidden');
  }

  function executeHumanChessMove(move) {
    cancelActiveFlights();
    app.undoStack.push(CC.ChessEngine.cloneState(app.state));
    const prevState = app.state;
    const prevEvalForAi = CC.AIEngine.evaluateChessState(prevState, app.aiColor);
    const trail = computeChessMoveTrail(prevState, move);
    const nextState = CC.ChessEngine.applyMove(prevState, move);
    const nextEvalForAi = CC.AIEngine.evaluateChessState(nextState, app.aiColor);

    app.state = nextState;
    app.selectedSq = null;
    app.illegalNotice = '';
    app.endgameCoachMove = null;
    app.lastPath = { steps: trail.steps, hurdle: trail.hurdle, settled: false };
    app.blastEffect = computeAtomicBlastEffect(prevState, move);
    app.flightHiddenKeys = new Set(trail.flights.map(function (f) { return f.toX + ',' + f.toY; }));

    if (app.mode === 'endgame' && !nextState.gameOver) {
      const drill = getActiveEndgameDrill();
      if (drill.goalType === 'promote_safe') {
        if (move.promo) {
          app.endgamePromoPending = 2;
        } else if (app.endgamePromoPending > 0) {
          app.endgamePromoPending--;
          const matDiff = calcChessMaterial(nextState, app.humanColor) - calcChessMaterial(nextState, app.aiColor);
          if (matDiff >= 400) {
            nextState.gameOver = {
              winner: app.humanColor,
              reason: 'Clean Promotion! Your pawn promoted safely with a winning advantage!'
            };
            app.endgamePromoPending = 0;
          }
        }
      }
    }

    handleMoveEffects(nextState, 'human', {
      evalJumpForAi: nextEvalForAi - prevEvalForAi,
      evalForAi: nextEvalForAi
    });
    renderAll();
    launchBoardFlights(trail.flights);

    if (nextState.gameOver) {
      finishGame(nextState.gameOver);
    } else {
      triggerAiTurn();
    }
  }

  function handleArimaaClick(x, y, clickedPiece) {
    const state = app.state;

    // Pre-move Swap Setup Mode
    if (state.swapSetupMode && !state.hasMovedYet && state.stepStack.length === 0) {
      if (clickedPiece && clickedPiece.color === app.humanColor) {
        if (!app.swapFirstSq) {
          app.swapFirstSq = { x: x, y: y };
        } else if (app.swapFirstSq.x === x && app.swapFirstSq.y === y) {
          app.swapFirstSq = null;
        } else {
          app.state = CC.ArimaaEngine.swapSetupPieces(state, app.swapFirstSq.x, app.swapFirstSq.y, x, y);
          app.swapFirstSq = null;
          CC.playSound('move', app.progress.soundEnabled);
        }
        renderAll();
      }
      return;
    }

    // 1. Check if clicking a glowing Pull target
    const pulls = CC.ArimaaEngine.getPullTargets(state);
    const pullClick = pulls.find(function (p) { return p.fromX === x && p.fromY === y; });
    if (pullClick && (!app.selectedSq || !clickedPiece || clickedPiece.color !== app.humanColor)) {
      pushArimaaUndoIfTurnStart();
      executeHumanArimaaStep(pullClick, null);
      return;
    }

    // 2. If currently finishing a Push (chose stronger piece -> chose weaker enemy -> now choosing destination)
    if (app.selectedSq && app.pendingPush) {
      const moves = CC.ArimaaEngine.getPieceMoves(state, app.selectedSq.x, app.selectedSq.y);
      const pushAction = moves.find(function (m) {
        return m.type === 'push' &&
          m.enemyX === app.pendingPush.enemyX &&
          m.enemyY === app.pendingPush.enemyY &&
          m.toX === x && m.toY === y;
      });
      if (pushAction) {
        pushArimaaUndoIfTurnStart();
        executeHumanArimaaStep(pushAction, null);
        return;
      }
      app.pendingPush = null;
    }

    // 3. If a friendly piece is selected, check 1-step move OR starting a Push on an adjacent weaker enemy
    if (app.selectedSq) {
      const moves = CC.ArimaaEngine.getPieceMoves(state, app.selectedSq.x, app.selectedSq.y);
      const stepAction = moves.find(function (m) {
        return m.type === 'step' && m.toX === x && m.toY === y;
      });
      if (stepAction) {
        pushArimaaUndoIfTurnStart();
        executeHumanArimaaStep(stepAction, { x: x, y: y });
        return;
      }

      const pushCandidates = moves.filter(function (m) {
        return m.type === 'push' && m.enemyX === x && m.enemyY === y;
      });
      if (pushCandidates.length > 0) {
        app.pendingPush = { enemyX: x, enemyY: y };
        renderAll();
        return;
      }
    }

    // 4. Select friendly piece
    if (clickedPiece && clickedPiece.color === app.humanColor && state.stepsLeft > 0) {
      if (app.selectedSq && app.selectedSq.x === x && app.selectedSq.y === y) {
        app.selectedSq = null;
      } else {
        app.selectedSq = { x: x, y: y };
      }
      app.pendingPush = null;
      renderAll();
    } else {
      app.selectedSq = null;
      app.pendingPush = null;
      renderAll();
    }
  }

  function pushArimaaUndoIfTurnStart() {
    if (app.state.stepStack.length === 0) {
      app.undoStack.push(CC.ArimaaEngine.cloneState(app.state));
    }
  }

  function executeHumanArimaaStep(action, nextSelected) {
    cancelActiveFlights();
    const prev = app.state;
    const trail = computeArimaaStepFlights(prev, action);
    app.state = CC.ArimaaEngine.applyStepAction(prev, action);
    app.selectedSq = nextSelected;
    app.pendingPush = null;
    app.lastPath = { steps: trail.steps, hurdle: null, settled: false };
    app.flightHiddenKeys = new Set(trail.flights.map(function (f) { return f.toX + ',' + f.toY; }));
    afterArimaaHumanStep(action, trail.flights);
  }

  function afterArimaaHumanStep(action, flights) {
    const st = app.state;
    const lastStep = st.stepStack[st.stepStack.length - 1];
    if (lastStep && lastStep.trapped && lastStep.trapped.length > 0) {
      CC.playSound('capture', app.progress.soundEnabled);
      setSpeech(CC.getQuip('trap', { tier: activeTier() }), 'shocked', 'anim-gasp');
    } else if (action.type === 'push' || action.type === 'pull') {
      CC.playSound('move', app.progress.soundEnabled);
      setSpeech(CC.getQuip('push_pull', { tier: activeTier() }), 'idle', 'anim-hop');
    } else {
      CC.playSound('move', app.progress.soundEnabled);
      setSpeech(CC.getQuip('arimaa_step', { tier: activeTier() }), 'idle', 'anim-hop');
    }

    // Auto-complete immediate Goal Win if human's own Rabbit landed on Goal row
    if (CC.ArimaaEngine.hasRabbitOnGoal(st.board, app.humanColor)) {
      completeArimaaHumanTurn();
      return;
    }

    // Auto-end turn when 0 steps left and turn is legal
    if (st.stepsLeft === 0) {
      const check = CC.ArimaaEngine.canEndTurn(st);
      if (check.ok) {
        completeArimaaHumanTurn();
        return;
      }
    }
    renderAll();
    if (flights) launchBoardFlights(flights);
  }

  function completeArimaaHumanTurn() {
    const check = CC.ArimaaEngine.canEndTurn(app.state);
    if (!check.ok) {
      els.specialAlert.textContent = check.reason;
      els.specialAlert.classList.remove('hidden');
      return;
    }
    app.selectedSq = null;
    app.pendingPush = null;
    app.state = CC.ArimaaEngine.endTurn(app.state);
    renderAll();
    if (app.state.gameOver) {
      finishGame(app.state.gameOver);
    } else {
      triggerAiTurn();
    }
  }

  const FAIRY_KINDS = new Set(['A', 'C', 'M', 'G', 'Y', 'O', 'Z', 'L', 'D', 'E', 'T', 'V', 'F', 'S']);

  function handleMoveEffects(state, actor, extra) {
    const lm = state.lastMove;
    const isCheck = CC.ChessEngine.isInCheck(state, state.turn);
    const tier = activeTier();
    const ctx = extra || {};

    if (lm && lm.exploded) {
      CC.playSound('move', app.progress.soundEnabled);
      if (!state.gameOver) {
        setSpeech(CC.getQuip('boom', { tier: tier }), 'shocked', 'anim-gasp');
      }
      return;
    }

    const isEndgame = app.mode === 'endgame';
    const quipBase = {
      tier: tier,
      isEndgame: isEndgame,
      categoryId: isEndgame ? app.endgameCatId : null
    };

    if (isCheck && !state.gameOver) {
      CC.playSound('check', app.progress.soundEnabled);
      if (actor === 'ai') {
        setSpeech(CC.getQuip('check', quipBase), 'smug', 'anim-hop');
      } else {
        setSpeech(CC.getQuip('player_check', quipBase), 'sweating', 'anim-gasp');
      }
      return;
    }

    if (lm && lm.capture) {
      CC.playSound('capture', app.progress.soundEnabled);
      if (!state.gameOver) {
        if (actor === 'ai') {
          setSpeech(CC.getQuip('ai_capture', quipBase), 'smug', 'anim-chuckle');
        } else {
          setSpeech(CC.getQuip('player_capture', quipBase), 'shocked', 'anim-gasp');
        }
      }
      return;
    }

    if (lm && lm.promo && !state.gameOver) {
      CC.playSound('check', app.progress.soundEnabled);
      if (actor === 'ai') {
        setSpeech(CC.getQuip('promotion', quipBase), 'smug', 'anim-hop');
      } else {
        setSpeech(CC.getQuip('player_promotion', quipBase), 'shocked', 'anim-gasp');
      }
      return;
    }

    CC.playSound('move', app.progress.soundEnabled);
    if (state.gameOver) return;

    const kind = lm ? lm.pieceKind : '';
    const isFairy = FAIRY_KINDS.has(kind);

    if (actor === 'ai') {
      const mood = isEndgame
        ? 'idle'
        : ((typeof ctx.evalScore === 'number' && ctx.evalScore >= 250) ? 'smug' : 'idle');
      setSpeech(
        CC.getQuip('ai_move', {
          tier: tier,
          isEndgame: isEndgame,
          categoryId: isEndgame ? app.endgameCatId : null,
          castle: !!(lm && lm.castle),
          pieceKind: kind,
          isFairyPiece: isFairy,
          evalScore: ctx.evalScore,
          clockMoves: Math.floor((state.halfmove || 0) / 2)
        }),
        mood,
        'anim-chuckle'
      );
    } else {
      const isBlunder = typeof ctx.evalJumpForAi === 'number' && ctx.evalJumpForAi >= 210;
      setSpeech(
        CC.getQuip('player_move', {
          tier: tier,
          isEndgame: isEndgame,
          categoryId: isEndgame ? app.endgameCatId : null,
          castle: !!(lm && lm.castle),
          pieceKind: kind,
          isFairyPiece: isFairy,
          blunder: isBlunder
        }),
        isBlunder ? 'smug' : 'idle',
        isBlunder ? 'anim-chuckle' : 'anim-hop'
      );
    }
  }

  const MIN_AI_THINK_MS = 2050;
  const MIN_ENDGAME_AI_THINK_MS = 560;

  function effectiveAiTierCfg() {
    if (app.mode !== 'endgame') return activeTierCfg();
    const drill = getActiveEndgameDrill();
    if (isGuidedDrill(drill)) {
      return { tier: 5, searchDepth: 5, quiescenceDepth: 6, timeBudgetMs: 650, noiseCp: 0, blunderChance: 0 };
    }
    return { tier: 6, searchDepth: 6, quiescenceDepth: 7, timeBudgetMs: 950, noiseCp: 0, blunderChance: 0 };
  }

  function calcChessMaterial(state, color) {
    let sum = 0;
    const vals = CC.AIEngine.PIECE_VALUES;
    for (let i = 0; i < state.board.length; i++) {
      const p = state.board[i];
      if (p && p.color === color && p.kind !== 'K') {
        sum += vals[p.kind] || 100;
      }
    }
    return sum;
  }

  function getPositionRepetitionCount(state) {
    if (!state || !state.repCounts || !CC.ChessEngine || !CC.ChessEngine.posKey) return 0;
    return state.repCounts[CC.ChessEngine.posKey(state)] || 0;
  }

  function analyzeEndgameSituation(state) {
    if (!state || state.gameOver) return '';
    const CE = CC.ChessEngine;
    if (getPositionRepetitionCount(state) === 2) {
      return '🔁 Repetition Warning: Position repeated 2× — repeating once more causes a Threefold Repetition draw!';
    }
    const probe = CE.cloneState(state);
    probe.turn = 'b';
    const bLegal = CE.generateLegalMoves(probe);
    const bInCheck = CE.isInCheck(state, 'b');

    if (state.turn === 'w' && !bInCheck) {
      if (bLegal.length === 1) {
        return '⚠️ Stalemate Alert: Pippin currently has 1 legal move—leave an escape square unless delivering checkmate!';
      }
      if (bLegal.length <= 3) {
        return `⚠️ Tight Box: Pippin only has ${bLegal.length} legal moves right now—watch out for stalemate!`;
      }
    }

    if (app.endgameCatId === 'bishop_knight_mate') {
      for (let i = 0; i < state.board.length; i++) {
        const p = state.board[i];
        if (p && p.color === 'w' && p.kind === 'B') {
          const bx = i % 8;
          const by = Math.floor(i / 8);
          const isDarkB = ((bx + by) & 1) === 1;
          return isDarkB
            ? '🎯 Matching Mate Corners: Herd Pippin toward a1 or h8 (dark corners).'
            : '🎯 Matching Mate Corners: Herd Pippin toward a8 or h1 (light corners).';
        }
      }
    }

    if (app.endgameCatId === 'pawn_promo') {
      let wKing = null;
      let bKing = null;
      const wPawns = [];
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const p = state.board[y * 8 + x];
          if (!p) continue;
          if (p.color === 'w' && p.kind === 'K') wKing = { x: x, y: y };
          else if (p.color === 'b' && p.kind === 'K') bKing = { x: x, y: y };
          else if (p.color === 'w' && p.kind === 'P') wPawns.push({ x: x, y: y });
        }
      }
      if (wPawns.length === 1 && wKing && bKing) {
        const wp = wPawns[0];
        const distPromo = wp.y;
        const bSquareDist = Math.max(Math.abs(bKing.x - wp.x), bKing.y);
        if (state.turn === 'w' && distPromo < bSquareDist) {
          return '📐 Live Square Check: Pippin’s King is outside the Rule of the Square—push straight to promote!';
        }
        const dx = Math.abs(wKing.x - bKing.x);
        const dy = Math.abs(wKing.y - bKing.y);
        if ((dx === 0 && dy === 2) || (dy === 0 && dx === 2)) {
          return state.turn === 'b'
            ? '👑 Direct Opposition Held! Pippin must step aside.'
            : '📐 Kings face off—advance onto Key Squares or flank when Pippin steps back!';
        }
      }
    }
    return '';
  }

  function explainEndgameCoachMove(state, move) {
    const CE = CC.ChessEngine;
    const after = CE.applyMove(state, move);
    if (after.gameOver && after.gameOver.winner === 'w') return 'Delivers checkmate!';
    if (move.promo) return 'Promotes your passed pawn!';
    if (move.capture) return 'Wins key material!';
    if (CE.isInCheck(after, 'b')) return 'Checks Pippin to push the King back.';

    const mover = CE.getPiece(state, move.fromX, move.fromY);
    if (mover && mover.kind === 'P') return 'Pushes your pawn closer to promotion.';
    if (mover && mover.kind === 'K') {
      const royals = CE.findRoyals(after, 'b');
      if (royals.length === 1) {
        const bk = royals[0];
        const dx = Math.abs(move.toX - bk.x);
        const dy = Math.abs(move.toY - bk.y);
        if ((dx === 0 && dy === 2) || (dy === 0 && dx === 2)) {
          return 'Seizes Direct Opposition!';
        }
      }
      return 'Brings your King up to help trap or escort.';
    }

    const bBefore = CE.generateLegalMoves(state, 'b').length;
    const bAfter = CE.generateLegalMoves(after, 'b').length;
    const pieceNames = { Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight' };
    const pieceName = (mover && pieceNames[mover.kind]) || 'piece';

    if (bAfter < bBefore && bAfter <= 5) {
      return `Reduces Pippin’s legal moves from ${bBefore} to ${bAfter}.`;
    }
    if (bBefore <= 1 && bAfter > 1) {
      return 'Gives Pippin an escape square to avoid stalemate.';
    }
    if (bAfter === bBefore && bAfter <= 4) {
      return `Tempo move—keeps Pippin limited to ${bAfter} ${bAfter === 1 ? 'square' : 'squares'}.`;
    }
    return `Repositions your ${pieceName} to prepare the next squeeze.`;
  }

  async function suggestEndgameCoachMove(isAuto) {
    if (app.mode !== 'endgame' || !app.state || app.state.gameOver || app.state.turn !== app.humanColor || app.aiThinking) {
      return;
    }
    if (isAuto && !isGuidedDrill(getActiveEndgameDrill())) {
      return;
    }
    const token = app.searchToken;
    const snapLen = app.state.history.length;
    const isCancelled = function () {
      return token !== app.searchToken || app.mode !== 'endgame' || !app.state || app.state.history.length !== snapLen;
    };
    const res = await CC.AIEngine.chooseChessMoveAsync(
      app.state,
      { tier: 6, searchDepth: 6, quiescenceDepth: 6, timeBudgetMs: 450, noiseCp: 0, blunderChance: 0, deterministic: true },
      isCancelled
    );
    if (isCancelled() || !res || !res.move) return;
    const m = res.move;
    const mover = CC.ChessEngine.getPiece(app.state, m.fromX, m.fromY);
    const prefix = mover && mover.kind !== 'P' ? mover.kind : '';
    const fromAlg = CC.ChessEngine.squareName(app.state, m.fromX, m.fromY);
    const toAlg = CC.ChessEngine.squareName(app.state, m.toX, m.toY);
    const promoTxt = m.promo ? '=' + m.promo : '';
    const why = explainEndgameCoachMove(app.state, m);
    app.endgameCoachMove = {
      fromX: m.fromX,
      fromY: m.fromY,
      toX: m.toX,
      toY: m.toY,
      label: `${prefix}${fromAlg} → ${toAlg}${promoTxt}`,
      why: why,
      manual: !isAuto
    };
    if (!isAuto) {
      app.endgameHintOpen = true;
      setSpeech(CC.getQuip('endgame_hint', { tier: activeTier() }), 'happy', 'anim-hop');
    }
    renderEndgameBar();
    renderBoard();
  }

  async function waitRemainingThinkTime(turnStartedAt, isCancelled) {
    const baseMs = app.mode === 'endgame' ? MIN_ENDGAME_AI_THINK_MS : MIN_AI_THINK_MS;
    const targetMs = baseMs + Math.floor(Math.random() * 200);
    const elapsed = (global.performance ? global.performance.now() : Date.now()) - turnStartedAt;
    if (elapsed < targetMs) {
      await new Promise(function (resolve) { setTimeout(resolve, targetMs - elapsed); });
    }
    return !(isCancelled && isCancelled());
  }

  async function triggerAiTurn() {
    if (!app.state || app.state.gameOver || app.state.turn !== app.aiColor) return;
    const token = ++app.searchToken;
    const turnStartedAt = global.performance ? global.performance.now() : Date.now();
    app.aiThinking = true;
    renderStatusOnly();
    renderMascot();

    const tierCfg = effectiveAiTierCfg();
    const v = CC.getVariant(app.variantId);
    const isCancelled = function () { return token !== app.searchToken; };

    // Brief natural paw-twitch pause so player sees their flight & Pippin's reaction
    await new Promise(function (resolve) { setTimeout(resolve, 260); });
    if (isCancelled()) return;

    if (v.engine === 'arimaa') {
      const res = await CC.AIEngine.chooseArimaaTurnAsync(app.state, tierCfg, isCancelled);
      if (isCancelled()) return;
      if (!(await waitRemainingThinkTime(turnStartedAt, isCancelled))) return;
      if (!res || !res.actions || res.actions.length === 0) {
        app.aiThinking = false;
        app.state.gameOver = { winner: app.humanColor, reason: 'Pippin has no legal Arimaa moves left!' };
        renderAll();
        finishGame(app.state.gameOver);
        return;
      }

      // Animate Pippin's steps one-by-one so player can watch!
      let hadSpecialQuip = false;
      for (let i = 0; i < res.actions.length; i++) {
        if (isCancelled()) return;
        cancelActiveFlights();
        const prevStepState = app.state;
        const act = res.actions[i];
        const stepTrail = computeArimaaStepFlights(prevStepState, act);
        app.state = CC.ArimaaEngine.applyStepAction(prevStepState, act);
        app.lastPath = { steps: stepTrail.steps, hurdle: null, settled: false };
        app.flightHiddenKeys = new Set(stepTrail.flights.map(function (f) { return f.toX + ',' + f.toY; }));

        const stepRec = app.state.stepStack[app.state.stepStack.length - 1];
        if (stepRec && stepRec.trapped && stepRec.trapped.length > 0) {
          CC.playSound('capture', app.progress.soundEnabled);
          setSpeech(CC.getQuip('trap', { tier: activeTier() }), 'smug', 'anim-chuckle');
          hadSpecialQuip = true;
        } else {
          CC.playSound('move', app.progress.soundEnabled);
          if (act.type === 'push' || act.type === 'pull') {
            setSpeech(CC.getQuip('push_pull', { tier: activeTier() }), 'smug', 'anim-hop');
            hadSpecialQuip = true;
          }
        }
        renderBoard();
        renderArimaaBar();
        launchBoardFlights(stepTrail.flights);
        if (i < res.actions.length - 1) {
          await new Promise(function (resolve) { setTimeout(resolve, 340); });
        } else {
          await new Promise(function (resolve) { setTimeout(resolve, 240); });
        }
      }

      if (isCancelled()) return;
      app.state = CC.ArimaaEngine.endTurn(app.state);
      app.aiThinking = false;
      if (!app.state.gameOver && !hadSpecialQuip) {
        setSpeech(CC.getQuip('arimaa_turn', { tier: activeTier() }), 'idle', 'anim-chuckle');
      }
      renderAll();
      if (app.state.gameOver) {
        finishGame(app.state.gameOver);
      }
      return;
    }

    // Chess & Variants AI
    const res = await CC.AIEngine.chooseChessMoveAsync(app.state, tierCfg, isCancelled);
    if (isCancelled()) return;
    if (!(await waitRemainingThinkTime(turnStartedAt, isCancelled))) return;

    app.aiThinking = false;

    if (!res || !res.move) {
      renderAll();
      return;
    }

    cancelActiveFlights();
    const prevAiState = app.state;
    const aiTrail = computeChessMoveTrail(prevAiState, res.move);
    app.state = CC.ChessEngine.applyMove(prevAiState, res.move);
    app.lastPath = { steps: aiTrail.steps, hurdle: aiTrail.hurdle, settled: false };
    app.blastEffect = computeAtomicBlastEffect(prevAiState, res.move);
    app.flightHiddenKeys = new Set(aiTrail.flights.map(function (f) { return f.toX + ',' + f.toY; }));

    handleMoveEffects(app.state, 'ai', { evalScore: res.score });

    if (app.mode === 'endgame' && !app.state.gameOver && app.endgamePromoPending > 0) {
      const drill = getActiveEndgameDrill();
      if (drill.goalType === 'promote_safe') {
        const matDiff = calcChessMaterial(app.state, app.humanColor) - calcChessMaterial(app.state, app.aiColor);
        if (matDiff >= 400) {
          app.state.gameOver = {
            winner: app.humanColor,
            reason: 'Clean Promotion! Your pawn promoted safely with a winning advantage!'
          };
          app.endgamePromoPending = 0;
        } else {
          app.endgamePromoPending--;
        }
      } else {
        app.endgamePromoPending = 0;
      }
    }

    renderAll();
    launchBoardFlights(aiTrail.flights);

    if (app.state.gameOver) {
      finishGame(app.state.gameOver);
    } else if (app.mode === 'endgame') {
      const drill = getActiveEndgameDrill();
      if (isGuidedDrill(drill) && app.progress.hintsEnabled) {
        suggestEndgameCoachMove(true);
      }
    }
  }

  const GAME_OVER_MODAL_DELAY_MS = 2800;

  function clearGameOverModalTimer() {
    if (app.gameOverModalTimer) {
      clearTimeout(app.gameOverModalTimer);
      app.gameOverModalTimer = null;
    }
  }

  function finishGame(gameOver) {
    if (app.gameScored) return;
    app.gameScored = true;
    clearGameOverModalTimer();
    let outcome = 'draw';
    if (gameOver.winner === app.humanColor) outcome = 'win';
    else if (gameOver.winner === app.aiColor) outcome = 'loss';

    if (app.mode === 'endgame') {
      const cat = getActiveEndgameCat();
      const drill = getActiveEndgameDrill();
      const fullMoves = Math.max(1, Math.ceil((app.state.history.length || 1) / 2));
      let endoRec = null;
      if (outcome === 'win' && CC.recordEndgameCompletion) {
        endoRec = CC.recordEndgameCompletion(app.progress, drill.id, fullMoves);
      }
      const nextTarget = getNextEndgameTarget();
      const catMasteredNow = isEndgameCatMastered(cat.id);
      populateVariantControls();
      renderEndgameBar();

      let title = 'Draw!';
      let quip = CC.getQuip('endgame_draw', { tier: activeTier(), categoryId: cat.id });
      let mood = 'idle';
      let reason = gameOver.reason;

      if (outcome === 'win') {
        if (!nextTarget && catMasteredNow) {
          title = 'All 5 Levels Mastered!';
        } else if (nextTarget && nextTarget.isLevelUp) {
          title = `${cat.shortName} Mastered!`;
        } else {
          title = `${drill.stageLabel} Complete!`;
        }
        mood = 'defeat';
        quip = CC.getQuip('endgame_win', { tier: activeTier(), categoryId: cat.id });
        CC.playSound(endoRec && endoRec.firstSolve ? 'levelup' : 'win', app.progress.soundEnabled);
      } else if (outcome === 'loss') {
        title = 'Stage Failed!';
        mood = 'victory';
        quip = CC.getQuip('win_ai', { tier: activeTier() });
        CC.playSound('lose', app.progress.soundEnabled);
      } else {
        if (/50-move/i.test(reason)) {
          title = '50-Move Limit Reached!';
          reason = '50-Move Rule Draw! You must deliver checkmate within 50 moves to pass this stage.';
          mood = 'victory';
          quip = CC.getQuip('endgame_50move', { tier: activeTier(), categoryId: cat.id });
          CC.playSound('lose', app.progress.soundEnabled);
        } else if (/repetition/i.test(reason)) {
          title = 'Threefold Repetition!';
          reason = 'Threefold repetition draw — the same position occurred 3 times. You must deliver checkmate to pass this stage.';
          mood = 'victory';
          quip = CC.getQuip('endgame_repetition', { tier: activeTier(), categoryId: cat.id });
          CC.playSound('lose', app.progress.soundEnabled);
        } else if (/stalemate/i.test(reason)) {
          title = 'Stalemate!';
          reason += ' Tip: always leave the defending King at least one square until checkmate!';
          quip = CC.getQuip('endgame_stalemate', { tier: activeTier(), categoryId: cat.id });
          CC.playSound('boop', app.progress.soundEnabled);
        } else if (/insufficient/i.test(reason)) {
          title = 'Insufficient Material!';
          mood = 'victory';
          CC.playSound('lose', app.progress.soundEnabled);
        } else {
          CC.playSound('boop', app.progress.soundEnabled);
        }
      }

      setSpeech(quip, mood, outcome === 'win' ? 'anim-gasp' : 'anim-hop');
      renderMascot();
      renderStatusOnly();

      els.gameOverPortrait.innerHTML = CC.renderMascotSvg(activeTier(), mood);
      els.gameOverTitle.textContent = title;
      els.gameOverReason.textContent = reason;
      els.gameOverQuip.textContent = `"${quip}"`;

      const solvedInCat = cat.drills.filter(function (d) {
        return !!(app.progress.completedEndgames && app.progress.completedEndgames[d.id]);
      }).length;
      const stepsLeftInCat = Math.max(0, cat.drills.length - solvedInCat);
      els.gameOverXpBox.classList.add('plain');
      if (outcome === 'win' && endoRec) {
        els.gameOverXpBox.textContent = `Checkmated in ${fullMoves} ${fullMoves === 1 ? 'move' : 'moves'}`;
      } else {
        els.gameOverXpBox.textContent = stepsLeftInCat === 0
          ? 'Replay any step or advance to the next level.'
          : 'Complete Guided and Solo 1–3 within 50 moves to advance to the next level.';
      }

      const canModalAdvance = outcome === 'win' && !!nextTarget;
      els.btnModalNextDrill.classList.toggle('hidden', !canModalAdvance);
      if (canModalAdvance) {
        if (nextTarget.isLevelUp) {
          const nextCat = CC.getEndgameCategory(nextTarget.catId);
          els.btnModalNextDrill.textContent = `⬆ Advance to ${nextCat.name}`;
        } else {
          els.btnModalNextDrill.textContent = `➡ Start ${nextTarget.drill.stageLabel}`;
        }
      }
      els.btnPlayAgain.textContent = outcome === 'win' ? '↺ Replay Step' : '↺ Retry Step';

      if (!app.activeFlights || app.activeFlights.length === 0) {
        triggerGameOverBoardEffect();
      }
      app.gameOverModalTimer = setTimeout(function () {
        app.gameOverModalTimer = null;
        if (app.state && app.state.gameOver) {
          els.gameOverModal.classList.remove('hidden');
        }
      }, GAME_OVER_MODAL_DELAY_MS);
      return;
    }

    els.btnModalNextDrill.classList.add('hidden');
    els.btnPlayAgain.textContent = 'Play Again';

    const evo = CC.recordGameOutcome(app.progress, outcome, app.variantId);
    populateVariantControls();

    let title = 'Draw!';
    let quip = CC.getQuip('draw', { tier: activeTier() });
    let mood = 'idle';

    if (outcome === 'win') {
      title = 'You Beat Pippin!';
      mood = 'defeat';
      quip = evo.leveledUp
        ? CC.getQuip('levelup', { tier: activeTier() })
        : CC.getQuip('win_player', { tier: activeTier() });
      CC.playSound(evo.leveledUp ? 'levelup' : 'win', app.progress.soundEnabled);
    } else if (outcome === 'loss') {
      title = 'Pippin Wins!';
      mood = 'victory';
      quip = CC.getQuip('win_ai', { tier: activeTier() });
      CC.playSound('lose', app.progress.soundEnabled);
    } else {
      if (/repetition/i.test(gameOver.reason)) {
        title = 'Threefold Repetition!';
      } else if (/stalemate/i.test(gameOver.reason)) {
        title = 'Stalemate!';
      } else if (/50-move/i.test(gameOver.reason)) {
        title = '50-Move Rule Draw!';
      } else if (/insufficient/i.test(gameOver.reason)) {
        title = 'Insufficient Material!';
      }
      CC.playSound('boop', app.progress.soundEnabled);
    }

    setSpeech(quip, mood, outcome === 'win' ? 'anim-gasp' : 'anim-hop');
    renderMascot();
    renderStatusOnly();

    const tierCfg = activeTierCfg();
    els.gameOverPortrait.innerHTML = CC.renderMascotSvg(activeTier(), mood);
    els.gameOverTitle.textContent = title;
    els.gameOverReason.textContent = gameOver.reason;
    els.gameOverQuip.textContent = `"${quip}"`;

    const signStr = evo.ratingDelta >= 0 ? `+${evo.ratingDelta}` : `${evo.ratingDelta}`;
    let xpText = `Rating: ${app.progress.rating} (${signStr}) • Streak: ${app.progress.streak}`;
    if (evo.leveledUp) {
      xpText = `🎉 LEVEL UP! Pippin evolved to Level ${evo.newTier}: ${tierCfg.name}! (${signStr} Rating)`;
    } else if (evo.leveledDown) {
      xpText = `Rating ${app.progress.rating} (${signStr}) — Pippin relaxed to Level ${evo.newTier} to keep it fun!`;
    }
    els.gameOverXpBox.classList.remove('plain');
    els.gameOverXpBox.textContent = xpText;

    // Delay modal popup so player can clearly watch the final move & checkmate/win on the board
    if (!app.activeFlights || app.activeFlights.length === 0) {
      triggerGameOverBoardEffect();
    }
    app.gameOverModalTimer = setTimeout(function () {
      app.gameOverModalTimer = null;
      if (app.state && app.state.gameOver) {
        els.gameOverModal.classList.remove('hidden');
      }
    }, GAME_OVER_MODAL_DELAY_MS);
  }

  function renderStatusOnly() {
    const state = app.state;
    const v = CC.getVariant(app.variantId);
    const turnSideName = v.engine === 'arimaa'
      ? (state.turn === 'w' ? 'Gold' : 'Silver')
      : (state.turn === 'w' ? 'White' : 'Black');

    els.turnDot.className = 'turn-dot' + (state.turn === 'b' ? ' black' : '') + (app.aiThinking ? ' thinking' : '');
    if (state.gameOver) {
      els.turnStatusText.textContent = state.gameOver.winner === 'draw'
        ? 'Game Over — Draw'
        : (state.gameOver.winner === app.humanColor ? 'Game Over — You Win!' : 'Game Over — Pippin Wins!');
    } else if (app.aiThinking) {
      els.turnStatusText.textContent = `Pippin is thinking (${turnSideName})...`;
    } else {
      els.turnStatusText.textContent = `Your Turn (${turnSideName})`;
    }

    // Special Alert bar
    let alertMsg = '';
    let isRepWarn = false;
    if (state.gameOver) {
      alertMsg = '🏁 ' + state.gameOver.reason;
    } else if (app.illegalNotice) {
      alertMsg = '🚫 ' + app.illegalNotice;
    } else if (v.engine === 'chess') {
      const inChk = CC.ChessEngine.isInCheck(state, state.turn);
      const repCount = getPositionRepetitionCount(state);
      isRepWarn = repCount === 2;
      if (inChk && isRepWarn) {
        alertMsg = state.turn === app.humanColor
          ? '⚠️ Check! • 🔁 Position repeated 2× (1 more = Threefold Repetition draw!)'
          : '🔥 Pippin is in Check! • 🔁 Position repeated 2× (1 more = Threefold Repetition draw!)';
      } else if (isRepWarn) {
        alertMsg = '🔁 Warning: Position repeated 2× — 1 more repeat triggers a Threefold Repetition draw!';
      } else if (inChk) {
        alertMsg = state.turn === app.humanColor
          ? '⚠️ Check! Protect your royal piece!'
          : '🔥 Pippin is in Check!';
      } else if (v.id === 'tamerlane') {
        alertMsg = '🏰 Tip: Move your King into your opponent’s protruding Citadel to claim a Draw! Stalemate also wins.';
      }
    } else if (!state.gameOver && v.engine === 'arimaa' && state.swapSetupMode) {
      alertMsg = '🔀 Setup Swap Active: Click any two of your pieces to swap their starting squares!';
    } else if (!state.gameOver && v.engine === 'arimaa' && state.stepsLeft === 0 && !CC.ArimaaEngine.canEndTurn(state).ok) {
      alertMsg = CC.ArimaaEngine.canEndTurn(state).reason;
    }

    els.specialAlert.classList.toggle('rep-warn', isRepWarn);
    if (alertMsg) {
      els.specialAlert.textContent = alertMsg;
      els.specialAlert.classList.remove('hidden');
    } else {
      els.specialAlert.classList.add('hidden');
    }
  }

  function renderArimaaBar() {
    const v = CC.getVariant(app.variantId);
    if (v.engine !== 'arimaa') {
      els.arimaaBar.classList.add('hidden');
      return;
    }
    els.arimaaBar.classList.remove('hidden');
    const st = app.state;
    let pipsHtml = '';
    for (let i = 0; i < 4; i++) {
      pipsHtml += `<span class="step-pip ${i >= st.stepsLeft ? 'used' : ''}"></span>`;
    }
    els.arimaaStepPips.innerHTML = pipsHtml;
    els.arimaaStepText.textContent = `${st.stepsLeft} left`;

    const pulls = CC.ArimaaEngine.getPullTargets(st);
    if (st.swapSetupMode) {
      els.arimaaHintText.textContent = 'Swap Mode: click two friendly pieces to swap them, or click Swap Setup again when done.';
    } else if (app.pendingPush) {
      els.arimaaHintText.textContent = 'Push started! Click an amber-highlighted empty square to shove that enemy.';
    } else if (pulls.length > 0 && st.turn === app.humanColor) {
      els.arimaaHintText.textContent = 'Pull ready! Click the glowing violet enemy to pull it behind you, or keep stepping / End Turn.';
    } else {
      els.arimaaHintText.textContent = 'Click your piece to step, click an amber weaker enemy to PUSH (2 steps), or End Turn after >=1 net step.';
    }

    els.btnArimaaSwap.disabled = st.hasMovedYet || st.stepStack.length > 0 || st.turn !== app.humanColor || !!st.gameOver;
    els.btnArimaaSwap.classList.toggle('active', !!st.swapSetupMode);
    els.btnArimaaUndoStep.disabled = st.stepStack.length === 0 || st.turn !== app.humanColor || app.aiThinking || !!st.gameOver;
    const endCheck = CC.ArimaaEngine.canEndTurn(st);
    els.btnArimaaEndTurn.disabled = !endCheck.ok || st.turn !== app.humanColor || app.aiThinking || !!st.gameOver;
  }

  function renderEndgameBar() {
    if (!els.endgameBar) return;
    if (app.mode !== 'endgame') {
      els.endgameBar.classList.add('hidden');
      return;
    }
    els.endgameBar.classList.remove('hidden');
    const cat = getActiveEndgameCat();
    const drill = getActiveEndgameDrill();
    const halfMoves = (app.state && app.state.halfmove) || 0;
    const clockMoves = Math.floor(halfMoves / 2);
    const movesLeft = Math.max(0, 50 - clockMoves);
    const solvedMap = (app.progress && app.progress.completedEndgames) || {};
    const guided = isGuidedDrill(drill);
    const catMastered = isEndgameCatMastered(cat.id);

    els.endgameLevelBadge.textContent = `Level ${cat.levelNum || 1} of ${CC.ENDGAME_CATEGORIES.length} ›`;
    els.endgameDrillTitle.textContent = drill.title;
    els.endgameGoalChip.textContent = guided ? 'Step 1 of 4 • Guided' : `Step ${drill.level} of 4 • Solo`;
    els.endgameMovesChip.textContent = `50-Move Limit: ${clockMoves} / 50 (${movesLeft} left)`;
    els.endgameMovesChip.classList.toggle('clock-warn', clockMoves >= 35 && clockMoves < 44);
    els.endgameMovesChip.classList.toggle('clock-danger', clockMoves >= 44);

    els.endgameLevelsStrip.classList.add('stage-stepper');
    const cIdx = CC.ENDGAME_CATEGORIES.findIndex(function (c) { return c.id === cat.id; });
    const nextCat = (cIdx >= 0 && cIdx + 1 < CC.ENDGAME_CATEGORIES.length) ? CC.ENDGAME_CATEGORIES[cIdx + 1] : null;
    const stepItemsHtml = cat.drills.map(function (d, dIdx) {
      const solved = !!solvedMap[d.id];
      const active = d.id === drill.id;
      const prevSolved = dIdx > 0 && !!solvedMap[cat.drills[dIdx - 1].id];
      const lbl = d.stageLabel || (d.showNextMove ? 'Guided' : `Solo ${dIdx}`);
      const dotTxt = solved ? '✓' : String(d.level);
      return `<button type="button" class="stepper-item${active ? ' active' : ''}${solved ? ' done' : ''}${prevSolved ? ' prev-done' : ''}" data-drill="${d.id}" title="${d.title}"><span class="stepper-dot">${dotTxt}</span><span class="stepper-label">${lbl}</span></button>`;
    }).join('');
    const milestoneLbl = nextCat ? nextCat.shortName.replace(/^\d+\.\s*/, 'Lv ' + nextCat.levelNum + ': ') : '🏆 Master';
    const lastStageSolved = !!solvedMap[cat.drills[cat.drills.length - 1].id];
    const milestoneHtml = `<div class="stepper-item milestone${catMastered ? ' unlocked' : ''}${lastStageSolved ? ' prev-done' : ''}" title="${catMastered ? 'Level mastered!' : 'Complete Steps 1–4 within 50 moves to master this level'}"><span class="stepper-dot">${catMastered ? '★' : '🏁'}</span><span class="stepper-label">${milestoneLbl}</span></div>`;
    els.endgameLevelsStrip.innerHTML = stepItemsHtml + milestoneHtml;

    const btns = els.endgameLevelsStrip.querySelectorAll('.stepper-item[data-drill]');
    for (let i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        startEndgameDrill(cat.id, this.dataset.drill);
      });
    }

    const showBox = app.endgameHintOpen;
    els.endgameHintBox.classList.toggle('hidden', !showBox);
    if (showBox) {
      const liveNote = app.state && !app.state.gameOver ? analyzeEndgameSituation(app.state) : '';
      els.endgameHintText.textContent = `💡 Coach Tip: ${drill.hint}${liveNote ? ' — ' + liveNote : ''}`;
      if (app.endgameCoachMove) {
        const whySuffix = app.endgameCoachMove.why ? ` (${app.endgameCoachMove.why})` : '';
        els.endgameCoachNote.textContent = `🧭 Next Move Arrow: ${app.endgameCoachMove.label}${whySuffix}`;
        els.endgameCoachNote.classList.remove('hidden');
      } else {
        els.endgameCoachNote.classList.add('hidden');
      }
    }

    els.btnEndgameHint.classList.toggle('active', app.endgameHintOpen);
    els.btnEndgameHint.textContent = app.endgameHintOpen ? '💬 Hide Tip' : '💬 Coach Tip';
    els.btnEndgameSuggestMove.disabled = !app.state || !!app.state.gameOver || app.aiThinking || app.state.turn !== app.humanColor;
    els.btnEndgameSuggestMove.textContent = '🧭 Suggest Move';
    const nxt = getNextEndgameTarget();
    const isLastCatDone = !nxt && catMastered;
    els.btnEndgameNext.disabled = !nxt;
    if (isLastCatDone) {
      els.btnEndgameNext.textContent = '🏆 All 5 Complete!';
    } else if (!nxt) {
      els.btnEndgameNext.textContent = '🏁 Final Stage';
    } else if (nxt.isLevelUp) {
      els.btnEndgameNext.textContent = '⬆ Next Level';
    } else {
      els.btnEndgameNext.textContent = 'Next Step ➡';
    }
  }

  function renderCapturedAndHistory() {
    const st = app.state;
    const capHuman = app.humanColor === 'w' ? st.capturedByW : st.capturedByB;
    const capAi = app.aiColor === 'w' ? st.capturedByW : st.capturedByB;

    els.capturedByPlayer.innerHTML = capHuman.map(function (p) {
      return `<span class="captured-mini">${CC.renderPieceSvg(p)}</span>`;
    }).join('');
    els.capturedByAi.innerHTML = capAi.map(function (p) {
      return `<span class="captured-mini">${CC.renderPieceSvg(p)}</span>`;
    }).join('');

    const vals = CC.AIEngine.PIECE_VALUES;
    const scoreOf = function (arr) {
      return arr.reduce(function (sum, p) {
        return sum + (vals[p.kind] || (CC.ArimaaEngine.RANKS[p.kind] ? CC.ArimaaEngine.RANKS[p.kind] * 100 : 100));
      }, 0);
    };
    const diff = Math.round((scoreOf(capHuman) - scoreOf(capAi)) / 100);
    els.playerAdvBadge.textContent = diff > 0 ? `+${diff}` : '';
    els.aiAdvBadge.textContent = diff < 0 ? `+${-diff}` : '';

    const hist = st.history || [];
    els.moveCountChip.textContent = `${hist.length} ${hist.length === 1 ? 'move' : 'moves'}`;
    if (hist.length === 0) {
      els.moveHistoryList.innerHTML = '<div class="empty-history">Make the first move!</div>';
    } else {
      let rowsHtml = '';
      for (let i = 0; i < hist.length; i += 2) {
        const turnNum = (i >> 1) + 1;
        const wMove = hist[i] ? hist[i].san : '';
        const bMove = hist[i + 1] ? hist[i + 1].san : '';
        rowsHtml += `
          <div class="move-row">
            <span class="move-num">${turnNum}.</span>
            <span class="move-san">${wMove}</span>
            <span class="move-san">${bMove}</span>
          </div>
        `;
      }
      els.moveHistoryList.innerHTML = rowsHtml;
      els.moveHistoryList.scrollTop = els.moveHistoryList.scrollHeight;
    }

    els.btnUndo.disabled = app.undoStack.length === 0;
  }

  function renderAll() {
    renderMascot();
    renderStatusOnly();
    renderArimaaBar();
    renderEndgameBar();
    renderBoard();
    renderCapturedAndHistory();
  }

  function openProgressionModal() {
    const p = app.progress;
    const total = p.wins + p.losses + p.draws;
    const winRate = total > 0 ? Math.round((p.wins / total) * 100) : 0;
    const totalDrills = CC.ENDGAME_CATEGORIES
      ? CC.ENDGAME_CATEGORIES.reduce(function (acc, c) { return acc + c.drills.length; }, 0)
      : 0;
    const solvedDrills = Object.keys(p.completedEndgames || {}).length;

    els.progStatsRow.innerHTML = `
      <div class="stat-tile"><span class="stat-val">${p.rating}</span><span class="stat-lbl">Skill Rating</span></div>
      <div class="stat-tile"><span class="stat-val">${p.wins} / ${total}</span><span class="stat-lbl">Wins (${winRate}%)</span></div>
      <div class="stat-tile"><span class="stat-val">${Object.keys(p.masteredVariants || {}).length}/${CC.VARIANTS.length}</span><span class="stat-lbl">Variants • Streak ${p.bestStreak}</span></div>
      <div class="stat-tile"><span class="stat-val">${solvedDrills}/${totalDrills}</span><span class="stat-lbl">Endgame Drills</span></div>
    `;

    els.difficultyModeSelect.value = p.difficultyMode || 'auto';

    const curTier = activeTier();
    els.tiersShowcase.innerHTML = CC.TIERS.map(function (t) {
      const unlocked = p.highestTier >= t.tier || p.difficultyMode === String(t.tier);
      return `
        <button type="button" class="tier-card clickable ${curTier === t.tier ? 'active' : ''} ${unlocked ? '' : 'locked'}" data-tier-select="${t.tier}" title="Click to set difficulty to Level ${t.tier}: ${t.name}">
          <div class="tier-card-svg">${CC.renderMascotSvg(t.tier, 'idle')}</div>
          <div class="tier-card-meta">
            <h4>${t.icon} Lv ${t.tier}: ${t.name}</h4>
            <p>${t.depthLabel}</p>
            <p>${t.minWins === 0 ? 'Starting Level' : `Auto unlock: ${t.minWins} wins`}</p>
          </div>
        </button>
      `;
    }).join('');

    const tierCards = els.tiersShowcase.querySelectorAll('.tier-card[data-tier-select]');
    for (let i = 0; i < tierCards.length; i++) {
      tierCards[i].addEventListener('click', function () {
        setDifficultyMode(this.dataset.tierSelect);
      });
    }

    els.variantMasteryGrid.innerHTML = CC.VARIANTS.map(function (v) {
      const wins = (p.masteredVariants && p.masteredVariants[v.id]) || 0;
      return `
        <div class="mastery-chip ${wins > 0 ? 'won' : ''}">
          <span>${v.icon} ${v.shortName}</span>
          <strong>${wins > 0 ? `⭐ ${wins}W` : '—'}</strong>
        </div>
      `;
    }).join('');

    els.progressionModal.classList.remove('hidden');
  }

  function bindEvents() {
    els.variantSelect.addEventListener('change', function (e) {
      selectVariant(e.target.value);
    });

    els.sideSelect.addEventListener('change', function (e) {
      app.sideChoice = e.target.value;
      startNewGame();
    });

    els.btnNewGame.addEventListener('click', startNewGame);

    els.btnEndgameMode.addEventListener('click', toggleEndgameMode);
    els.btnEndgameHint.addEventListener('click', function () {
      app.endgameHintOpen = !app.endgameHintOpen;
      renderEndgameBar();
      renderBoard();
    });
    els.btnEndgameSuggestMove.addEventListener('click', function () {
      suggestEndgameCoachMove(false);
    });
    els.btnEndgameRestart.addEventListener('click', function () {
      startEndgameDrill(app.endgameCatId, app.endgameDrillId);
    });
    els.btnEndgameNext.addEventListener('click', function () {
      const nxt = getNextEndgameTarget();
      if (nxt) startEndgameDrill(nxt.catId, nxt.drillId);
    });
    els.btnModalNextDrill.addEventListener('click', function () {
      const nxt = getNextEndgameTarget();
      if (nxt) startEndgameDrill(nxt.catId, nxt.drillId);
    });

    els.btnUndo.addEventListener('click', function () {
      if (app.undoStack.length === 0) return;
      app.searchToken++;
      cancelActiveFlights();
      clearGameOverModalTimer();
      app.lastPath = null;
      app.blastEffect = null;
      app.endgameCoachMove = null;
      app.endgamePromoPending = 0;
      app.gameOverAnimPlayed = false;
      app.aiThinking = false;
      app.selectedSq = null;
      app.pendingPush = null;
      app.state = app.undoStack.pop();
      els.gameOverModal.classList.add('hidden');
      renderAll();
    });

    els.btnFlip.addEventListener('click', function () {
      app.flipped = !app.flipped;
      renderBoard();
    });

    els.btnHints.addEventListener('click', function () {
      app.progress.hintsEnabled = !app.progress.hintsEnabled;
      CC.saveProgress(app.progress);
      els.btnHints.classList.toggle('active', app.progress.hintsEnabled);
      els.btnHints.textContent = app.progress.hintsEnabled ? '💡 Hints: On' : '💡 Hints: Off';
      if (app.mode === 'endgame') {
        const drill = getActiveEndgameDrill();
        if (app.progress.hintsEnabled && isGuidedDrill(drill) && !app.endgameCoachMove) {
          suggestEndgameCoachMove(true);
        }
        renderEndgameBar();
      }
      renderBoard();
    });

    els.btnSound.addEventListener('click', function () {
      app.progress.soundEnabled = !app.progress.soundEnabled;
      CC.saveProgress(app.progress);
      els.btnSound.textContent = app.progress.soundEnabled ? '🔊' : '🔇';
      if (app.progress.soundEnabled) CC.playSound('boop', true);
    });

    els.mascotPortraitBtn.addEventListener('click', function () {
      CC.playSound('boop', app.progress.soundEnabled);
      setSpeech(CC.getQuip('boop', { tier: activeTier() }), 'happy', 'anim-boop');
    });

    els.btnArimaaSwap.addEventListener('click', function () {
      if (CC.getVariant(app.variantId).engine !== 'arimaa') return;
      app.state.swapSetupMode = !app.state.swapSetupMode;
      app.swapFirstSq = null;
      app.selectedSq = null;
      renderAll();
    });

    els.btnArimaaUndoStep.addEventListener('click', function () {
      if (CC.getVariant(app.variantId).engine !== 'arimaa') return;
      app.state = CC.ArimaaEngine.undoStep(app.state);
      app.selectedSq = null;
      app.pendingPush = null;
      renderAll();
    });

    els.btnArimaaEndTurn.addEventListener('click', completeArimaaHumanTurn);

    els.btnPlayAgain.addEventListener('click', startNewGame);
    els.btnSwitchVariant.addEventListener('click', function () {
      els.gameOverModal.classList.add('hidden');
    });

    els.btnProgression.addEventListener('click', openProgressionModal);
    els.btnCloseProg.addEventListener('click', function () {
      els.progressionModal.classList.add('hidden');
    });

    if (els.quickDifficultySelect) {
      els.quickDifficultySelect.addEventListener('change', function (e) {
        setDifficultyMode(e.target.value);
      });
    }

    els.difficultyModeSelect.addEventListener('change', function (e) {
      setDifficultyMode(e.target.value);
    });

    els.btnResetProgress.addEventListener('click', function () {
      const fresh = CC.loadProgress();
      Object.assign(fresh, {
        wins: 0, losses: 0, draws: 0, streak: 0, bestStreak: 0,
        rating: 800, adaptiveTier: 1, highestTier: 1, masteredVariants: {},
        completedEndgames: {},
        difficultyMode: 'auto'
      });
      app.progress = fresh;
      CC.saveProgress(app.progress);
      populateVariantControls();
      populateDifficultyControls();
      renderMascot();
      openProgressionModal();
    });

    els.btnHelp.addEventListener('click', function () {
      els.helpModal.classList.remove('hidden');
    });
    els.btnCloseHelp.addEventListener('click', function () {
      els.helpModal.classList.add('hidden');
    });

    [els.progressionModal, els.helpModal].forEach(function (modal) {
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal) modal.classList.add('hidden');
      });
    });

    global.addEventListener('resize', function () {
      if (app.state) renderBoard();
    });
  }

  function init() {
    cacheDom();
    app.progress = CC.loadProgress();
    els.btnSound.textContent = app.progress.soundEnabled ? '🔊' : '🔇';
    els.btnHints.classList.toggle('active', app.progress.hintsEnabled);
    els.btnHints.textContent = app.progress.hintsEnabled ? '💡 Hints: On' : '💡 Hints: Off';

    populateVariantControls();
    populateDifficultyControls();
    bindEvents();
    try {
      const params = new URLSearchParams(global.location.search);
      const vParam = params.get('variant');
      if (vParam && CC.VARIANTS.some(function (v) { return v.id === vParam; })) {
        app.variantId = vParam;
        els.variantSelect.value = vParam;
        populateVariantControls();
      }
    } catch (_e) {}
    startNewGame();
    renderVariantGuide();
  }

  CC.App = app;
  CC.computeChessMoveTrail = computeChessMoveTrail;
  CC.startEndgameDrill = startEndgameDrill;
  CC.toggleEndgameMode = toggleEndgameMode;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
