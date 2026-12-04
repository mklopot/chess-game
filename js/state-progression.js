(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const STORAGE_KEY = 'whisker_crown_progress_v1';

  const TIERS = [
    {
      tier: 1,
      visualTier: 1,
      engineTier: 1,
      name: 'Cozy Cub',
      title: 'Pippin the Nap-Taker',
      icon: '🌱',
      minWins: 0,
      minRating: 0,
      depthLabel: 'Depth 1 • Casual',
      searchDepth: 1,
      quiescenceDepth: 0,
      noiseCp: 145,
      blunderChance: 0.30,
      timeBudgetMs: 110,
      arimaaBeam: 9,
      arimaaPlies: 1,
      moodDefault: 'Sleepy & Cheeky'
    },
    {
      tier: 2,
      visualTier: 1,
      engineTier: 1.5,
      name: 'Sleepy Sprout',
      title: 'Pippin the Yawning Cub',
      icon: '🌿',
      minWins: 3,
      minRating: 850,
      depthLabel: 'Depth 1+Q • Gentle',
      searchDepth: 1,
      quiescenceDepth: 1,
      noiseCp: 95,
      blunderChance: 0.21,
      timeBudgetMs: 160,
      arimaaBeam: 11,
      arimaaPlies: 1,
      moodDefault: 'Mellow & Playful'
    },
    {
      tier: 3,
      visualTier: 2,
      engineTier: 2,
      name: 'Curious Kit',
      title: 'Pippin the Paw-Scout',
      icon: '🔍',
      minWins: 6,
      minRating: 910,
      depthLabel: 'Depth 2 • Playful',
      searchDepth: 2,
      quiescenceDepth: 1,
      noiseCp: 58,
      blunderChance: 0.14,
      timeBudgetMs: 220,
      arimaaBeam: 13,
      arimaaPlies: 1,
      moodDefault: 'Curious & Snarky'
    },
    {
      tier: 4,
      visualTier: 2,
      engineTier: 2.5,
      name: 'Nimble Whiskers',
      title: 'Pippin the Quick-Paws',
      icon: '🐾',
      minWins: 10,
      minRating: 980,
      depthLabel: 'Depth 2+Q • Steady',
      searchDepth: 2,
      quiescenceDepth: 2,
      noiseCp: 32,
      blunderChance: 0.07,
      timeBudgetMs: 360,
      arimaaBeam: 16,
      arimaaPlies: 2,
      moodDefault: 'Alert & Cheeky'
    },
    {
      tier: 5,
      visualTier: 3,
      engineTier: 3,
      name: 'Clever Critter',
      title: 'Pippin the Snack Strategist',
      icon: '👓',
      minWins: 15,
      minRating: 1060,
      depthLabel: 'Depth 3+Q • Sharp',
      searchDepth: 3,
      quiescenceDepth: 3,
      noiseCp: 16,
      blunderChance: 0.02,
      timeBudgetMs: 550,
      arimaaBeam: 18,
      arimaaPlies: 2,
      moodDefault: 'Smug & Focused'
    },
    {
      tier: 6,
      visualTier: 3,
      engineTier: 3.5,
      name: 'Shrewd Scout',
      title: 'Pippin the Trap-Setter',
      icon: '🦊',
      minWins: 21,
      minRating: 1150,
      depthLabel: 'Depth 3+TT • Keen',
      searchDepth: 3,
      quiescenceDepth: 4,
      noiseCp: 8,
      blunderChance: 0,
      timeBudgetMs: 750,
      arimaaBeam: 20,
      arimaaPlies: 2,
      moodDefault: 'Wily & Sharp'
    },
    {
      tier: 7,
      visualTier: 4,
      engineTier: 4,
      name: 'Crafty Tactician',
      title: 'Captain Pippin Paws',
      icon: '🧭',
      minWins: 28,
      minRating: 1250,
      depthLabel: 'Depth 4+Q • Tactical',
      searchDepth: 4,
      quiescenceDepth: 4,
      noiseCp: 4,
      blunderChance: 0,
      timeBudgetMs: 950,
      arimaaBeam: 22,
      arimaaPlies: 2,
      moodDefault: 'Dapper & Calculating'
    },
    {
      tier: 8,
      visualTier: 4,
      engineTier: 4.5,
      name: 'Iron Strategist',
      title: 'Commander Pippin Paws',
      icon: '🛡️',
      minWins: 36,
      minRating: 1360,
      depthLabel: 'Depth 4+TT • Formidable',
      searchDepth: 4,
      quiescenceDepth: 5,
      noiseCp: 2,
      blunderChance: 0,
      timeBudgetMs: 1250,
      arimaaBeam: 26,
      arimaaPlies: 3,
      moodDefault: 'Poised & Relentless'
    },
    {
      tier: 9,
      visualTier: 5,
      engineTier: 5,
      name: 'Grandmaster Guardian',
      title: 'Grandmaster Pippin',
      icon: '👑',
      minWins: 45,
      minRating: 1480,
      depthLabel: 'Depth 5+TT • Master',
      searchDepth: 5,
      quiescenceDepth: 6,
      noiseCp: 0,
      blunderChance: 0,
      timeBudgetMs: 1650,
      arimaaBeam: 30,
      arimaaPlies: 3,
      moodDefault: 'Fierce & Regal'
    },
    {
      tier: 10,
      visualTier: 5,
      engineTier: 5.5,
      name: 'Royal Prodigy',
      title: 'Archduke Pippin Paws',
      icon: '🌟',
      minWins: 55,
      minRating: 1610,
      depthLabel: 'Depth 5+Q • Grandmaster',
      searchDepth: 5,
      quiescenceDepth: 7,
      noiseCp: 0,
      blunderChance: 0,
      timeBudgetMs: 1750,
      arimaaBeam: 33,
      arimaaPlies: 3,
      moodDefault: 'Regal & Unyielding'
    },
    {
      tier: 11,
      visualTier: 6,
      engineTier: 6,
      name: 'Apex Fluffball',
      title: 'Cosmic Master Pippin',
      icon: '✨',
      minWins: 66,
      minRating: 1750,
      depthLabel: 'Depth 6+TT • Mythic',
      searchDepth: 6,
      quiescenceDepth: 7,
      noiseCp: 0,
      blunderChance: 0,
      timeBudgetMs: 1850,
      arimaaBeam: 36,
      arimaaPlies: 3,
      moodDefault: 'Cosmic Overlord'
    }
  ];

  function createDefaultProgress() {
    return {
      wins: 0,
      losses: 0,
      draws: 0,
      streak: 0,
      bestStreak: 0,
      rating: 800,
      adaptiveTier: 1,
      highestTier: 1,
      masteredVariants: {},
      completedEndgames: {},
      difficultyMode: 'auto',
      soundEnabled: true,
      hintsEnabled: true
    };
  }

  function loadProgress() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultProgress();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultProgress(), parsed || {});
    } catch (_err) {
      return createDefaultProgress();
    }
  }

  function saveProgress(prog) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
      }
    } catch (_err) {
      // Ignore private browsing / quota errors
    }
  }

  function computeAdaptiveTier(prog) {
    let computed = 1;
    for (let i = 0; i < TIERS.length; i++) {
      const t = TIERS[i];
      // Require BOTH win milestone and rating floor so Pippin never jumps ahead from a single streak
      if (prog.wins >= t.minWins && prog.rating >= t.minRating) {
        computed = t.tier;
      }
    }
    // Cap progression to at most +1 tier per game and add gentle downgrade hysteresis
    const current = Math.max(1, Math.min(TIERS.length, prog.adaptiveTier || 1));
    if (computed > current + 1) {
      return current + 1;
    }
    if (computed < current) {
      const curCfg = TIERS[current - 1];
      if (prog.rating >= curCfg.minRating - 50) {
        return current;
      }
      return Math.max(1, current - 1);
    }
    return computed;
  }

  function getActiveTierNumber(prog) {
    if (prog.difficultyMode && prog.difficultyMode !== 'auto') {
      const forced = parseInt(prog.difficultyMode, 10);
      if (forced >= 1 && forced <= TIERS.length) return forced;
    }
    return Math.max(1, Math.min(TIERS.length, prog.adaptiveTier || 1));
  }

  function getTierConfig(tierNum) {
    return TIERS[Math.max(0, Math.min(TIERS.length - 1, (tierNum || 1) - 1))];
  }

  function getNextTierProgress(prog) {
    const activeTier = getActiveTierNumber(prog);
    if (activeTier >= TIERS.length) {
      return { percent: 100, label: 'Max Level Reached!' };
    }
    const cur = TIERS[activeTier - 1];
    const nxt = TIERS[activeTier];
    const winsNeeded = Math.max(0, nxt.minWins - prog.wins);
    const ratingNeeded = Math.max(0, nxt.minRating - prog.rating);
    const span = Math.max(1, nxt.minWins - cur.minWins);
    const done = Math.max(0, prog.wins - cur.minWins);
    const pct = Math.max(8, Math.min(98, Math.round((done / span) * 100)));
    let label;
    if (winsNeeded > 0) {
      label = winsNeeded === 1
        ? `1 win to Lv ${nxt.tier}`
        : `${winsNeeded} wins to Lv ${nxt.tier}`;
    } else if (ratingNeeded > 0) {
      label = `${ratingNeeded} rating to Lv ${nxt.tier}`;
    } else {
      label = `Ready for Lv ${nxt.tier}!`;
    }
    return {
      percent: pct,
      label: label
    };
  }

  function recordGameOutcome(prog, outcome, variantId) {
    const prevTier = Math.max(1, Math.min(TIERS.length, prog.adaptiveTier || 1));
    const tierPlayed = getActiveTierNumber(prog);
    const tierDiff = Math.max(-3, Math.min(4, tierPlayed - prevTier));
    let delta = 0;

    if (outcome === 'win') {
      prog.wins += 1;
      prog.streak += 1;
      if (prog.streak > prog.bestStreak) prog.bestStreak = prog.streak;
      const newVariantBonus = !prog.masteredVariants[variantId] ? 6 : 0;
      prog.masteredVariants[variantId] = (prog.masteredVariants[variantId] || 0) + 1;
      delta = Math.max(12, Math.min(34, 20 + Math.min(8, prog.streak * 2) + tierDiff * 3 + newVariantBonus));
      prog.rating = Math.min(2400, prog.rating + delta);
    } else if (outcome === 'loss') {
      prog.losses += 1;
      prog.streak = 0;
      delta = -Math.max(8, Math.min(24, 16 - Math.max(0, tierDiff * 2)));
      prog.rating = Math.max(650, prog.rating + delta);
    } else {
      prog.draws += 1;
      delta = 4;
      prog.rating = Math.min(2400, prog.rating + delta);
    }

    prog.adaptiveTier = computeAdaptiveTier(prog);
    if (prog.adaptiveTier > (prog.highestTier || 1)) {
      prog.highestTier = prog.adaptiveTier;
    }
    saveProgress(prog);

    return {
      ratingDelta: delta,
      prevTier,
      newTier: prog.adaptiveTier,
      leveledUp: prog.adaptiveTier > prevTier,
      leveledDown: prog.adaptiveTier < prevTier
    };
  }

  function recordEndgameCompletion(prog, drillId, movesTaken) {
    if (!prog.completedEndgames) prog.completedEndgames = {};
    const prev = prog.completedEndgames[drillId];
    const firstSolve = !prev;
    const prevBest = prev && prev.bestMoves ? prev.bestMoves : Infinity;
    const bestMoves = Math.min(prevBest, Math.max(1, movesTaken || 1));
    prog.completedEndgames[drillId] = {
      wins: (prev ? prev.wins : 0) + 1,
      bestMoves: bestMoves
    };
    saveProgress(prog);
    return {
      firstSolve: firstSolve,
      bestMoves: bestMoves,
      newBest: movesTaken > 0 && movesTaken < prevBest
    };
  }

  // Lightweight procedural Web Audio sound effects (100% client-side, zero assets)
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function tone(freq, dur, type, gainVal, delaySec) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delaySec || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal || 0.08, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playSound(kind, enabled) {
    if (!enabled) return;
    try {
      switch (kind) {
        case 'move':
          tone(280, 0.06, 'triangle', 0.07, 0);
          tone(190, 0.05, 'sine', 0.04, 0.015);
          break;
        case 'capture':
          tone(420, 0.07, 'square', 0.05, 0);
          tone(210, 0.09, 'triangle', 0.07, 0.02);
          break;
        case 'check':
          tone(660, 0.11, 'triangle', 0.08, 0);
          tone(880, 0.14, 'triangle', 0.07, 0.08);
          break;
        case 'boom':
          tone(110, 0.25, 'sawtooth', 0.11, 0);
          tone(72, 0.3, 'triangle', 0.1, 0.03);
          break;
        case 'win':
          tone(523.25, 0.13, 'triangle', 0.08, 0);
          tone(659.25, 0.13, 'triangle', 0.08, 0.1);
          tone(783.99, 0.22, 'triangle', 0.09, 0.2);
          break;
        case 'levelup':
          tone(523.25, 0.11, 'sine', 0.09, 0);
          tone(659.25, 0.11, 'sine', 0.09, 0.09);
          tone(783.99, 0.12, 'sine', 0.09, 0.18);
          tone(1046.5, 0.28, 'triangle', 0.11, 0.27);
          break;
        case 'lose':
          tone(392, 0.14, 'sine', 0.07, 0);
          tone(311.13, 0.22, 'sine', 0.07, 0.13);
          break;
        case 'boop':
          tone(580, 0.07, 'sine', 0.07, 0);
          tone(740, 0.09, 'sine', 0.06, 0.05);
          break;
        default:
          break;
      }
    } catch (_err) {
      // Audio playback blocked before interaction
    }
  }

  CC.TIERS = TIERS;
  CC.loadProgress = loadProgress;
  CC.saveProgress = saveProgress;
  CC.computeAdaptiveTier = computeAdaptiveTier;
  CC.getActiveTierNumber = getActiveTierNumber;
  CC.getTierConfig = getTierConfig;
  CC.getNextTierProgress = getNextTierProgress;
  CC.recordGameOutcome = recordGameOutcome;
  CC.recordEndgameCompletion = recordEndgameCompletion;
  CC.playSound = playSound;
})(window);
