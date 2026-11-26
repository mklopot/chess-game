(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const RANKS = {
    A_E: 6,
    A_M: 5,
    A_H: 4,
    A_D: 3,
    A_C: 2,
    A_R: 1
  };

  const CODE_MAP = {
    A_E: 'E',
    A_M: 'M',
    A_H: 'H',
    A_D: 'D',
    A_C: 'C',
    A_R: 'R'
  };

  const ORTHO = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const TRAPS = [[2, 2], [5, 2], [2, 5], [5, 5]]; // c6, f6, c3, f3

  function isTrap(x, y) {
    return (x === 2 || x === 5) && (y === 2 || y === 5);
  }

  function inBounds(x, y) {
    return x >= 0 && x < 8 && y >= 0 && y < 8;
  }

  function rankOf(piece) {
    return piece ? (RANKS[piece.kind] || 0) : 0;
  }

  function boardSignature(board) {
    let s = '';
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (!p) s += '.';
      else {
        const ch = CODE_MAP[p.kind] || 'X';
        s += p.color === 'w' ? ch : ch.toLowerCase();
      }
    }
    return s;
  }

  function createInitialState() {
    const board = new Array(64).fill(null);

    const silverBack = ['A_R', 'A_R', 'A_R', 'A_C', 'A_D', 'A_R', 'A_R', 'A_R'];
    const silverFront = ['A_R', 'A_D', 'A_H', 'A_E', 'A_M', 'A_H', 'A_C', 'A_R'];
    const goldFront = ['A_R', 'A_C', 'A_H', 'A_M', 'A_E', 'A_H', 'A_D', 'A_R'];
    const goldBack = ['A_R', 'A_R', 'A_R', 'A_D', 'A_C', 'A_R', 'A_R', 'A_R'];

    for (let x = 0; x < 8; x++) {
      board[0 * 8 + x] = { color: 'b', kind: silverBack[x] };
      board[1 * 8 + x] = { color: 'b', kind: silverFront[x] };
      board[6 * 8 + x] = { color: 'w', kind: goldFront[x] };
      board[7 * 8 + x] = { color: 'w', kind: goldBack[x] };
    }

    const sig = boardSignature(board);
    const repCounts = {};
    repCounts[sig + ':w'] = 1;

    return {
      variantId: 'arimaa',
      cols: 8,
      rows: 8,
      board: board,
      turn: 'w',
      stepsLeft: 4,
      fullmove: 1,
      hasMovedYet: false,
      swapSetupMode: false,
      turnStartBoard: board.slice(),
      turnStartHash: sig,
      stepStack: [],
      pullContext: null,
      repCounts: repCounts,
      capturedByW: [],
      capturedByB: [],
      turnCapturedByW: [],
      turnCapturedByB: [],
      history: [],
      lastMove: null,
      gameOver: null
    };
  }

  function cloneState(state) {
    return {
      variantId: 'arimaa',
      cols: 8,
      rows: 8,
      board: state.board.slice(),
      turn: state.turn,
      stepsLeft: state.stepsLeft,
      fullmove: state.fullmove,
      hasMovedYet: state.hasMovedYet,
      swapSetupMode: state.swapSetupMode,
      turnStartBoard: state.turnStartBoard.slice(),
      turnStartHash: state.turnStartHash,
      stepStack: state.stepStack.map(function (s) { return Object.assign({}, s, { boardBefore: s.boardBefore.slice() }); }),
      pullContext: state.pullContext ? Object.assign({}, state.pullContext) : null,
      repCounts: Object.assign({}, state.repCounts),
      capturedByW: state.capturedByW.slice(),
      capturedByB: state.capturedByB.slice(),
      turnCapturedByW: state.turnCapturedByW.slice(),
      turnCapturedByB: state.turnCapturedByB.slice(),
      history: state.history.slice(),
      lastMove: state.lastMove ? Object.assign({}, state.lastMove) : null,
      gameOver: state.gameOver ? Object.assign({}, state.gameOver) : null
    };
  }

  function hasFriendlyNeighbor(board, x, y, color) {
    for (let d = 0; d < 4; d++) {
      const nx = x + ORTHO[d][0];
      const ny = y + ORTHO[d][1];
      if (!inBounds(nx, ny)) continue;
      const np = board[ny * 8 + nx];
      if (np && np.color === color) return true;
    }
    return false;
  }

  function isFrozen(board, x, y) {
    const p = board[y * 8 + x];
    if (!p) return false;
    if (hasFriendlyNeighbor(board, x, y, p.color)) return false;
    const r = rankOf(p);
    for (let d = 0; d < 4; d++) {
      const nx = x + ORTHO[d][0];
      const ny = y + ORTHO[d][1];
      if (!inBounds(nx, ny)) continue;
      const np = board[ny * 8 + nx];
      if (np && np.color !== p.color && rankOf(np) > r) return true;
    }
    return false;
  }

  function resolveTraps(board) {
    const removed = [];
    for (let i = 0; i < TRAPS.length; i++) {
      const tx = TRAPS[i][0];
      const ty = TRAPS[i][1];
      const p = board[ty * 8 + tx];
      if (p && !hasFriendlyNeighbor(board, tx, ty, p.color)) {
        board[ty * 8 + tx] = null;
        removed.push({ x: tx, y: ty, piece: p });
      }
    }
    return removed;
  }

  function sqName(x, y) {
    return String.fromCharCode(97 + x) + (8 - y);
  }

  function getPieceMoves(state, x, y) {
    const board = state.board;
    const p = board[y * 8 + x];
    if (!p || p.color !== state.turn || state.stepsLeft <= 0) return [];
    if (isFrozen(board, x, y)) return [];

    const moves = [];
    const r = rankOf(p);

    // Normal 1-step orthogonal moves
    for (let d = 0; d < 4; d++) {
      const dx = ORTHO[d][0];
      const dy = ORTHO[d][1];
      if (p.kind === 'A_R') {
        // Rabbits cannot move backward
        if (p.color === 'w' && dy === 1) continue;
        if (p.color === 'b' && dy === -1) continue;
      }
      const nx = x + dx;
      const ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      if (!board[ny * 8 + nx]) {
        moves.push({ type: 'step', fromX: x, fromY: y, toX: nx, toY: ny });
      }
    }

    // Push options (requires >= 2 stepsLeft)
    if (state.stepsLeft >= 2) {
      for (let d = 0; d < 4; d++) {
        const ex = x + ORTHO[d][0];
        const ey = y + ORTHO[d][1];
        if (!inBounds(ex, ey)) continue;
        const enemy = board[ey * 8 + ex];
        if (enemy && enemy.color !== p.color && rankOf(enemy) < r) {
          for (let d2 = 0; d2 < 4; d2++) {
            const px = ex + ORTHO[d2][0];
            const py = ey + ORTHO[d2][1];
            if (!inBounds(px, py)) continue;
            if (!board[py * 8 + px]) {
              moves.push({
                type: 'push',
                fromX: x,
                fromY: y,
                enemyX: ex,
                enemyY: ey,
                toX: px,
                toY: py
              });
            }
          }
        }
      }
    }

    return moves;
  }

  function getPullTargets(state) {
    if (!state.pullContext || state.stepsLeft < 1) return [];
    const ctx = state.pullContext;
    if (state.board[ctx.vacatedY * 8 + ctx.vacatedX]) return [];
    const pulls = [];
    for (let d = 0; d < 4; d++) {
      const ex = ctx.vacatedX + ORTHO[d][0];
      const ey = ctx.vacatedY + ORTHO[d][1];
      if (!inBounds(ex, ey)) continue;
      const ep = state.board[ey * 8 + ex];
      if (ep && ep.color !== ctx.pullerColor && rankOf(ep) < ctx.pullerRank) {
        pulls.push({
          type: 'pull',
          fromX: ex,
          fromY: ey,
          toX: ctx.vacatedX,
          toY: ctx.vacatedY,
          piece: ep
        });
      }
    }
    return pulls;
  }

  function applyStepAction(state, action) {
    const next = cloneState(state);
    const boardBefore = next.board.slice();
    const pullCtxBefore = next.pullContext ? Object.assign({}, next.pullContext) : null;
    let desc = '';
    let trapped = [];

    if (action.type === 'step') {
      const p = next.board[action.fromY * 8 + action.fromX];
      next.board[action.fromY * 8 + action.fromX] = null;
      next.board[action.toY * 8 + action.toX] = p;
      next.stepsLeft -= 1;
      trapped = resolveTraps(next.board);
      // Set pull context if any weaker enemy was adjacent to vacated square
      next.pullContext = null;
      if (next.stepsLeft >= 1 && next.board[action.toY * 8 + action.toX]) {
        const pRank = rankOf(p);
        for (let d = 0; d < 4; d++) {
          const ax = action.fromX + ORTHO[d][0];
          const ay = action.fromY + ORTHO[d][1];
          if (!inBounds(ax, ay)) continue;
          const adj = next.board[ay * 8 + ax];
          if (adj && adj.color !== p.color && rankOf(adj) < pRank) {
            next.pullContext = {
              vacatedX: action.fromX,
              vacatedY: action.fromY,
              pullerRank: pRank,
              pullerColor: p.color
            };
            break;
          }
        }
      }
      desc = CODE_MAP[p.kind] + sqName(action.fromX, action.fromY) + '→' + sqName(action.toX, action.toY);
    } else if (action.type === 'push') {
      const pusher = next.board[action.fromY * 8 + action.fromX];
      const enemy = next.board[action.enemyY * 8 + action.enemyX];
      next.board[action.enemyY * 8 + action.enemyX] = null;
      next.board[action.toY * 8 + action.toX] = enemy;
      const trapped1 = resolveTraps(next.board);

      next.board[action.fromY * 8 + action.fromX] = null;
      next.board[action.enemyY * 8 + action.enemyX] = pusher;
      const trapped2 = resolveTraps(next.board);
      trapped = trapped1.concat(trapped2);
      next.stepsLeft -= 2;
      next.pullContext = null;
      desc = CODE_MAP[pusher.kind] + sqName(action.fromX, action.fromY) + '⇒' + CODE_MAP[enemy.kind] + sqName(action.toX, action.toY);
    } else if (action.type === 'pull') {
      const enemy = next.board[action.fromY * 8 + action.fromX];
      next.board[action.fromY * 8 + action.fromX] = null;
      next.board[action.toY * 8 + action.toX] = enemy;
      trapped = resolveTraps(next.board);
      next.stepsLeft -= 1;
      next.pullContext = null;
      desc = CODE_MAP[enemy.kind] + sqName(action.fromX, action.fromY) + '⇐' + sqName(action.toX, action.toY);
    }

    for (let i = 0; i < trapped.length; i++) {
      const t = trapped[i];
      if (t.piece.color === 'b') {
        next.capturedByW.push(t.piece);
        next.turnCapturedByW.push(t.piece);
      } else {
        next.capturedByB.push(t.piece);
        next.turnCapturedByB.push(t.piece);
      }
    }

    next.stepStack.push({
      action: action,
      desc: desc,
      trapped: trapped,
      boardBefore: boardBefore,
      stepsBefore: state.stepsLeft,
      pullCtxBefore: pullCtxBefore
    });
    next.lastMove = {
      fromX: action.fromX,
      fromY: action.fromY,
      toX: action.toX,
      toY: action.toY,
      trappedCount: trapped.length,
      pushOrPull: action.type === 'push' || action.type === 'pull'
    };

    return next;
  }

  function undoStep(state) {
    if (!state.stepStack || state.stepStack.length === 0) return state;
    const next = cloneState(state);
    const last = next.stepStack.pop();
    next.board = last.boardBefore;
    next.stepsLeft = last.stepsBefore;
    next.pullContext = last.pullCtxBefore;
    for (let i = 0; i < last.trapped.length; i++) {
      const t = last.trapped[i];
      if (t.piece.color === 'b') {
        next.capturedByW.pop();
        next.turnCapturedByW.pop();
      } else {
        next.capturedByB.pop();
        next.turnCapturedByB.pop();
      }
    }
    return next;
  }

  function countRabbits(board, color) {
    let n = 0;
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (p && p.color === color && p.kind === 'A_R') n++;
    }
    return n;
  }

  function hasRabbitOnGoal(board, color) {
    const goalY = color === 'w' ? 0 : 7;
    for (let x = 0; x < 8; x++) {
      const p = board[goalY * 8 + x];
      if (p && p.color === color && p.kind === 'A_R') return true;
    }
    return false;
  }

  function canEndTurn(state) {
    if (state.stepsLeft === 4 || state.stepStack.length === 0) {
      return { ok: false, reason: 'Take at least 1 step before ending your turn.' };
    }
    const sig = boardSignature(state.board);
    if (sig === state.turnStartHash) {
      return { ok: false, reason: 'Turn must produce a net change to the board.' };
    }
    const enemy = state.turn === 'w' ? 'b' : 'w';
    const repKey = sig + ':' + enemy;
    if ((state.repCounts[repKey] || 0) >= 2) {
      return { ok: false, reason: 'Illegal threefold repetition! Undo or pick another move.' };
    }
    return { ok: true };
  }

  function hasAnyValidTurn(state) {
    const color = state.turn;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = state.board[y * 8 + x];
        if (!p || p.color !== color) continue;
        const moves = getPieceMoves(state, x, y);
        for (let i = 0; i < moves.length; i++) {
          const after = applyStepAction(state, moves[i]);
          if (canEndTurn(after).ok) return true;
          if (after.stepsLeft > 0) {
            // Quick 2-step check
            for (let y2 = 0; y2 < 8; y2++) {
              for (let x2 = 0; x2 < 8; x2++) {
                const p2 = after.board[y2 * 8 + x2];
                if (!p2 || p2.color !== color) continue;
                const m2 = getPieceMoves(after, x2, y2);
                for (let j = 0; j < m2.length; j++) {
                  const after2 = applyStepAction(after, m2[j]);
                  if (canEndTurn(after2).ok) return true;
                }
              }
            }
          }
        }
      }
    }
    return generateCandidateTurns(state, 12, 1).length > 0;
  }

  function endTurn(state) {
    const check = canEndTurn(state);
    if (!check.ok) return state;

    const next = cloneState(state);
    const mover = next.turn;
    const enemy = mover === 'w' ? 'b' : 'w';
    const summary = next.stepStack.map(function (s) { return s.desc; }).join(' ');

    next.history.push({
      color: mover,
      san: summary,
      trapped: next.turnCapturedByW.length + next.turnCapturedByB.length > 0
    });

    const sig = boardSignature(next.board);
    const repKey = sig + ':' + enemy;
    next.repCounts[repKey] = (next.repCounts[repKey] || 0) + 1;

    // Official Arimaa Victory Check Order
    if (hasRabbitOnGoal(next.board, mover)) {
      next.gameOver = { winner: mover, reason: 'Rabbit Goal! A rabbit reached the opposite edge!' };
      return next;
    }
    if (hasRabbitOnGoal(next.board, enemy)) {
      next.gameOver = { winner: enemy, reason: 'Opponent’s rabbit was left on its goal row!' };
      return next;
    }
    if (countRabbits(next.board, enemy) === 0) {
      next.gameOver = { winner: mover, reason: 'Rabbit Elimination! All opponent rabbits were captured!' };
      return next;
    }
    if (countRabbits(next.board, mover) === 0) {
      next.gameOver = { winner: enemy, reason: 'All your rabbits were eliminated!' };
      return next;
    }

    next.turn = enemy;
    next.stepsLeft = 4;
    if (mover === 'b') next.fullmove += 1;
    next.hasMovedYet = true;
    next.swapSetupMode = false;
    next.turnStartBoard = next.board.slice();
    next.turnStartHash = sig;
    next.stepStack = [];
    next.pullContext = null;
    next.turnCapturedByW = [];
    next.turnCapturedByB = [];

    if (!hasAnyValidTurn(next)) {
      next.gameOver = { winner: mover, reason: 'Immobilization! Opponent has no legal moves left!' };
    }

    return next;
  }

  function swapSetupPieces(state, x1, y1, x2, y2) {
    if (state.hasMovedYet || state.stepStack.length > 0) return state;
    const p1 = state.board[y1 * 8 + x1];
    const p2 = state.board[y2 * 8 + x2];
    if (!p1 || !p2 || p1.color !== state.turn || p2.color !== state.turn) return state;
    const next = cloneState(state);
    next.board[y1 * 8 + x1] = p2;
    next.board[y2 * 8 + x2] = p1;
    const sig = boardSignature(next.board);
    next.turnStartBoard = next.board.slice();
    next.turnStartHash = sig;
    next.repCounts = {};
    next.repCounts[sig + ':' + next.turn] = 1;
    return next;
  }

  // Fast heuristic evaluation for Arimaa AI beam search & minimax
  function evaluateBoard(board, perspective) {
    const WEIGHTS = {
      A_E: 1100,
      A_M: 760,
      A_H: 480,
      A_D: 300,
      A_C: 230,
      A_R: 165
    };
    const RABBIT_ADV = [950, 220, 110, 58, 28, 12, 0, 0]; // indexed by distance from goal

    let score = 0;
    let wRabbits = 0;
    let bRabbits = 0;

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = board[y * 8 + x];
        if (!p) continue;
        const sign = p.color === perspective ? 1 : -1;
        if (p.kind === 'A_R') {
          if (p.color === 'w') wRabbits++; else bRabbits++;
        }

        let val = WEIGHTS[p.kind] || 100;
        // Centrality bonus for stronger pieces
        const centerDist = Math.abs(x - 3.5) + Math.abs(y - 3.5);
        if (p.kind !== 'A_R') {
          val += Math.round((7 - centerDist) * (rankOf(p) * 3.5));
        } else {
          const distToGoal = p.color === 'w' ? y : (7 - y);
          val += RABBIT_ADV[distToGoal] || 0;
        }

        // Freeze / trap danger adjustments
        if (isFrozen(board, x, y)) {
          val -= 38 + rankOf(p) * 8;
        }
        if (isTrap(x, y)) {
          val += 18; // Guarded trap control
        }

        // Trap proximity control for strong pieces
        for (let t = 0; t < 4; t++) {
          const dTrap = Math.abs(x - TRAPS[t][0]) + Math.abs(y - TRAPS[t][1]);
          if (dTrap === 1) {
            val += rankOf(p) * 7;
          }
        }

        score += sign * val;
      }
    }

    const myRabbits = perspective === 'w' ? wRabbits : bRabbits;
    const oppRabbits = perspective === 'w' ? bRabbits : wRabbits;
    if (oppRabbits === 0) return 50000;
    if (myRabbits === 0) return -50000;
    if (hasRabbitOnGoal(board, perspective)) return 60000;
    if (hasRabbitOnGoal(board, perspective === 'w' ? 'b' : 'w')) return -60000;

    return score;
  }

  // Generates deduplicated top multi-step candidate turns for the current player
  function generateCandidateTurns(state, beamWidth, maxTurns) {
    const color = state.turn;
    const enemy = color === 'w' ? 'b' : 'w';
    const seenOverall = new Set();
    const completedTurns = [];

    let frontier = [{ state: state, actions: [] }];

    for (let depth = 1; depth <= 4; depth++) {
      const nextFrontierMap = new Map();

      for (let f = 0; f < frontier.length; f++) {
        const node = frontier[f];
        const st = node.state;
        if (st.stepsLeft <= 0) continue;

        const stepOptions = [];
        // Optional pull follow-up
        const pulls = getPullTargets(st);
        for (let i = 0; i < pulls.length; i++) {
          stepOptions.push(pulls[i]);
        }
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            const p = st.board[y * 8 + x];
            if (!p || p.color !== color) continue;
            const pm = getPieceMoves(st, x, y);
            for (let k = 0; k < pm.length; k++) {
              stepOptions.push(pm[k]);
            }
          }
        }

        for (let o = 0; o < stepOptions.length; o++) {
          const act = stepOptions[o];
          const after = applyStepAction(st, act);
          const sig = boardSignature(after.board);

          // Check immediate goal victory for mover
          if (hasRabbitOnGoal(after.board, color)) {
            const winActions = node.actions.concat([act]);
            return [{
              actions: winActions,
              endState: endTurn(after),
              score: 999999 - depth
            }];
          }

          if (sig !== state.turnStartHash) {
            const repKey = sig + ':' + enemy;
            if ((state.repCounts[repKey] || 0) < 2 && !seenOverall.has(sig)) {
              seenOverall.add(sig);
              const evalScore = evaluateBoard(after.board, color);
              completedTurns.push({
                actions: node.actions.concat([act]),
                rawEndState: after,
                score: evalScore
              });
            }
          }

          if (after.stepsLeft > 0) {
            const existing = nextFrontierMap.get(sig);
            const fScore = evaluateBoard(after.board, color);
            if (!existing || fScore > existing.score) {
              nextFrontierMap.set(sig, {
                state: after,
                actions: node.actions.concat([act]),
                score: fScore
              });
            }
          }
        }
      }

      const sortedNext = Array.from(nextFrontierMap.values()).sort(function (a, b) {
        return b.score - a.score;
      });
      frontier = sortedNext.slice(0, beamWidth);
      if (frontier.length === 0) break;
    }

    completedTurns.sort(function (a, b) {
      return b.score - a.score;
    });

    const out = [];
    const limit = Math.min(maxTurns, completedTurns.length);
    for (let i = 0; i < limit; i++) {
      const c = completedTurns[i];
      out.push({
        actions: c.actions,
        endState: endTurn(c.rawEndState),
        score: c.score
      });
    }
    return out;
  }

  CC.ArimaaEngine = {
    RANKS: RANKS,
    TRAPS: TRAPS,
    isTrap: isTrap,
    isFrozen: isFrozen,
    boardSignature: boardSignature,
    createInitialState: createInitialState,
    cloneState: cloneState,
    getPieceMoves: getPieceMoves,
    getPullTargets: getPullTargets,
    applyStepAction: applyStepAction,
    undoStep: undoStep,
    canEndTurn: canEndTurn,
    endTurn: endTurn,
    swapSetupPieces: swapSetupPieces,
    evaluateBoard: evaluateBoard,
    generateCandidateTurns: generateCandidateTurns,
    hasRabbitOnGoal: hasRabbitOnGoal,
    countRabbits: countRabbits
  };
})(window);
