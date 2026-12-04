(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const PIECE_VALUES = {
    P: 100,
    O: 105,
    E: 135,
    F: 145,
    V: 155,
    D: 170,
    L: 265,
    T: 275,
    N: 325,
    B: 340,
    G: 315,
    Z: 425,
    S: 430,
    R: 510,
    Y: 560,
    A: 685,
    C: 840,
    Q: 920,
    M: 1250,
    K: 20000
  };

  const MATE_SCORE = 900000;
  const MATE_BOUND = 850000;
  const TT_SIZE = 65536;
  const TT_MASK = TT_SIZE - 1;
  const TT_EXACT = 0;
  const TT_LOWER = 1;
  const TT_UPPER = 2;

  // Compact typed-array Transposition Table for zero GC overhead
  const ttH1 = new Int32Array(TT_SIZE);
  const ttH2 = new Int32Array(TT_SIZE);
  const ttScore = new Int32Array(TT_SIZE);
  const ttDepth = new Int8Array(TT_SIZE);
  const ttFlag = new Uint8Array(TT_SIZE);
  const ttBestMove = new Int32Array(TT_SIZE);

  function clearTT() {
    ttDepth.fill(-1);
    ttH1.fill(0);
    ttH2.fill(0);
  }

  function scoreToTT(score, ply) {
    if (score > MATE_BOUND) return score + ply;
    if (score < -MATE_BOUND) return score - ply;
    return score;
  }

  function scoreFromTT(score, ply) {
    if (score > MATE_BOUND) return score - ply;
    if (score < -MATE_BOUND) return score + ply;
    return score;
  }

  function packMove(state, m) {
    if (!m) return 0;
    const f = Math.max(0, CC.ChessEngine.idxOf(state, m.fromX, m.fromY)) & 0xff;
    const t = Math.max(0, CC.ChessEngine.idxOf(state, m.toX, m.toY)) & 0xff;
    const p = m.promo ? m.promo.charCodeAt(0) : 0;
    return f | (t << 8) | (p << 16);
  }

  function movesMatchPacked(state, m, packed) {
    if (!packed) return false;
    return packMove(state, m) === packed;
  }

  function calcMopUpScore(board, cols, rows, atkColor, atkKing, defKing, atkNonPawn, atkBishops, atkKnights, atkBishopSq) {
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const kDistKings = Math.abs(atkKing.x - defKing.x) + Math.abs(atkKing.y - defKing.y);
    const defChebEdge = Math.max(Math.abs(defKing.x - cx), Math.abs(defKing.y - cy));
    let bonus = Math.max(0, 14 - kDistKings) * 14 + Math.round(defChebEdge * 26);

    if (atkBishops === 1 && atkKnights === 1 && atkNonPawn <= 720 && atkBishopSq) {
      const bPar = (atkBishopSq.x + atkBishopSq.y) & 1;
      const dCorner = bPar === 0
        ? Math.min(defKing.x + defKing.y, (cols - 1 - defKing.x) + (rows - 1 - defKing.y))
        : Math.min((cols - 1 - defKing.x) + defKing.y, defKing.x + (rows - 1 - defKing.y));
      const dWrongCorner = bPar === 0
        ? Math.min((cols - 1 - defKing.x) + defKing.y, defKing.x + (rows - 1 - defKing.y))
        : Math.min(defKing.x + defKing.y, (cols - 1 - defKing.x) + (rows - 1 - defKing.y));
      bonus += Math.max(0, 12 - dCorner) * 32 + Math.min(dWrongCorner, 4) * 20;
      for (let idx = 0; idx < cols * rows; idx++) {
        const np = board[idx];
        if (np && np.color === atkColor && np.kind === 'N') {
          const nDist = Math.max(Math.abs((idx % cols) - defKing.x), Math.abs(Math.floor(idx / cols) - defKing.y));
          bonus += Math.max(0, 7 - nDist) * 10;
          break;
        }
      }
    } else if (atkBishops >= 2 && atkNonPawn <= 720) {
      const dAnyCorner = Math.min(
        defKing.x + defKing.y,
        (cols - 1 - defKing.x) + defKing.y,
        defKing.x + (rows - 1 - defKing.y),
        (cols - 1 - defKing.x) + (rows - 1 - defKing.y)
      );
      bonus += Math.max(0, 8 - dAnyCorner) * 20;
      for (let idx = 0; idx < cols * rows; idx++) {
        const bp = board[idx];
        if (bp && bp.color === atkColor && bp.kind === 'B') {
          const bDist = Math.max(Math.abs((idx % cols) - defKing.x), Math.abs(Math.floor(idx / cols) - defKing.y));
          bonus += Math.max(0, 6 - bDist) * 12;
        }
      }
    } else if (atkNonPawn >= 500) {
      let availCols = cols;
      let availRows = rows;
      for (let idx = 0; idx < cols * rows; idx++) {
        const p = board[idx];
        if (!p || p.color !== atkColor || (p.kind !== 'R' && p.kind !== 'Q')) continue;
        const px = idx % cols;
        const py = Math.floor(idx / cols);
        const nearDef = Math.max(Math.abs(px - defKing.x), Math.abs(py - defKing.y)) <= 1;
        const guardedByKing = Math.max(Math.abs(px - atkKing.x), Math.abs(py - atkKing.y)) <= 1;
        if (nearDef && !guardedByKing) continue;
        if (defKing.x < px) availCols = Math.min(availCols, px);
        else if (defKing.x > px) availCols = Math.min(availCols, cols - 1 - px);
        if (defKing.y < py) availRows = Math.min(availRows, py);
        else if (defKing.y > py) availRows = Math.min(availRows, rows - 1 - py);
      }
      bonus += (cols - availCols) * 6 + (rows - availRows) * 6;
    }
    return bonus;
  }

  function evaluateChessState(state, perspective) {
    const cols = state.cols;
    const rows = state.rows;
    const board = state.board;
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const isAtomic = state.variantId === 'atomic';
    const isKoth = state.variantId === 'koth';
    const isPeasants = state.variantId === 'peasants';
    const isTamerlane = state.variantId === 'tamerlane';
    const isEarly = state.fullmove <= 8;

    let totalNonPawnMaterial = 0;
    let wScore = 0;
    let bScore = 0;
    let wKing = null;
    let bKing = null;
    let wRoyals = 0;
    let bRoyals = 0;
    let wBishops = 0;
    let bBishops = 0;
    let wKnights = 0;
    let bKnights = 0;
    let wNonPawn = 0;
    let bNonPawn = 0;
    let wPawnsTotal = 0;
    let bPawnsTotal = 0;
    let wBishopSq = null;
    let bBishopSq = null;

    // Per-file pawn counts and min/max rank for structure & open files
    const wPawnCounts = new Int8Array(cols);
    const bPawnCounts = new Int8Array(cols);
    const wPawnMostAdvY = new Int8Array(cols);
    const bPawnMostAdvY = new Int8Array(cols);
    wPawnMostAdvY.fill(rows);
    bPawnMostAdvY.fill(-1);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const p = board[y * cols + x];
        if (!p) continue;
        if (p.kind === 'P' || p.kind === 'O') {
          if (p.color === 'w') {
            wPawnCounts[x]++;
            if (y < wPawnMostAdvY[x]) wPawnMostAdvY[x] = y;
          } else {
            bPawnCounts[x]++;
            if (y > bPawnMostAdvY[x]) bPawnMostAdvY[x] = y;
          }
        }
      }
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const p = board[y * cols + x];
        if (!p) continue;

        let val = PIECE_VALUES[p.kind] || 100;
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        const centerProx = cx + cy - (dx + dy);
        const centerBonus = Math.round(centerProx * 4.5);
        const isWhite = p.color === 'w';
        const homeY = isWhite ? rows - 1 : 0;
        const adv = isWhite ? (rows - 1 - y) : y;

        if (p.kind === 'K') {
          if (isWhite) { wKing = { x: x, y: y }; wRoyals++; }
          else { bKing = { x: x, y: y }; bRoyals++; }
        } else if (p.kind === 'S') {
          if (isWhite) wRoyals++; else bRoyals++;
        } else if (p.kind !== 'P' && p.kind !== 'O') {
          totalNonPawnMaterial += val;
          if (isWhite) wNonPawn += val; else bNonPawn += val;
        } else {
          if (isWhite) wPawnsTotal++; else bPawnsTotal++;
        }

        if (p.kind === 'P' || p.kind === 'O') {
          let advScale = isPeasants ? 15 : 8;
          if (isTamerlane && p.promoKind) {
            const targetVal = PIECE_VALUES[p.promoKind] || 150;
            advScale = Math.round(6 + targetVal / 45);
          }
          val += adv * advScale;
          if (adv >= rows - 3) val += (adv - (rows - 4)) * 24;

          // Center pawn control (e4/d4/e5/d5 strongly rewarded)
          if (dx <= 1.1) {
            val += adv >= 3 ? 26 : (adv === 2 ? 12 : 0);
          } else {
            val += Math.round((cx - dx) * 3.5);
          }

          // Discourage reckless early flank pawn pushes (g5/h5/a5) in normal openings
          if (!isPeasants && isEarly && (x === 0 || x === cols - 1 || x === cols - 2) && adv >= 3) {
            val -= 24;
          }

          // Supported pawn chain bonus
          const backY = isWhite ? y + 1 : y - 1;
          if (backY >= 0 && backY < rows) {
            const supL = x > 0 && board[backY * cols + (x - 1)];
            const supR = x + 1 < cols && board[backY * cols + (x + 1)];
            if ((supL && supL.color === p.color && supL.kind === p.kind) ||
                (supR && supR.color === p.color && supR.kind === p.kind)) {
              val += isPeasants ? 30 : 14;
            }
          }

          // Doubled & isolated pawn penalties
          const myCounts = isWhite ? wPawnCounts : bPawnCounts;
          const oppMostAdv = isWhite ? bPawnMostAdvY : wPawnMostAdvY;
          if (myCounts[x] > 1) val -= 12;
          const hasNeighborPawn = (x > 0 && myCounts[x - 1] > 0) || (x + 1 < cols && myCounts[x + 1] > 0);
          if (!hasNeighborPawn && !isPeasants) val -= 12;

          // Passed pawn check
          let isPassed = true;
          for (let fx = Math.max(0, x - 1); fx <= Math.min(cols - 1, x + 1); fx++) {
            if (isWhite) {
              if (oppMostAdv[fx] >= 0 && oppMostAdv[fx] < y) { isPassed = false; break; }
            } else {
              if (oppMostAdv[fx] < rows && oppMostAdv[fx] > y) { isPassed = false; break; }
            }
          }
          if (isPassed && adv >= 2) {
            val += 20 + adv * adv * 5;
          }
        } else if (p.kind === 'N' || p.kind === 'L') {
          if (p.kind === 'N') { if (isWhite) wKnights++; else bKnights++; }
          val += Math.round(centerProx * 7.5);
          if (x === 0 || x === cols - 1 || y === 0 || y === rows - 1) val -= 28;
          if ((x === 0 || x === cols - 1) && (y === 0 || y === rows - 1)) val -= 16;
          if (y !== homeY && adv >= 2 && dx <= 2.2) val += 18;
          if (isPeasants && !isWhite) {
            val += y * 11;
          }
        } else if (p.kind === 'B' || p.kind === 'A') {
          if (isWhite) { wBishops++; if (!wBishopSq) wBishopSq = { x: x, y: y }; }
          else { bBishops++; if (!bBishopSq) bBishopSq = { x: x, y: y }; }
          val += Math.round(centerProx * 4.8);
          if (y === homeY) val -= 14; // Encourage developing bishops
        } else if (p.kind === 'T' || p.kind === 'Y' || p.kind === 'Z') {
          val += Math.round(centerProx * 5.2);
          if (y === homeY) val -= 10;
        } else if (p.kind === 'R' || p.kind === 'C') {
          const seventhY = isWhite ? 1 : rows - 2;
          if (y === seventhY) val += 28;
          const myP = isWhite ? wPawnCounts[x] : bPawnCounts[x];
          const oppP = isWhite ? bPawnCounts[x] : wPawnCounts[x];
          if (myP === 0 && oppP === 0) val += 22; // Open file
          else if (myP === 0) val += 11;          // Semi-open file
        } else if (p.kind === 'Q' || p.kind === 'M') {
          val += Math.round(centerProx * 2.2);
          // Discourage premature Queen excursions unless forced
          if (state.fullmove <= 6 && adv >= 3) {
            val -= 24;
          }
        }

        if (isWhite) wScore += val;
        else bScore += val;
      }
    }

    if (wBishops >= 2) wScore += 36;
    if (bBishops >= 2) bScore += 36;

    // Check citadels in Tamerlane
    if (isTamerlane) {
      const cw = board[cols * rows];
      if (cw) {
        if (cw.color === 'w') { wScore += PIECE_VALUES[cw.kind] || 400; wRoyals++; }
        else { bScore += PIECE_VALUES[cw.kind] || 400; bRoyals++; }
      }
      const cb = board[cols * rows + 1];
      if (cb) {
        if (cb.color === 'w') { wScore += PIECE_VALUES[cb.kind] || 400; wRoyals++; }
        else { bScore += PIECE_VALUES[cb.kind] || 400; bRoyals++; }
      }
    }

    if (isAtomic) {
      if (wRoyals === 0) return perspective === 'w' ? -MATE_SCORE : MATE_SCORE;
      if (bRoyals === 0) return perspective === 'b' ? -MATE_SCORE : MATE_SCORE;
    }

    if (isTamerlane) {
      if (wRoyals >= 2) wScore += 280;
      if (bRoyals >= 2) bScore += 280;
    }

    // King positioning & pawn shield
    const isEndgame = totalNonPawnMaterial < 2400;
    if (wKing) {
      if (isKoth) {
        const distHill = Math.max(Math.abs(wKing.x - 3.5), Math.abs(wKing.y - 3.5)) - 0.5;
        if (distHill <= 0.1) return perspective === 'w' ? MATE_SCORE : -MATE_SCORE;
        wScore += Math.round((4 - distHill) * 58);
      } else if (isEndgame) {
        const kDist = Math.abs(wKing.x - cx) + Math.abs(wKing.y - cy);
        wScore += Math.round((cx + cy - kDist) * 14);
      } else if (!isAtomic) {
        if (wKing.y === rows - 1 && (wKing.x <= 2 || wKing.x >= cols - 3)) {
          wScore += 32; // Castled safely
          const sy = rows - 2;
          for (let sx = Math.max(0, wKing.x - 1); sx <= Math.min(cols - 1, wKing.x + 1); sx++) {
            const sp = board[sy * cols + sx];
            if (sp && sp.color === 'w' && (sp.kind === 'P' || sp.kind === 'O')) wScore += 14;
          }
        } else if (wKing.y < rows - 2) {
          wScore -= 42;
        } else if (state.fullmove >= 7 && Math.abs(wKing.x - cx) < 1.5) {
          wScore -= 18; // King still stuck in center
        }
      }
    }
    if (bKing) {
      if (isKoth) {
        const distHill = Math.max(Math.abs(bKing.x - 3.5), Math.abs(bKing.y - 3.5)) - 0.5;
        if (distHill <= 0.1) return perspective === 'b' ? MATE_SCORE : -MATE_SCORE;
        bScore += Math.round((4 - distHill) * 58);
      } else if (isEndgame) {
        const kDist = Math.abs(bKing.x - cx) + Math.abs(bKing.y - cy);
        bScore += Math.round((cx + cy - kDist) * 14);
      } else if (!isAtomic) {
        if (bKing.y === 0 && (bKing.x <= 2 || bKing.x >= cols - 3)) {
          bScore += 32;
          const sy = 1;
          for (let sx = Math.max(0, bKing.x - 1); sx <= Math.min(cols - 1, bKing.x + 1); sx++) {
            const sp = board[sy * cols + sx];
            if (sp && sp.color === 'b' && (sp.kind === 'P' || sp.kind === 'O')) bScore += 14;
          }
        } else if (bKing.y > 1) {
          bScore -= 42;
        } else if (state.fullmove >= 7 && Math.abs(bKing.x - cx) < 1.5) {
          bScore -= 18;
        }
      }
    }

    // Atomic blast pressure near enemy king
    if (isAtomic && wKing && bKing) {
      let wThreat = 0;
      let bThreat = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const bx = bKing.x + dx;
          const by = bKing.y + dy;
          if (bx >= 0 && bx < cols && by >= 0 && by < rows) {
            if (CC.ChessEngine.isSquareAttacked(state, bx, by, 'w')) wThreat += 24;
          }
          const wx = wKing.x + dx;
          const wy = wKing.y + dy;
          if (wx >= 0 && wx < cols && wy >= 0 && wy < rows) {
            if (CC.ChessEngine.isSquareAttacked(state, wx, wy, 'b')) bThreat += 24;
          }
        }
      }
      wScore += wThreat;
      bScore += bThreat;
    }

    // Endgame mop-up & K+B+N vs K / K+P vs K steering (classic 8x8 / standard chess)
    if (!isKoth && !isAtomic && !isTamerlane && wKing && bKing) {
      if (wNonPawn >= 450 && bNonPawn === 0 && bPawnsTotal === 0) {
        wScore += calcMopUpScore(board, cols, rows, 'w', wKing, bKing, wNonPawn, wBishops, wKnights, wBishopSq);
      } else if (bNonPawn >= 450 && wNonPawn === 0 && wPawnsTotal === 0) {
        bScore += calcMopUpScore(board, cols, rows, 'b', bKing, wKing, bNonPawn, bBishops, bKnights, bBishopSq);
      } else if (wNonPawn - bNonPawn >= 380 && bPawnsTotal === 0) {
        const kd = Math.abs(wKing.x - bKing.x) + Math.abs(wKing.y - bKing.y);
        const edge = Math.max(Math.abs(bKing.x - cx), Math.abs(bKing.y - cy));
        wScore += Math.max(0, 14 - kd) * 10 + Math.round(edge * 18);
      } else if (bNonPawn - wNonPawn >= 380 && wPawnsTotal === 0) {
        const kd = Math.abs(wKing.x - bKing.x) + Math.abs(wKing.y - bKing.y);
        const edge = Math.max(Math.abs(wKing.x - cx), Math.abs(wKing.y - cy));
        bScore += Math.max(0, 14 - kd) * 10 + Math.round(edge * 18);
      } else if (totalNonPawnMaterial === 0 && !isPeasants) {
        const odx = Math.abs(wKing.x - bKing.x);
        const ody = Math.abs(wKing.y - bKing.y);
        if ((odx & 1) === 0 && (ody & 1) === 0) {
          if (state.turn === 'b') wScore += 95;
          else bScore += 95;
        }
        for (let idx = 0; idx < cols * rows; idx++) {
          const p = board[idx];
          if (!p || p.kind !== 'P') continue;
          const px = idx % cols;
          const py = Math.floor(idx / cols);
          if (p.color === 'w') {
            if (wKing.y < py && Math.abs(wKing.x - px) <= 1) wScore += 135;
            else if (wKing.y <= py && Math.abs(wKing.x - px) <= 1) wScore += 55;
            if (py <= 2 && py > 0 && !board[(py - 1) * cols + px] && (wPawnsTotal > 1 || wKing.y <= py)) {
              wScore += py === 1 ? 240 : 130;
            }
          } else {
            if (bKing.y > py && Math.abs(bKing.x - px) <= 1) bScore += 135;
            else if (bKing.y >= py && Math.abs(bKing.x - px) <= 1) bScore += 55;
            if (py >= rows - 3 && py < rows - 1 && !board[(py + 1) * cols + px] && (bPawnsTotal > 1 || bKing.y >= py)) {
              bScore += py === rows - 2 ? 240 : 130;
            }
          }
          if (p.color === 'w' && bPawnsTotal === 0 && bNonPawn === 0) {
            const steps = py;
            const defDist = Math.max(Math.abs(bKing.x - px), bKing.y) - (state.turn === 'b' ? 1 : 0);
            if (steps < defDist) wScore += 360;
          } else if (p.color === 'b' && wPawnsTotal === 0 && wNonPawn === 0) {
            const steps = (rows - 1) - py;
            const defDist = Math.max(Math.abs(wKing.x - px), (rows - 1) - wKing.y) - (state.turn === 'w' ? 1 : 0);
            if (steps < defDist) bScore += 360;
          }
        }
      }
    }

    const tempo = state.turn === 'w' ? 12 : -12;
    const raw = (wScore - bScore) + tempo;
    return perspective === 'w' ? raw : -raw;
  }

  function scoreMoveForOrdering(state, move, ttPacked, killers, ply, historyTable) {
    if (movesMatchPacked(state, move, ttPacked)) return 10000000;
    let s = 0;
    if (move.promo) {
      s += 900000 + (PIECE_VALUES[move.promo] || 500);
    }
    if (move.capture) {
      const attacker = CC.ChessEngine.getPiece(state, move.fromX, move.fromY);
      const victim = CC.ChessEngine.getPiece(state, move.toX, move.toY);
      const vVal = victim ? (PIECE_VALUES[victim.kind] || 100) : 100;
      const aVal = attacker ? (PIECE_VALUES[attacker.kind] || 100) : 100;
      s += 500000 + vVal * 12 - aVal;
    }
    if (move.castle) s += 55000;
    if (move.citadelDraw) s -= 20000;

    const pKey = packMove(state, move);
    if (killers && killers[ply]) {
      if (killers[ply][0] === pKey) s += 300000;
      else if (killers[ply][1] === pKey) s += 200000;
    }
    s += (historyTable[pKey & 0xffff] || 0);
    return s;
  }

  function sortMoves(state, moves, ttPacked, killers, ply, historyTable) {
    const scored = new Array(moves.length);
    for (let i = 0; i < moves.length; i++) {
      scored[i] = {
        m: moves[i],
        s: scoreMoveForOrdering(state, moves[i], ttPacked, killers, ply, historyTable)
      };
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    for (let i = 0; i < moves.length; i++) {
      moves[i] = scored[i].m;
    }
  }

  function quiescence(state, alpha, beta, qDepth, ply, ctx) {
    ctx.nodes++;
    if ((ctx.nodes & 511) === 0 && global.performance.now() >= ctx.deadline) {
      ctx.aborted = true;
      return 0;
    }

    const inChk = CC.ChessEngine.isInCheck(state, state.turn);

    if (!inChk) {
      const standPat = evaluateChessState(state, state.turn);
      if (qDepth <= 0) return standPat;
      if (standPat >= beta) return beta;
      if (alpha < standPat) alpha = standPat;

      const tactical = CC.ChessEngine.generateLegalTacticalMoves(state);
      if (tactical.length === 0) return standPat;

      sortMoves(state, tactical, 0, null, 0, ctx.history);

      for (let i = 0; i < tactical.length; i++) {
        const m = tactical[i];
        if (m.promo && (m.promo === 'B' || m.promo === 'R') && state.variantId === 'classic') {
          continue;
        }
        // Delta pruning for hopeless captures in non-explosive modes
        if (!m.promo && state.variantId !== 'atomic' && state.variantId !== 'tamerlane') {
          const vic = CC.ChessEngine.getPiece(state, m.toX, m.toY);
          const vVal = vic ? (PIECE_VALUES[vic.kind] || 100) : 100;
          if (standPat + vVal + 200 < alpha) continue;
        }

        const undo = CC.ChessEngine.makeSearchMove(state, m);
        let score;
        if (state.variantId === 'atomic' && CC.ChessEngine.findRoyals(state, state.turn).length === 0) {
          score = MATE_SCORE - ply;
        } else if (state.variantId === 'koth' && CC.ChessEngine.isKingOnHill(state, state.turn === 'w' ? 'b' : 'w')) {
          score = MATE_SCORE - ply;
        } else {
          score = -quiescence(state, -beta, -alpha, qDepth - 1, ply + 1, ctx);
        }
        CC.ChessEngine.unmakeSearchMove(state, undo);

        if (ctx.aborted) return 0;
        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
      }
      return alpha;
    }

    // Never stand pat while IN CHECK: search legal evasions
    const evasions = CC.ChessEngine.generateLegalMoves(state);
    if (evasions.length === 0) {
      return -(MATE_SCORE - ply);
    }
    if (qDepth <= 0 && ply >= 14) {
      return evaluateChessState(state, state.turn);
    }

    sortMoves(state, evasions, 0, null, 0, ctx.history);
    let best = -Infinity;
    for (let i = 0; i < evasions.length; i++) {
      const m = evasions[i];
      const undo = CC.ChessEngine.makeSearchMove(state, m);
      const score = -quiescence(state, -beta, -alpha, Math.max(0, qDepth - 1), ply + 1, ctx);
      CC.ChessEngine.unmakeSearchMove(state, undo);
      if (ctx.aborted) return 0;
      if (score > best) best = score;
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return best;
  }

  function alphaBeta(state, depth, ply, alpha, beta, ctx) {
    ctx.nodes++;
    if ((ctx.nodes & 511) === 0 && global.performance.now() >= ctx.deadline) {
      ctx.aborted = true;
      return 0;
    }

    if (state.variantId === 'atomic') {
      if (CC.ChessEngine.findRoyals(state, state.turn).length === 0) {
        return -(MATE_SCORE - ply);
      }
    }
    if (state.variantId === 'koth') {
      const prevColor = state.turn === 'w' ? 'b' : 'w';
      if (CC.ChessEngine.isKingOnHill(state, prevColor)) {
        return -(MATE_SCORE - ply);
      }
    }

    const origAlpha = alpha;
    const h1 = state.h1 | 0;
    const h2 = state.h2 | 0;

    if (ply > 0 && ctx.pathH1) {
      for (let rp = ply - 2; rp >= 0; rp -= 2) {
        if (ctx.pathH1[rp] === h1 && ctx.pathH2[rp] === h2) return 0;
      }
      if (ctx.rootRepCounts) {
        const rk = (h1 >>> 0) + ':' + (h2 >>> 0);
        if ((ctx.rootRepCounts[rk] || 0) >= 2) return 0;
      }
      ctx.pathH1[ply] = h1;
      ctx.pathH2[ply] = h2;
    }

    const ttIdx = (h1 >>> 0) & TT_MASK;
    let ttPacked = 0;

    if (ctx.useTT && ttDepth[ttIdx] >= 0 && ttH1[ttIdx] === h1 && ttH2[ttIdx] === h2) {
      ttPacked = ttBestMove[ttIdx];
      if (ttDepth[ttIdx] >= depth) {
        const stored = scoreFromTT(ttScore[ttIdx], ply);
        const flag = ttFlag[ttIdx];
        if (flag === TT_EXACT) return stored;
        if (flag === TT_LOWER && stored > alpha) alpha = stored;
        else if (flag === TT_UPPER && stored < beta) beta = stored;
        if (alpha >= beta) return stored;
      }
    }

    const inChk = CC.ChessEngine.isInCheck(state, state.turn);
    if (depth <= 0) {
      if (ctx.qDepth > 0) {
        return quiescence(state, alpha, beta, ctx.qDepth, ply, ctx);
      }
      if (inChk && CC.ChessEngine.generateLegalMoves(state).length === 0) {
        return -(MATE_SCORE - ply);
      }
      return evaluateChessState(state, state.turn);
    }

    const moves = CC.ChessEngine.generateLegalMoves(state);
    if (moves.length === 0) {
      if (state.variantId === 'tamerlane') {
        return -(MATE_SCORE - ply);
      }
      return inChk ? -(MATE_SCORE - ply) : 0;
    }

    sortMoves(state, moves, ttPacked, ctx.killers, ply, ctx.history);

    let bestScore = -Infinity;
    let bestMove = moves[0];
    const ext = (ctx.checkExtensions && inChk && ply < 10) ? 1 : 0;

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      if (m.citadelDraw) {
        const drawScore = 0;
        if (drawScore > bestScore) {
          bestScore = drawScore;
          bestMove = m;
        }
        if (drawScore > alpha) alpha = drawScore;
        if (alpha >= beta) break;
        continue;
      }

      const undo = CC.ChessEngine.makeSearchMove(state, m);
      let score;

      const nextDepth = depth - 1 + ext;
      if (ctx.usePVS && i > 0 && nextDepth >= 1) {
        let reduction = 0;
        if (ctx.useLMR && depth >= 3 && i >= 4 && !inChk && !m.capture && !m.promo && ext === 0) {
          reduction = (depth >= 5 && i >= 10) ? 2 : 1;
        }
        score = -alphaBeta(state, Math.max(0, nextDepth - reduction), ply + 1, -alpha - 1, -alpha, ctx);
        if (!ctx.aborted && reduction > 0 && score > alpha) {
          score = -alphaBeta(state, nextDepth, ply + 1, -alpha - 1, -alpha, ctx);
        }
        if (!ctx.aborted && score > alpha && score < beta) {
          score = -alphaBeta(state, nextDepth, ply + 1, -beta, -alpha, ctx);
        }
      } else {
        score = -alphaBeta(state, nextDepth, ply + 1, -beta, -alpha, ctx);
      }

      CC.ChessEngine.unmakeSearchMove(state, undo);
      if (ctx.aborted) return 0;

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (score > alpha) {
        alpha = score;
      }
      if (alpha >= beta) {
        if (!m.capture && ctx.killers[ply]) {
          const pm = packMove(state, m);
          if (ctx.killers[ply][0] !== pm) {
            ctx.killers[ply][1] = ctx.killers[ply][0];
            ctx.killers[ply][0] = pm;
          }
          ctx.history[pm & 0xffff] = Math.min(12000, (ctx.history[pm & 0xffff] || 0) + depth * depth);
        }
        break;
      }
    }

    if (ctx.useTT && !ctx.aborted) {
      ttH1[ttIdx] = h1;
      ttH2[ttIdx] = h2;
      ttDepth[ttIdx] = depth;
      ttScore[ttIdx] = scoreToTT(bestScore, ply);
      ttBestMove[ttIdx] = packMove(state, bestMove);
      if (bestScore <= origAlpha) ttFlag[ttIdx] = TT_UPPER;
      else if (bestScore >= beta) ttFlag[ttIdx] = TT_LOWER;
      else ttFlag[ttIdx] = TT_EXACT;
    }

    return bestScore;
  }

  function getEngineTier(tierCfg) {
    if (!tierCfg) return 1;
    if (typeof tierCfg.engineTier === 'number') return tierCfg.engineTier;
    return tierCfg.tier || 1;
  }

  function pickTierChessMove(rootResults, tierCfg) {
    if (!rootResults || rootResults.length === 0) return null;
    const eTier = getEngineTier(tierCfg);

    if (eTier >= 4) {
      // Strictly choose from exact-window winners; never pick fail-low moves
      const sorted = rootResults.slice().sort(function (a, b) {
        if (a.exact !== b.exact) return a.exact ? -1 : 1;
        return b.score - a.score;
      });
      const bestScore = sorted[0].score;
      if (tierCfg.noiseCp > 0) {
        const near = sorted.filter(function (x) { return x.exact && bestScore - x.score <= tierCfg.noiseCp; });
        const pick = near[Math.floor(Math.random() * near.length)] || sorted[0];
        return { move: pick.move, score: pick.score };
      }
      if (tierCfg.deterministic) {
        return { move: sorted[0].move, score: sorted[0].score };
      }
      // At Tier 5-6, only randomize among genuine exact ties within 3cp
      const strictNear = sorted.filter(function (x) { return x.exact && bestScore - x.score <= 3; });
      const chosen = strictNear[Math.floor(Math.random() * strictNear.length)] || sorted[0];
      return { move: chosen.move, score: chosen.score };
    }

    // Calibrated noise & optional casual slips for lower tiers
    const noisy = rootResults.map(function (r) {
      const jitter = tierCfg.noiseCp > 0 ? (Math.random() * 2 - 1) * tierCfg.noiseCp : 0;
      return {
        move: r.move,
        trueScore: r.score,
        noisyScore: r.score + jitter
      };
    });
    noisy.sort(function (a, b) { return b.noisyScore - a.noisyScore; });

    if (eTier >= 2 && noisy[0].trueScore > MATE_SCORE - 50) {
      return { move: noisy[0].move, score: noisy[0].trueScore };
    }

    if (tierCfg.blunderChance > 0 && noisy.length > 1 && Math.random() < tierCfg.blunderChance) {
      const poolMax = Math.min(noisy.length, eTier <= 1.5 ? 4 : 3);
      const pickIdx = Math.floor(Math.random() * poolMax);
      return { move: noisy[pickIdx].move, score: noisy[pickIdx].trueScore };
    }

    return { move: noisy[0].move, score: noisy[0].trueScore };
  }

  async function chooseChessMoveAsync(state, tierCfg, isCancelledFn) {
    const legal = CC.ChessEngine.generateLegalMoves(state);
    if (legal.length === 0) return null;
    if (legal.length === 1) {
      return { move: legal[0], score: evaluateChessState(state, state.turn), depthReached: 1 };
    }

    const eTier = getEngineTier(tierCfg);
    let pieceCount = 0;
    for (let i = 0; i < state.board.length; i++) {
      if (state.board[i]) pieceCount++;
    }
    let maxDepth = state.variantId === 'tamerlane'
      ? Math.min(tierCfg.searchDepth, 4)
      : tierCfg.searchDepth;
    if (eTier >= 5 && state.variantId === 'classic') {
      if (pieceCount <= 4) maxDepth += 2;
      else if (pieceCount <= 6) maxDepth += 1;
    }

    clearTT();
    const startTime = global.performance.now();
    const deadline = startTime + tierCfg.timeBudgetMs;

    const ctx = {
      nodes: 0,
      deadline: deadline,
      aborted: false,
      qDepth: tierCfg.quiescenceDepth,
      useTT: eTier >= 3,
      usePVS: eTier >= 3,
      useLMR: eTier >= 5,
      checkExtensions: eTier >= 4,
      killers: Array.from({ length: 32 }, function () { return [0, 0]; }),
      history: new Int32Array(65536),
      pathH1: new Int32Array(32),
      pathH2: new Int32Array(32),
      rootRepCounts: state.repCounts || null
    };
    ctx.pathH1[0] = state.h1 | 0;
    ctx.pathH2[0] = state.h2 | 0;

    let bestRootResults = null;
    let depthReached = 0;

    for (let depth = 1; depth <= maxDepth; depth++) {
      if (isCancelledFn && isCancelledFn()) return null;
      if (depth > 1 && global.performance.now() >= deadline - 15) break;

      const work = CC.ChessEngine.cloneState(state);
      const moves = legal.slice();

      if (bestRootResults) {
        const prevMap = new Map();
        for (let i = 0; i < bestRootResults.length; i++) {
          prevMap.set(packMove(work, bestRootResults[i].move), bestRootResults[i].score);
        }
        moves.sort(function (a, b) {
          return (prevMap.get(packMove(work, b)) || -Infinity) - (prevMap.get(packMove(work, a)) || -Infinity);
        });
      } else {
        sortMoves(work, moves, 0, ctx.killers, 0, ctx.history);
      }

      ctx.aborted = false;
      const iterResults = [];
      let bestScore = -Infinity;
      const useRootPVS = depth >= 2 && eTier >= 3;

      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        let score;
        let isExact = true;

        if (m.citadelDraw) {
          score = 0;
        } else {
          const undo = CC.ChessEngine.makeSearchMove(work, m);
          // Avoid repeating into a 3-fold draw when winning
          const nextKey = CC.ChessEngine.posKey(work);
          const repCnt = (state.repCounts && state.repCounts[nextKey]) || 0;

          if (!useRootPVS || i === 0) {
            score = -alphaBeta(work, depth - 1, 1, -Infinity, Infinity, ctx);
          } else {
            score = -alphaBeta(work, depth - 1, 1, -bestScore - 1, -bestScore, ctx);
            if (!ctx.aborted && score > bestScore) {
              // Beat best move! Re-search with full window to get exact score
              score = -alphaBeta(work, depth - 1, 1, -Infinity, Infinity, ctx);
            } else if (!ctx.aborted && score <= bestScore) {
              isExact = false;
              score = Math.min(score, bestScore - 15);
            }
          }

          if (!ctx.aborted && repCnt >= 2 && score > 40) {
            score = 0; // Repetition draws!
          } else if (!ctx.aborted && repCnt === 1 && score > 80 && score < MATE_BOUND) {
            score -= 45; // Discourage repeating moves when ahead
          }
          CC.ChessEngine.unmakeSearchMove(work, undo);
        }

        if (ctx.aborted) break;
        iterResults.push({ move: m, score: score, exact: isExact });
        if (isExact && score > bestScore) {
          bestScore = score;
        }
      }

      if (!ctx.aborted && iterResults.length === moves.length) {
        bestRootResults = iterResults;
        depthReached = depth;
        if (bestScore > MATE_SCORE - 50) break;
      } else {
        break;
      }

      await new Promise(function (resolve) { setTimeout(resolve, 6); });
    }

    if (!bestRootResults) {
      const workFallback = CC.ChessEngine.cloneState(state);
      bestRootResults = legal.map(function (m) {
        const u = CC.ChessEngine.makeSearchMove(workFallback, m);
        const s = -evaluateChessState(workFallback, workFallback.turn);
        CC.ChessEngine.unmakeSearchMove(workFallback, u);
        return { move: m, score: s, exact: true };
      });
      depthReached = 1;
    }

    const picked = pickTierChessMove(bestRootResults, tierCfg);
    return {
      move: picked.move,
      score: picked.score,
      depthReached: depthReached,
      nodes: ctx.nodes
    };
  }

  // Arimaa AI Search (Beam-Minimax with proper root alpha cutoff)
  function arimaaAlphaBeta(state, ply, alpha, beta, beamWidth, maxTurns, perspective, deadline, ctx) {
    ctx.nodes++;
    if (state.gameOver) {
      if (state.gameOver.winner === perspective) return 50000 - ply * 10;
      if (state.gameOver.winner === 'draw') return 0;
      return -(50000 - ply * 10);
    }
    if (ply <= 0 || global.performance.now() >= deadline) {
      return CC.ArimaaEngine.evaluateBoard(state.board, perspective);
    }

    const candidates = CC.ArimaaEngine.generateCandidateTurns(state, beamWidth, maxTurns);
    if (candidates.length === 0) {
      return state.turn === perspective ? -(50000 - ply * 10) : (50000 - ply * 10);
    }

    const isMax = state.turn === perspective;
    if (isMax) {
      let best = -Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const val = arimaaAlphaBeta(candidates[i].endState, ply - 1, alpha, beta, Math.max(8, beamWidth - 6), Math.max(6, maxTurns - 4), perspective, deadline, ctx);
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (alpha >= beta) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const val = arimaaAlphaBeta(candidates[i].endState, ply - 1, alpha, beta, Math.max(8, beamWidth - 6), Math.max(6, maxTurns - 4), perspective, deadline, ctx);
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (alpha >= beta) break;
      }
      return best;
    }
  }

  async function chooseArimaaTurnAsync(state, tierCfg, isCancelledFn) {
    const beam = tierCfg.arimaaBeam || 12;
    const maxRootTurns = Math.min(26, beam + 4);
    const candidates = CC.ArimaaEngine.generateCandidateTurns(state, beam, maxRootTurns);
    if (candidates.length === 0) return null;

    if (candidates[0].score >= 500000) {
      return { actions: candidates[0].actions, score: candidates[0].score };
    }

    await new Promise(function (resolve) { setTimeout(resolve, 10); });
    if (isCancelledFn && isCancelledFn()) return null;

    const perspective = state.turn;
    const deadline = global.performance.now() + Math.max(250, tierCfg.timeBudgetMs);
    const plies = Math.max(0, (tierCfg.arimaaPlies || 1) - 1);
    const ctx = { nodes: 0 };

    const eTier = getEngineTier(tierCfg);
    const scored = [];
    let alpha = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      let val;
      if (plies <= 0) {
        val = c.score;
      } else {
        val = arimaaAlphaBeta(c.endState, plies, eTier >= 4 ? alpha : -Infinity, Infinity, Math.max(8, beam - 6), 10, perspective, deadline, ctx);
        if (val > alpha) alpha = val;
      }
      const jitter = tierCfg.noiseCp > 0 ? (Math.random() * 2 - 1) * tierCfg.noiseCp : 0;
      scored.push({
        actions: c.actions,
        trueScore: val,
        noisyScore: val + jitter
      });
      if (i % 4 === 3) {
        await new Promise(function (resolve) { setTimeout(resolve, 0); });
        if (isCancelledFn && isCancelledFn()) return null;
      }
    }

    scored.sort(function (a, b) { return b.noisyScore - a.noisyScore; });

    if (tierCfg.blunderChance > 0 && scored.length > 1 && Math.random() < tierCfg.blunderChance) {
      const pool = Math.min(scored.length, eTier <= 1.5 ? 5 : 3);
      const pick = scored[Math.floor(Math.random() * pool)];
      return { actions: pick.actions, score: pick.trueScore };
    }

    return { actions: scored[0].actions, score: scored[0].trueScore };
  }

  CC.AIEngine = {
    PIECE_VALUES: PIECE_VALUES,
    evaluateChessState: evaluateChessState,
    chooseChessMoveAsync: chooseChessMoveAsync,
    chooseArimaaTurnAsync: chooseArimaaTurnAsync
  };
})(window);
