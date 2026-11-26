(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const STORAGE_KEY = 'whisker_crown_progress_v1';

  const TIERS = [
    {
      tier: 1,
      name: 'Cozy Cub',
      title: 'Pippin the Nap-Taker',
      icon: '🌱',
      minWins: 0,
      minRating: 0,
      depthLabel: 'Depth 1 • Casual',
      searchDepth: 1,
      quiescenceDepth: 0,
      noiseCp: 135,
      blunderChance: 0.28,
      timeBudgetMs: 120,
      arimaaBeam: 10,
      arimaaPlies: 1,
      moodDefault: 'Sleepy & Cheeky'
    },
    {
      tier: 2,
      name: 'Curious Kit',
      title: 'Pippin the Paw-Scout',
      icon: '🔍',
      minWins: 1,
      minRating: 880,
      depthLabel: 'Depth 2 • Playful',
      searchDepth: 2,
      quiescenceDepth: 1,
      noiseCp: 58,
      blunderChance: 0.14,
      timeBudgetMs: 220,
      arimaaBeam: 14,
      arimaaPlies: 1,
      moodDefault: 'Curious & Snarky'
    },
    {
      tier: 3,
      name: 'Clever Critter',
      title: 'Pippin the Snack Strategist',
      icon: '👓',
      minWins: 3,
      minRating: 1030,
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
      tier: 4,
      name: 'Crafty Tactician',
      title: 'Captain Pippin Paws',
      icon: '🧭',
      minWins: 5,
      minRating: 1200,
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
      tier: 5,
      name: 'Grandmaster Guardian',
      title: 'Grandmaster Pippin',
      icon: '👑',
      minWins: 8,
      minRating: 1400,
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
      tier: 6,
      name: 'Apex Fluffball',
      title: 'Cosmic Master Pippin',
      icon: '✨',
      minWins: 12,
      minRating: 1640,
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
      if (prog.wins >= t.minWins || prog.rating >= t.minRating && t.tier > 1) {
        // Require BOTH reasonable rating or win milestone; wins drive progression cleanly
        if (prog.wins >= t.minWins && prog.rating >= t.minRating - 40) {
          computed = t.tier;
        } else if (prog.rating >= t.minRating + 60) {
          computed = t.tier;
        }
      }
    }
    // Gentle hysteresis on downgrade: only step down if rating fell 60 pts below current tier floor
    const current = prog.adaptiveTier || 1;
    if (computed < current) {
      const curCfg = TIERS[current - 1];
      if (prog.rating >= curCfg.minRating - 55) {
        return current;
      }
    }
    return computed;
  }

  function getActiveTierNumber(prog) {
    if (prog.difficultyMode && prog.difficultyMode !== 'auto') {
      const forced = parseInt(prog.difficultyMode, 10);
      if (forced >= 1 && forced <= 6) return forced;
    }
    return prog.adaptiveTier || 1;
  }

  function getTierConfig(tierNum) {
    return TIERS[Math.max(0, Math.min(TIERS.length - 1, (tierNum || 1) - 1))];
  }

  function getNextTierProgress(prog) {
    const activeTier = getActiveTierNumber(prog);
    if (activeTier >= TIERS.length) {
      return { percent: 100, label: 'Max Tier Reached!' };
    }
    const cur = TIERS[activeTier - 1];
    const nxt = TIERS[activeTier];
    const winsNeeded = Math.max(0, nxt.minWins - prog.wins);
    const span = Math.max(1, nxt.minWins - cur.minWins);
    const done = Math.max(0, prog.wins - cur.minWins);
    const pct = Math.max(8, Math.min(98, Math.round((done / span) * 100)));
    return {
      percent: pct,
      label: winsNeeded <= 1
        ? `1 win to Tier ${nxt.tier}`
        : `${winsNeeded} wins to Tier ${nxt.tier}`
    };
  }

  function recordGameOutcome(prog, outcome, variantId) {
    const prevTier = prog.adaptiveTier || 1;
    const tierPlayed = getActiveTierNumber(prog);
    const tierExpectedBonus = (tierPlayed - prevTier) * 12;
    let delta = 0;

    if (outcome === 'win') {
      prog.wins += 1;
      prog.streak += 1;
      if (prog.streak > prog.bestStreak) prog.bestStreak = prog.streak;
      const newVariantBonus = !prog.masteredVariants[variantId] ? 25 : 0;
      prog.masteredVariants[variantId] = (prog.masteredVariants[variantId] || 0) + 1;
      delta = Math.max(25, 72 + Math.min(40, prog.streak * 10) + tierExpectedBonus + newVariantBonus);
      prog.rating = Math.min(2400, prog.rating + delta);
    } else if (outcome === 'loss') {
      prog.losses += 1;
      prog.streak = 0;
      delta = -Math.max(10, Math.min(35, 22 - Math.max(0, tierExpectedBonus)));
      prog.rating = Math.max(650, prog.rating + delta);
    } else {
      prog.draws += 1;
      delta = 10;
      prog.rating = Math.min(2400, prog.rating + delta);
    }

    prog.adaptiveTier = computeAdaptiveTier(prog);
    if (prog.adaptiveTier > prog.highestTier) {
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
