(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const ORTHO_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIAG_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const ALL_DIRS = ORTHO_DIRS.concat(DIAG_DIRS);
  const KNIGHT_DIRS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const CAMEL_DIRS = [[1, 3], [3, 1], [3, -1], [1, -3], [-1, -3], [-3, -1], [-3, 1], [-1, 3]];

  const PIECE_TYPES_LIST = [
    'K', 'Q', 'R', 'B', 'N', 'P', 'A', 'C', 'M', 'G', 'Y', 'O',
    'V', 'F', 'D', 'E', 'L', 'Z', 'T', 'S'
  ];
  const PIECE_TYPE_TO_ID = {};
  PIECE_TYPES_LIST.forEach(function (k, i) { PIECE_TYPE_TO_ID[k] = i + 1; });

  // Deterministic Zobrist table (two 32-bit tables for low collision probability)
  const MAX_SQ = 115;
  const SLOT_COUNT = 48; // 2 colors * ~20 kinds + stage
  const ZOBRIST_1 = new Uint32Array(SLOT_COUNT * MAX_SQ);
  const ZOBRIST_2 = new Uint32Array(SLOT_COUNT * MAX_SQ);
  const ZOBRIST_SIDE_1 = 0x9e3779b9;
  const ZOBRIST_SIDE_2 = 0x85ebca6b;
  const ZOBRIST_CASTLE_1 = new Uint32Array(16);
  const ZOBRIST_CASTLE_2 = new Uint32Array(16);
  const ZOBRIST_EP_1 = new Uint32Array(16);
  const ZOBRIST_EP_2 = new Uint32Array(16);

  (function initZobrist() {
    let s1 = 0x12345678;
    let s2 = 0x9abcdef0;
    function nextU32() {
      s1 ^= s1 << 13; s1 ^= s1 >>> 17; s1 ^= s1 << 5;
      s2 = (Math.imul(s2, 1664525) + 1013904223) >>> 0;
      return (s1 ^ s2) >>> 0;
    }
    for (let i = 0; i < ZOBRIST_1.length; i++) {
      ZOBRIST_1[i] = nextU32();
      ZOBRIST_2[i] = nextU32();
    }
    for (let i = 0; i < 16; i++) {
      ZOBRIST_CASTLE_1[i] = nextU32();
      ZOBRIST_CASTLE_2[i] = nextU32();
      ZOBRIST_EP_1[i] = nextU32();
      ZOBRIST_EP_2[i] = nextU32();
    }
  })();

  function pieceSlot(piece) {
    if (!piece) return 0;
    const base = (PIECE_TYPE_TO_ID[piece.kind] || 1) + (piece.color === 'b' ? 21 : 0);
    return Math.min(SLOT_COUNT - 1, base + (piece.stage ? 1 : 0));
  }

  function makePiece(color, kind, extra) {
    const p = {
      color: color,
      kind: kind,
      moved: false
    };
    if (extra) {
      if (extra.promoKind) p.promoKind = extra.promoKind;
      if (extra.stage !== undefined) p.stage = extra.stage;
      if (extra.isAdventitious) p.isAdventitious = true;
    }
    return p;
  }

  function idxOf(state, x, y) {
    if (x >= 0 && x < state.cols && y >= 0 && y < state.rows) {
      return y * state.cols + x;
    }
    if (state.variantId === 'tamerlane') {
      if (x === 11 && y === 8) return state.cols * state.rows;     // White's home citadel (right of k2)
      if (x === -1 && y === 1) return state.cols * state.rows + 1; // Black's home citadel (left of a9)
    }
    return -1;
  }

  function isMainSquare(state, x, y) {
    return x >= 0 && x < state.cols && y >= 0 && y < state.rows;
  }

  function isCitadelSquare(state, x, y) {
    return state.variantId === 'tamerlane' && ((x === 11 && y === 8) || (x === -1 && y === 1));
  }

  function citadelOwner(x, y) {
    if (x === 11 && y === 8) return 'w';
    if (x === -1 && y === 1) return 'b';
    return null;
  }

  function getPiece(state, x, y) {
    const idx = idxOf(state, x, y);
    return idx >= 0 ? state.board[idx] : null;
  }

  function setPiece(state, x, y, piece) {
    const idx = idxOf(state, x, y);
    if (idx < 0) return;
    const old = state.board[idx];
    if (old) {
      const s = pieceSlot(old) * MAX_SQ + idx;
      state.h1 = (state.h1 ^ ZOBRIST_1[s]) >>> 0;
      state.h2 = (state.h2 ^ ZOBRIST_2[s]) >>> 0;
    }
    state.board[idx] = piece;
    if (piece) {
      const s = pieceSlot(piece) * MAX_SQ + idx;
      state.h1 = (state.h1 ^ ZOBRIST_1[s]) >>> 0;
      state.h2 = (state.h2 ^ ZOBRIST_2[s]) >>> 0;
    }
  }

  function castleBitMask(castling) {
    return (castling.wK ? 1 : 0) | (castling.wQ ? 2 : 0) | (castling.bK ? 4 : 0) | (castling.bQ ? 8 : 0);
  }

  function toggleCastlingHash(state, oldMask, newMask) {
    if (oldMask !== newMask) {
      state.h1 = (state.h1 ^ ZOBRIST_CASTLE_1[oldMask] ^ ZOBRIST_CASTLE_1[newMask]) >>> 0;
      state.h2 = (state.h2 ^ ZOBRIST_CASTLE_2[oldMask] ^ ZOBRIST_CASTLE_2[newMask]) >>> 0;
    }
  }

  function toggleEpHash(state, ep) {
    if (ep) {
      const f = ep.x & 15;
      state.h1 = (state.h1 ^ ZOBRIST_EP_1[f]) >>> 0;
      state.h2 = (state.h2 ^ ZOBRIST_EP_2[f]) >>> 0;
    }
  }

  function createInitialState(variantId, options) {
    const variant = CC.getVariant(variantId);
    const cols = variant.cols;
    const rows = variant.rows;
    const totalLen = variantId === 'tamerlane' ? cols * rows + 2 : cols * rows;

    const state = {
      variantId: variantId,
      cols: cols,
      rows: rows,
      board: new Array(totalLen).fill(null),
      turn: 'w',
      castling: { wK: false, wQ: false, bK: false, bQ: false },
      ep: null,
      halfmove: 0,
      fullmove: 1,
      h1: 0,
      h2: 0,
      history: [],
      repCounts: {},
      capturedByW: [],
      capturedByB: [],
      gameOver: null,
      lastMove: null,
      allowCastling: false,
      pawnDoublePush: false,
      promoChoices: ['Q', 'R', 'B', 'N']
    };

    if (variantId === 'classic' || variantId === 'koth' || variantId === 'atomic') {
      state.allowCastling = true;
      state.pawnDoublePush = true;
      state.castling = { wK: true, wQ: true, bK: true, bQ: true };
      const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
      for (let x = 0; x < 8; x++) {
        setPiece(state, x, 0, makePiece('b', back[x]));
        setPiece(state, x, 1, makePiece('b', 'P'));
        setPiece(state, x, 6, makePiece('w', 'P'));
        setPiece(state, x, 7, makePiece('w', back[x]));
      }
    } else if (variantId === 'chess960') {
      state.allowCastling = true;
      state.pawnDoublePush = true;
      state.castling = { wK: true, wQ: true, bK: true, bQ: true };
      const back = (options && options.chess960Back) || CC.generateChess960Rank();
      for (let x = 0; x < 8; x++) {
        setPiece(state, x, 0, makePiece('b', back[x]));
        setPiece(state, x, 1, makePiece('b', 'P'));
        setPiece(state, x, 6, makePiece('w', 'P'));
        setPiece(state, x, 7, makePiece('w', back[x]));
      }
    } else if (variantId === 'peasants') {
      state.allowCastling = false;
      state.pawnDoublePush = true;
      setPiece(state, 3, 7, makePiece('w', 'K'));
      for (let x = 0; x < 8; x++) {
        setPiece(state, x, 6, makePiece('w', 'P'));
      }
      setPiece(state, 3, 0, makePiece('b', 'K'));
      setPiece(state, 3, 1, makePiece('b', 'P'));
      [1, 2, 5, 6].forEach(function (x) {
        setPiece(state, x, 0, makePiece('b', 'N'));
      });
    } else if (variantId === 'capablanca') {
      state.allowCastling = true;
      state.pawnDoublePush = true;
      state.castling = { wK: true, wQ: true, bK: true, bQ: true };
      state.promoChoices = ['Q', 'C', 'A', 'R', 'B', 'N'];
      const back = ['R', 'N', 'A', 'B', 'Q', 'K', 'B', 'C', 'N', 'R'];
      for (let x = 0; x < 10; x++) {
        setPiece(state, x, 0, makePiece('b', back[x]));
        setPiece(state, x, 1, makePiece('b', 'P'));
        setPiece(state, x, 6, makePiece('w', 'P'));
        setPiece(state, x, 7, makePiece('w', back[x]));
      }
    } else if (variantId === 'fairy_menagerie') {
      state.allowCastling = true;
      state.pawnDoublePush = true;
      state.castling = { wK: true, wQ: true, bK: true, bQ: true };
      state.promoChoices = ['M', 'Y', 'G', 'R'];
      const back = ['R', 'Y', 'G', 'M', 'K', 'G', 'Y', 'R'];
      for (let x = 0; x < 8; x++) {
        setPiece(state, x, 0, makePiece('b', back[x]));
        setPiece(state, x, 1, makePiece('b', 'O'));
        setPiece(state, x, 6, makePiece('w', 'O'));
        setPiece(state, x, 7, makePiece('w', back[x]));
      }
    } else if (variantId === 'tamerlane') {
      state.allowCastling = false;
      state.pawnDoublePush = false;
      // Rank 1 (y=9) & Rank 10 (y=0)
      const wRank1 = ['E', null, 'L', null, 'D', null, 'D', null, 'L', null, 'E'];
      const wRank2 = ['R', 'N', 'T', 'Z', 'F', 'K', 'V', 'Z', 'T', 'N', 'R'];
      const wPawns = ['P', 'D', 'L', 'E', 'F', 'K', 'V', 'Z', 'T', 'N', 'R'];
      for (let x = 0; x < 11; x++) {
        if (wRank1[x]) {
          setPiece(state, x, 9, makePiece('w', wRank1[x]));
          setPiece(state, 10 - x, 0, makePiece('b', wRank1[x]));
        }
        setPiece(state, x, 8, makePiece('w', wRank2[x]));
        setPiece(state, 10 - x, 1, makePiece('b', wRank2[x]));

        // Pawns on rank 3 (y=7) and rank 8 (y=2), rotationally symmetric
        setPiece(state, x, 7, makePiece('w', 'P', { promoKind: wPawns[x], stage: 0 }));
        setPiece(state, 10 - x, 2, makePiece('b', 'P', { promoKind: wPawns[x], stage: 0 }));
      }
    }

    const cm = castleBitMask(state.castling);
    state.h1 = (state.h1 ^ ZOBRIST_CASTLE_1[cm]) >>> 0;
    state.h2 = (state.h2 ^ ZOBRIST_CASTLE_2[cm]) >>> 0;

    const key = posKey(state);
    state.repCounts[key] = 1;
    return state;
  }

  function posKey(state) {
    return state.h1 + ':' + state.h2;
  }

  function recomputeHash(state) {
    let h1 = 0;
    let h2 = 0;
    for (let idx = 0; idx < state.board.length; idx++) {
      const p = state.board[idx];
      if (p) {
        const s = pieceSlot(p) * MAX_SQ + idx;
        h1 = (h1 ^ ZOBRIST_1[s]) >>> 0;
        h2 = (h2 ^ ZOBRIST_2[s]) >>> 0;
      }
    }
    const cm = castleBitMask(state.castling);
    h1 = (h1 ^ ZOBRIST_CASTLE_1[cm]) >>> 0;
    h2 = (h2 ^ ZOBRIST_CASTLE_2[cm]) >>> 0;
    if (state.ep) {
      const f = state.ep.x & 15;
      h1 = (h1 ^ ZOBRIST_EP_1[f]) >>> 0;
      h2 = (h2 ^ ZOBRIST_EP_2[f]) >>> 0;
    }
    if (state.turn === 'b') {
      h1 = (h1 ^ ZOBRIST_SIDE_1) >>> 0;
      h2 = (h2 ^ ZOBRIST_SIDE_2) >>> 0;
    }
    state.h1 = h1;
    state.h2 = h2;
    return state;
  }

  function cloneState(state) {
    return {
      variantId: state.variantId,
      cols: state.cols,
      rows: state.rows,
      board: state.board.slice(),
      turn: state.turn,
      castling: { wK: state.castling.wK, wQ: state.castling.wQ, bK: state.castling.bK, bQ: state.castling.bQ },
      ep: state.ep ? Object.assign({}, state.ep) : null,
      halfmove: state.halfmove,
      fullmove: state.fullmove,
      h1: state.h1,
      h2: state.h2,
      history: state.history.slice(),
      repCounts: Object.assign({}, state.repCounts),
      capturedByW: state.capturedByW.slice(),
      capturedByB: state.capturedByB.slice(),
      gameOver: state.gameOver ? Object.assign({}, state.gameOver) : null,
      lastMove: state.lastMove ? Object.assign({}, state.lastMove) : null,
      allowCastling: state.allowCastling,
      pawnDoublePush: state.pawnDoublePush,
      promoChoices: state.promoChoices.slice()
    };
  }

  function findRoyals(state, color) {
    const royals = [];
    for (let y = 0; y < state.rows; y++) {
      for (let x = 0; x < state.cols; x++) {
        const p = state.board[y * state.cols + x];
        if (p && p.color === color && (p.kind === 'K' || p.kind === 'S')) {
          royals.push({ x: x, y: y, piece: p });
        }
      }
    }
    if (state.variantId === 'tamerlane') {
      const cw = state.board[state.cols * state.rows];
      if (cw && cw.color === color && (cw.kind === 'K' || cw.kind === 'S')) {
        royals.push({ x: 11, y: 8, piece: cw });
      }
      const cb = state.board[state.cols * state.rows + 1];
      if (cb && cb.color === color && (cb.kind === 'K' || cb.kind === 'S')) {
        royals.push({ x: -1, y: 1, piece: cb });
      }
    }
    return royals;
  }

  function isTargetCapturable(target, state) {
    if (!target) return false;
    if (state.variantId === 'tamerlane' && target.kind === 'P' && target.stage === 1) {
      return false; // Stuck Pawn of Pawns is immune to capture
    }
    return true;
  }

  function canPieceAttackSquare(state, sx, sy, p, tx, ty) {
    const dx = tx - sx;
    const dy = ty - sy;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const k = p.kind;

    if (k === 'K' || k === 'S') {
      if (state.variantId === 'atomic' && k === 'K') return false; // Atomic King cannot capture
      return adx <= 1 && ady <= 1 && (adx + ady > 0);
    }
    if (k === 'V') return adx + ady === 1;
    if (k === 'F') return adx === 1 && ady === 1;
    if (k === 'D') return (adx === 2 && ady === 0) || (adx === 0 && ady === 2);
    if (k === 'E') return adx === 2 && ady === 2;
    if (k === 'L') return (adx === 3 && ady === 1) || (adx === 1 && ady === 3);

    if (k === 'P') {
      const dir = p.color === 'w' ? -1 : 1;
      return dy === dir && adx === 1;
    }
    if (k === 'O') {
      const dir = p.color === 'w' ? -1 : 1;
      return dy === dir && dx === 0;
    }

    if (k === 'N' || k === 'A' || k === 'C' || k === 'M') {
      if ((adx === 1 && ady === 2) || (adx === 2 && ady === 1)) return true;
      if (k === 'N') return false;
    }

    if (k === 'R' || k === 'Q' || k === 'C' || k === 'M') {
      if (dx === 0 || dy === 0) {
        if (dx === 0 && dy === 0) return false;
        const ux = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
        const uy = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
        let cx = sx + ux;
        let cy = sy + uy;
        while (cx !== tx || cy !== ty) {
          if (!isMainSquare(state, cx, cy) || getPiece(state, cx, cy)) return false;
          cx += ux;
          cy += uy;
        }
        return true;
      }
      if (k === 'R' || k === 'C') return false;
    }

    if (k === 'B' || k === 'Q' || k === 'A' || k === 'M' || k === 'T') {
      if (adx === ady && adx > 0) {
        if (k === 'T' && adx < 2) return false;
        const ux = dx > 0 ? 1 : -1;
        const uy = dy > 0 ? 1 : -1;
        let cx = sx + ux;
        let cy = sy + uy;
        while (cx !== tx || cy !== ty) {
          if (!isMainSquare(state, cx, cy) || getPiece(state, cx, cy)) return false;
          cx += ux;
          cy += uy;
        }
        return true;
      }
      return false;
    }

    if (k === 'Y') {
      for (let i = 0; i < KNIGHT_DIRS.length; i++) {
        const vx = KNIGHT_DIRS[i][0];
        const vy = KNIGHT_DIRS[i][1];
        // Check if (dx, dy) is a positive integer multiple of (vx, vy)
        if ((vx !== 0 && dx % vx === 0) && (vy !== 0 && dy % vy === 0)) {
          const mulX = dx / vx;
          const mulY = dy / vy;
          if (mulX === mulY && mulX >= 1) {
            let blocked = false;
            for (let step = 1; step < mulX; step++) {
              if (getPiece(state, sx + vx * step, sy + vy * step)) {
                blocked = true;
                break;
              }
            }
            if (!blocked) return true;
          }
        }
      }
      return false;
    }

    if (k === 'G') {
      if (dx === 0 || dy === 0 || adx === ady) {
        if (dx === 0 && dy === 0) return false;
        const ux = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
        const uy = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
        const dist = Math.max(adx, ady);
        if (dist < 2) return false;
        // Must have NO pieces on steps 1..dist-2, and MUST have a hurdle at step dist-1
        const hurdleX = tx - ux;
        const hurdleY = ty - uy;
        if (!getPiece(state, hurdleX, hurdleY)) return false;
        let cx = sx + ux;
        let cy = sy + uy;
        while (cx !== hurdleX || cy !== hurdleY) {
          if (getPiece(state, cx, cy)) return false;
          cx += ux;
          cy += uy;
        }
        return true;
      }
      return false;
    }

    if (k === 'Z') {
      // 1 diagonal step + >= 3 orthogonal outward
      if ((adx === 1 && ady >= 4) || (ady === 1 && adx >= 4)) {
        const diagX = dx > 0 ? 1 : -1;
        const diagY = dy > 0 ? 1 : -1;
        const step1X = sx + diagX;
        const step1Y = sy + diagY;
        if (!isMainSquare(state, step1X, step1Y) || getPiece(state, step1X, step1Y)) return false;
        let ox = 0;
        let oy = 0;
        let orthoDist = 0;
        if (adx === 1) {
          oy = dy > 0 ? 1 : -1;
          orthoDist = ady - 1;
        } else {
          ox = dx > 0 ? 1 : -1;
          orthoDist = adx - 1;
        }
        for (let s = 1; s < orthoDist; s++) {
          const cx = step1X + ox * s;
          const cy = step1Y + oy * s;
          if (!isMainSquare(state, cx, cy) || getPiece(state, cx, cy)) return false;
        }
        return true;
      }
      return false;
    }

    return false;
  }

  function isSquareAttacked(state, tx, ty, byColor) {
    if (!isMainSquare(state, tx, ty)) return false;
    const cols = state.cols;
    const rows = state.rows;
    const board = state.board;

    if (state.variantId !== 'tamerlane' && state.variantId !== 'fairy_menagerie') {
      // Fast outward ray & leaper check for standard/Capablanca/KOTH/Atomic/960/Peasants
      // 1. Enemy pawns
      const pawnSourceY = byColor === 'w' ? ty + 1 : ty - 1;
      if (pawnSourceY >= 0 && pawnSourceY < rows) {
        if (tx - 1 >= 0) {
          const p = board[pawnSourceY * cols + (tx - 1)];
          if (p && p.color === byColor && p.kind === 'P') return true;
        }
        if (tx + 1 < cols) {
          const p = board[pawnSourceY * cols + (tx + 1)];
          if (p && p.color === byColor && p.kind === 'P') return true;
        }
      }
      // 2. Knight leaps (N, A, C, M)
      for (let i = 0; i < 8; i++) {
        const nx = tx + KNIGHT_DIRS[i][0];
        const ny = ty + KNIGHT_DIRS[i][1];
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
          const p = board[ny * cols + nx];
          if (p && p.color === byColor && (p.kind === 'N' || p.kind === 'A' || p.kind === 'C' || p.kind === 'M')) return true;
        }
      }
      // 3. Adjacent King (skip in Atomic where Kings cannot capture)
      if (state.variantId !== 'atomic') {
        for (let i = 0; i < 8; i++) {
          const kx = tx + ALL_DIRS[i][0];
          const ky = ty + ALL_DIRS[i][1];
          if (kx >= 0 && kx < cols && ky >= 0 && ky < rows) {
            const p = board[ky * cols + kx];
            if (p && p.color === byColor && p.kind === 'K') return true;
          }
        }
      }
      // 4. Orthogonal rays (R, Q, C, M)
      for (let d = 0; d < 4; d++) {
        const dx = ORTHO_DIRS[d][0];
        const dy = ORTHO_DIRS[d][1];
        let cx = tx + dx;
        let cy = ty + dy;
        while (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
          const p = board[cy * cols + cx];
          if (p) {
            if (p.color === byColor && (p.kind === 'R' || p.kind === 'Q' || p.kind === 'C' || p.kind === 'M')) return true;
            break;
          }
          cx += dx;
          cy += dy;
        }
      }
      // 5. Diagonal rays (B, Q, A, M)
      for (let d = 0; d < 4; d++) {
        const dx = DIAG_DIRS[d][0];
        const dy = DIAG_DIRS[d][1];
        let cx = tx + dx;
        let cy = ty + dy;
        while (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
          const p = board[cy * cols + cx];
          if (p) {
            if (p.color === byColor && (p.kind === 'B' || p.kind === 'Q' || p.kind === 'A' || p.kind === 'M')) return true;
            break;
          }
          cx += dx;
          cy += dy;
        }
      }
      return false;
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const p = board[y * cols + x];
        if (!p || p.color !== byColor) continue;
        if (canPieceAttackSquare(state, x, y, p, tx, ty)) return true;
      }
    }
    return false;
  }

  function isInCheck(state, color) {
    const royals = findRoyals(state, color);
    if (royals.length !== 1) return false;
    const r = royals[0];
    if (isCitadelSquare(state, r.x, r.y)) return false;
    const enemy = color === 'w' ? 'b' : 'w';
    return isSquareAttacked(state, r.x, r.y, enemy);
  }

  function addSlideMoves(state, x, y, p, dirs, minSteps, moves) {
    for (let d = 0; d < dirs.length; d++) {
      const dx = dirs[d][0];
      const dy = dirs[d][1];
      let step = 1;
      let cx = x + dx;
      let cy = y + dy;
      while (isMainSquare(state, cx, cy)) {
        const target = getPiece(state, cx, cy);
        if (target) {
          if (step >= minSteps && target.color !== p.color && isTargetCapturable(target, state)) {
            moves.push({ fromX: x, fromY: y, toX: cx, toY: cy, capture: true });
          }
          break;
        }
        if (step >= minSteps) {
          moves.push({ fromX: x, fromY: y, toX: cx, toY: cy });
        }
        step++;
        cx += dx;
        cy += dy;
      }
    }
  }

  function addJumpMoves(state, x, y, p, deltas, moves) {
    for (let i = 0; i < deltas.length; i++) {
      const nx = x + deltas[i][0];
      const ny = y + deltas[i][1];
      if (!isMainSquare(state, nx, ny)) continue;
      const target = getPiece(state, nx, ny);
      if (!target) {
        moves.push({ fromX: x, fromY: y, toX: nx, toY: ny });
      } else if (target.color !== p.color && isTargetCapturable(target, state)) {
        moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: true });
      }
    }
  }

  function addPawnPromotionMoves(state, x, y, nx, ny, capture, piece, moves) {
    if (state.variantId === 'tamerlane') {
      if (piece.promoKind === 'P') {
        // Pawn of Pawns special lifecycle
        if (!piece.stage || piece.stage === 0) {
          moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: capture, tamerlanePawnStage: 1 });
        } else if (piece.stage === 2) {
          moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: capture, tamerlanePawnStage: 3 });
        } else {
          moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: capture, promo: 'S', advKing: true });
        }
      } else if (piece.promoKind === 'K') {
        moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: capture, promo: 'S' });
      } else {
        moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: capture, promo: piece.promoKind });
      }
      return;
    }

    const choices = state.promoChoices;
    for (let i = 0; i < choices.length; i++) {
      moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: capture, promo: choices[i] });
    }
  }

  function addCastlingMoves(state, kx, ky, kPiece, moves) {
    if (!state.allowCastling || kPiece.moved) return;
    const color = kPiece.color;
    const backY = color === 'w' ? state.rows - 1 : 0;
    if (ky !== backY) return;
    const enemy = color === 'w' ? 'b' : 'w';
    if (isSquareAttacked(state, kx, ky, enemy)) return;

    const sides = [
      {
        side: 'K',
        flag: color === 'w' ? state.castling.wK : state.castling.bK,
        targetK: state.cols === 10 ? 8 : 6,
        targetR: state.cols === 10 ? 7 : 5,
        searchDir: 1
      },
      {
        side: 'Q',
        flag: color === 'w' ? state.castling.wQ : state.castling.bQ,
        targetK: 2,
        targetR: 3,
        searchDir: -1
      }
    ];

    for (let s = 0; s < sides.length; s++) {
      const cfg = sides[s];
      if (!cfg.flag) continue;
      // Locate rook on that side
      let rx = -1;
      for (let x = kx + cfg.searchDir; x >= 0 && x < state.cols; x += cfg.searchDir) {
        const rp = getPiece(state, x, backY);
        if (rp && rp.color === color && rp.kind === 'R' && !rp.moved) {
          rx = x;
          break;
        }
      }
      if (rx < 0) continue;

      // Path between kx..targetK and rx..targetR must be clear except for K and R themselves
      let blocked = false;
      const minX = Math.min(kx, cfg.targetK, rx, cfg.targetR);
      const maxX = Math.max(kx, cfg.targetK, rx, cfg.targetR);
      for (let x = minX; x <= maxX; x++) {
        if (x === kx || x === rx) continue;
        const inKingSpan = x >= Math.min(kx, cfg.targetK) && x <= Math.max(kx, cfg.targetK);
        const inRookSpan = x >= Math.min(rx, cfg.targetR) && x <= Math.max(rx, cfg.targetR);
        if ((inKingSpan || inRookSpan) && getPiece(state, x, backY)) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      // King travel squares (from kx to targetK inclusive) must not be attacked
      const kMin = Math.min(kx, cfg.targetK);
      const kMax = Math.max(kx, cfg.targetK);
      let underAttack = false;
      for (let x = kMin; x <= kMax; x++) {
        if (isSquareAttacked(state, x, backY, enemy)) {
          underAttack = true;
          break;
        }
      }
      if (underAttack) continue;

      moves.push({
        fromX: kx,
        fromY: ky,
        toX: cfg.targetK,
        toY: backY,
        castle: cfg.side,
        rookFromX: rx,
        rookToX: cfg.targetR
      });
    }
  }

  function generatePseudoMoves(state, color) {
    const moves = [];
    const enemy = color === 'w' ? 'b' : 'w';

    for (let y = 0; y < state.rows; y++) {
      for (let x = 0; x < state.cols; x++) {
        const p = state.board[y * state.cols + x];
        if (!p || p.color !== color) continue;
        const k = p.kind;

        if (k === 'K' || k === 'S') {
          for (let d = 0; d < ALL_DIRS.length; d++) {
            const nx = x + ALL_DIRS[d][0];
            const ny = y + ALL_DIRS[d][1];
            if (isMainSquare(state, nx, ny)) {
              const t = getPiece(state, nx, ny);
              if (!t) {
                moves.push({ fromX: x, fromY: y, toX: nx, toY: ny });
              } else if (t.color !== color && isTargetCapturable(t, state)) {
                if (!(state.variantId === 'atomic' && k === 'K')) {
                  moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, capture: true });
                }
              }
            } else if (isCitadelSquare(state, nx, ny)) {
              const owner = citadelOwner(nx, ny);
              const t = getPiece(state, nx, ny);
              if (!t) {
                if (k === 'K' && owner !== color) {
                  // King enters opponent's citadel -> Citadel Draw!
                  moves.push({ fromX: x, fromY: y, toX: nx, toY: ny, citadelDraw: true });
                } else if (k === 'S' && p.isAdventitious && owner === color) {
                  moves.push({ fromX: x, fromY: y, toX: nx, toY: ny });
                }
              }
            }
          }
          if (k === 'K') {
            addCastlingMoves(state, x, y, p, moves);
          }
        } else if (k === 'Q') {
          addSlideMoves(state, x, y, p, ALL_DIRS, 1, moves);
        } else if (k === 'R') {
          addSlideMoves(state, x, y, p, ORTHO_DIRS, 1, moves);
        } else if (k === 'B') {
          addSlideMoves(state, x, y, p, DIAG_DIRS, 1, moves);
        } else if (k === 'T') {
          addSlideMoves(state, x, y, p, DIAG_DIRS, 2, moves);
        } else if (k === 'N') {
          addJumpMoves(state, x, y, p, KNIGHT_DIRS, moves);
        } else if (k === 'A') {
          addSlideMoves(state, x, y, p, DIAG_DIRS, 1, moves);
          addJumpMoves(state, x, y, p, KNIGHT_DIRS, moves);
        } else if (k === 'C') {
          addSlideMoves(state, x, y, p, ORTHO_DIRS, 1, moves);
          addJumpMoves(state, x, y, p, KNIGHT_DIRS, moves);
        } else if (k === 'M') {
          addSlideMoves(state, x, y, p, ALL_DIRS, 1, moves);
          addJumpMoves(state, x, y, p, KNIGHT_DIRS, moves);
        } else if (k === 'V') {
          addJumpMoves(state, x, y, p, ORTHO_DIRS, moves);
        } else if (k === 'F') {
          addJumpMoves(state, x, y, p, DIAG_DIRS, moves);
        } else if (k === 'D') {
          addJumpMoves(state, x, y, p, [[2,0],[-2,0],[0,2],[0,-2]], moves);
        } else if (k === 'E') {
          addJumpMoves(state, x, y, p, [[2,2],[2,-2],[-2,2],[-2,-2]], moves);
        } else if (k === 'L') {
          addJumpMoves(state, x, y, p, CAMEL_DIRS, moves);
        } else if (k === 'Y') {
          for (let d = 0; d < KNIGHT_DIRS.length; d++) {
            const vx = KNIGHT_DIRS[d][0];
            const vy = KNIGHT_DIRS[d][1];
            let cx = x + vx;
            let cy = y + vy;
            while (isMainSquare(state, cx, cy)) {
              const t = getPiece(state, cx, cy);
              if (t) {
                if (t.color !== color && isTargetCapturable(t, state)) {
                  moves.push({ fromX: x, fromY: y, toX: cx, toY: cy, capture: true });
                }
                break;
              }
              moves.push({ fromX: x, fromY: y, toX: cx, toY: cy });
              cx += vx;
              cy += vy;
            }
          }
        } else if (k === 'G') {
          for (let d = 0; d < ALL_DIRS.length; d++) {
            const dx = ALL_DIRS[d][0];
            const dy = ALL_DIRS[d][1];
            let cx = x + dx;
            let cy = y + dy;
            while (isMainSquare(state, cx, cy)) {
              const hurdle = getPiece(state, cx, cy);
              if (hurdle) {
                const lx = cx + dx;
                const ly = cy + dy;
                if (isMainSquare(state, lx, ly)) {
                  const land = getPiece(state, lx, ly);
                  if (!land) {
                    moves.push({ fromX: x, fromY: y, toX: lx, toY: ly });
                  } else if (land.color !== color && isTargetCapturable(land, state)) {
                    moves.push({ fromX: x, fromY: y, toX: lx, toY: ly, capture: true });
                  }
                }
                break;
              }
              cx += dx;
              cy += dy;
            }
          }
        } else if (k === 'Z') {
          for (let d = 0; d < DIAG_DIRS.length; d++) {
            const dx = DIAG_DIRS[d][0];
            const dy = DIAG_DIRS[d][1];
            const sx = x + dx;
            const sy = y + dy;
            if (!isMainSquare(state, sx, sy) || getPiece(state, sx, sy)) continue;
            const orthoPair = [[dx, 0], [0, dy]];
            for (let o = 0; o < 2; o++) {
              const ox = orthoPair[o][0];
              const oy = orthoPair[o][1];
              let step = 1;
              let cx = sx + ox;
              let cy = sy + oy;
              while (isMainSquare(state, cx, cy)) {
                const t = getPiece(state, cx, cy);
                if (t) {
                  if (step >= 3 && t.color !== color && isTargetCapturable(t, state)) {
                    moves.push({ fromX: x, fromY: y, toX: cx, toY: cy, capture: true });
                  }
                  break;
                }
                if (step >= 3) {
                  moves.push({ fromX: x, fromY: y, toX: cx, toY: cy });
                }
                step++;
                cx += ox;
                cy += oy;
              }
            }
          }
        } else if (k === 'P') {
          const dir = color === 'w' ? -1 : 1;
          const startY = color === 'w' ? state.rows - 2 : 1;
          const promoY = color === 'w' ? 0 : state.rows - 1;

          // Stuck Pawn of Pawns (Tamerlane stage 1) can leap to fork two enemy pieces
          if (state.variantId === 'tamerlane' && p.stage === 1) {
            for (let ty = 0; ty < state.rows; ty++) {
              for (let tx = 0; tx < state.cols; tx++) {
                if (tx === x && ty === y) continue;
                const occ = getPiece(state, tx, ty);
                if (occ && (occ.kind === 'K' || occ.kind === 'S' || !isTargetCapturable(occ, state))) continue;
                const ay = ty + dir;
                if (ay < 0 || ay >= state.rows) continue;
                const leftT = tx - 1 >= 0 ? getPiece(state, tx - 1, ay) : null;
                const rightT = tx + 1 < state.cols ? getPiece(state, tx + 1, ay) : null;
                const attacksLeft = leftT && leftT.color === enemy && isTargetCapturable(leftT, state);
                const attacksRight = rightT && rightT.color === enemy && isTargetCapturable(rightT, state);
                if (attacksLeft && attacksRight) {
                  moves.push({
                    fromX: x, fromY: y, toX: tx, toY: ty,
                    capture: !!occ, pawnOfPawnsJump: true
                  });
                }
              }
            }
            continue;
          }

          const fy = y + dir;
          if (isMainSquare(state, x, fy) && !getPiece(state, x, fy)) {
            if (fy === promoY) {
              addPawnPromotionMoves(state, x, y, x, fy, false, p, moves);
            } else {
              moves.push({ fromX: x, fromY: y, toX: x, toY: fy });
              if (state.pawnDoublePush && y === startY) {
                const fy2 = y + dir * 2;
                if (isMainSquare(state, x, fy2) && !getPiece(state, x, fy2)) {
                  moves.push({ fromX: x, fromY: y, toX: x, toY: fy2, doublePush: true });
                }
              }
            }
          }

          for (let dx = -1; dx <= 1; dx += 2) {
            const cx = x + dx;
            if (!isMainSquare(state, cx, fy)) continue;
            const target = getPiece(state, cx, fy);
            if (target && target.color !== color && isTargetCapturable(target, state)) {
              if (fy === promoY) {
                addPawnPromotionMoves(state, x, y, cx, fy, true, p, moves);
              } else {
                moves.push({ fromX: x, fromY: y, toX: cx, toY: fy, capture: true });
              }
            } else if (state.ep && state.ep.x === cx && state.ep.y === fy) {
              moves.push({ fromX: x, fromY: y, toX: cx, toY: fy, capture: true, ep: true });
            }
          }
        } else if (k === 'O') {
          // Berolina Pawn: moves diagonally forward, captures straight forward
          const dir = color === 'w' ? -1 : 1;
          const startY = color === 'w' ? state.rows - 2 : 1;
          const promoY = color === 'w' ? 0 : state.rows - 1;
          const fy = y + dir;

          for (let dx = -1; dx <= 1; dx += 2) {
            const nx = x + dx;
            if (isMainSquare(state, nx, fy) && !getPiece(state, nx, fy)) {
              if (fy === promoY) {
                addPawnPromotionMoves(state, x, y, nx, fy, false, p, moves);
              } else {
                moves.push({ fromX: x, fromY: y, toX: nx, toY: fy });
                if (state.pawnDoublePush && y === startY) {
                  const nx2 = x + dx * 2;
                  const fy2 = y + dir * 2;
                  if (isMainSquare(state, nx2, fy2) && !getPiece(state, nx2, fy2)) {
                    moves.push({ fromX: x, fromY: y, toX: nx2, toY: fy2, doublePush: true, epX: nx, epY: fy });
                  }
                }
              }
            }
          }

          if (isMainSquare(state, x, fy)) {
            const target = getPiece(state, x, fy);
            if (target && target.color !== color && isTargetCapturable(target, state)) {
              if (fy === promoY) {
                addPawnPromotionMoves(state, x, y, x, fy, true, p, moves);
              } else {
                moves.push({ fromX: x, fromY: y, toX: x, toY: fy, capture: true });
              }
            } else if (state.ep && state.ep.x === x && state.ep.y === fy) {
              moves.push({ fromX: x, fromY: y, toX: x, toY: fy, capture: true, ep: true });
            }
          }
        }
      }
    }

    // Also allow Adventitious King sitting in own citadel to step back onto main board
    if (state.variantId === 'tamerlane') {
      const cit = color === 'w' ? { x: 11, y: 8 } : { x: -1, y: 1 };
      const cp = getPiece(state, cit.x, cit.y);
      if (cp && cp.color === color) {
        for (let d = 0; d < ALL_DIRS.length; d++) {
          const nx = cit.x + ALL_DIRS[d][0];
          const ny = cit.y + ALL_DIRS[d][1];
          if (!isMainSquare(state, nx, ny)) continue;
          const t = getPiece(state, nx, ny);
          if (!t) {
            moves.push({ fromX: cit.x, fromY: cit.y, toX: nx, toY: ny });
          } else if (t.color !== color && isTargetCapturable(t, state)) {
            moves.push({ fromX: cit.x, fromY: cit.y, toX: nx, toY: ny, capture: true });
          }
        }
      }
    }

    return moves;
  }

  function makeSearchMove(state, move) {
    const color = state.turn;
    const enemy = color === 'w' ? 'b' : 'w';
    const mover = getPiece(state, move.fromX, move.fromY);
    const oldCastling = castleBitMask(state.castling);
    const oldEp = state.ep;
    const oldHalfmove = state.halfmove;
    const oldH1 = state.h1;
    const oldH2 = state.h2;

    const changed = [];
    function recordAndSet(x, y, val) {
      const idx = idxOf(state, x, y);
      if (idx < 0) return;
      changed.push({ idx: idx, prev: state.board[idx] });
      setPiece(state, x, y, val);
    }

    // Clear EP hash
    toggleEpHash(state, oldEp);
    state.ep = null;

    let capturedPiece = null;
    let explodedPieces = [];

    if (move.castle) {
      const backY = color === 'w' ? state.rows - 1 : 0;
      const rook = getPiece(state, move.rookFromX, backY);
      recordAndSet(move.fromX, backY, null);
      recordAndSet(move.rookFromX, backY, null);
      const movedK = mover.moved ? mover : Object.assign({}, mover, { moved: true });
      const movedR = rook.moved ? rook : Object.assign({}, rook, { moved: true });
      recordAndSet(move.toX, backY, movedK);
      recordAndSet(move.rookToX, backY, movedR);
      if (color === 'w') { state.castling.wK = false; state.castling.wQ = false; }
      else { state.castling.bK = false; state.castling.bQ = false; }
    } else if (move.ep) {
      const epTargetX = oldEp.targetX !== undefined ? oldEp.targetX : move.toX;
      const epTargetY = oldEp.targetY !== undefined ? oldEp.targetY : move.fromY;
      capturedPiece = getPiece(state, epTargetX, epTargetY);
      recordAndSet(move.fromX, move.fromY, null);
      recordAndSet(epTargetX, epTargetY, null);
      if (state.variantId === 'atomic') {
        recordAndSet(move.toX, move.toY, null);
        explodedPieces = applyAtomicBlast(state, move.toX, move.toY, recordAndSet);
      } else {
        const nextMover = mover.moved ? mover : Object.assign({}, mover, { moved: true });
        recordAndSet(move.toX, move.toY, nextMover);
      }
    } else {
      capturedPiece = getPiece(state, move.toX, move.toY);
      recordAndSet(move.fromX, move.fromY, null);

      if (state.variantId === 'atomic' && capturedPiece) {
        recordAndSet(move.toX, move.toY, null);
        explodedPieces = applyAtomicBlast(state, move.toX, move.toY, recordAndSet);
      } else {
        let placed = mover;
        if (move.promo) {
          placed = makePiece(color, move.promo, { isAdventitious: !!move.advKing });
          placed.moved = true;
        } else if (move.tamerlanePawnStage === 1) {
          placed = Object.assign({}, mover, { moved: true, stage: 1 });
        } else if (move.pawnOfPawnsJump) {
          placed = Object.assign({}, mover, { moved: true, stage: 2 });
        } else if (move.tamerlanePawnStage === 3) {
          // 2nd trip to final rank: jump to Pawn of Kings start (f3 or f8) if non-royal
          placed = Object.assign({}, mover, { moved: true, stage: 3 });
          const homeX = color === 'w' ? 5 : 5;
          const homeY = color === 'w' ? 7 : 2;
          const atHome = getPiece(state, homeX, homeY);
          if (!atHome || (atHome.kind !== 'K' && atHome.kind !== 'S')) {
            recordAndSet(move.toX, move.toY, null);
            recordAndSet(homeX, homeY, placed);
            placed = null;
          }
        } else if (!mover.moved) {
          placed = Object.assign({}, mover, { moved: true });
        }

        if (placed) {
          recordAndSet(move.toX, move.toY, placed);
        }
      }

      if (move.doublePush) {
        if (mover.kind === 'O') {
          state.ep = { x: move.epX, y: move.epY, targetX: move.toX, targetY: move.toY };
        } else {
          const midY = (move.fromY + move.toY) >> 1;
          state.ep = { x: move.toX, y: midY, targetX: move.toX, targetY: move.toY };
        }
        toggleEpHash(state, state.ep);
      }

      // Update castling flags when King or Rook moves/gets captured
      if (state.allowCastling) {
        if (mover.kind === 'K') {
          if (color === 'w') { state.castling.wK = false; state.castling.wQ = false; }
          else { state.castling.bK = false; state.castling.bQ = false; }
        }
        if (mover.kind === 'R') {
          const backY = color === 'w' ? state.rows - 1 : 0;
          if (move.fromY === backY) {
            if (move.fromX > (state.cols >> 1) - 1) {
              if (color === 'w') state.castling.wK = false; else state.castling.bK = false;
            } else {
              if (color === 'w') state.castling.wQ = false; else state.castling.bQ = false;
            }
          }
        }
        if (capturedPiece && capturedPiece.kind === 'R') {
          const enemyBackY = enemy === 'w' ? state.rows - 1 : 0;
          if (move.toY === enemyBackY) {
            if (move.toX > (state.cols >> 1) - 1) {
              if (enemy === 'w') state.castling.wK = false; else state.castling.bK = false;
            } else {
              if (enemy === 'w') state.castling.wQ = false; else state.castling.bQ = false;
            }
          }
        }
      }
    }

    const newCastling = castleBitMask(state.castling);
    toggleCastlingHash(state, oldCastling, newCastling);

    state.turn = enemy;
    state.h1 = (state.h1 ^ ZOBRIST_SIDE_1) >>> 0;
    state.h2 = (state.h2 ^ ZOBRIST_SIDE_2) >>> 0;
    state.halfmove = (capturedPiece || mover.kind === 'P' || mover.kind === 'O') ? 0 : oldHalfmove + 1;
    if (color === 'b') state.fullmove += 1;

    return {
      changed: changed,
      oldCastlingMask: oldCastling,
      oldEp: oldEp,
      oldHalfmove: oldHalfmove,
      oldFullmove: color === 'b' ? state.fullmove - 1 : state.fullmove,
      oldTurn: color,
      oldH1: oldH1,
      oldH2: oldH2,
      capturedPiece: capturedPiece,
      explodedPieces: explodedPieces
    };
  }

  function applyAtomicBlast(state, cx, cy, recordAndSet) {
    const blown = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const bx = cx + dx;
        const by = cy + dy;
        if (!isMainSquare(state, bx, by)) continue;
        const victim = getPiece(state, bx, by);
        if (victim && victim.kind !== 'P') {
          blown.push(victim);
          recordAndSet(bx, by, null);
        }
      }
    }
    return blown;
  }

  function unmakeSearchMove(state, undo) {
    for (let i = undo.changed.length - 1; i >= 0; i--) {
      state.board[undo.changed[i].idx] = undo.changed[i].prev;
    }
    state.castling.wK = !!(undo.oldCastlingMask & 1);
    state.castling.wQ = !!(undo.oldCastlingMask & 2);
    state.castling.bK = !!(undo.oldCastlingMask & 4);
    state.castling.bQ = !!(undo.oldCastlingMask & 8);
    state.ep = undo.oldEp;
    state.halfmove = undo.oldHalfmove;
    state.fullmove = undo.oldFullmove;
    state.turn = undo.oldTurn;
    state.h1 = undo.oldH1;
    state.h2 = undo.oldH2;
  }

  function isMoveLegalAfterMake(state, moverColor, move) {
    if (state.variantId === 'atomic') {
      const ownKings = findRoyals(state, moverColor);
      if (ownKings.length === 0) return false; // Own king exploded!
      const enemyKings = findRoyals(state, moverColor === 'w' ? 'b' : 'w');
      if (enemyKings.length === 0) return true; // Enemy king exploded -> legal instant win!
      return !isInCheck(state, moverColor);
    }

    if (move.citadelDraw) return true;
    return !isInCheck(state, moverColor);
  }

  function generateLegalMoves(state, colorOverride) {
    const color = colorOverride || state.turn;
    const savedTurn = state.turn;
    state.turn = color;
    const pseudo = generatePseudoMoves(state, color);
    const legal = [];
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const undo = makeSearchMove(state, m);
      if (isMoveLegalAfterMake(state, color, m)) {
        legal.push(m);
      }
      unmakeSearchMove(state, undo);
    }
    state.turn = savedTurn;
    return legal;
  }

  function generateLegalTacticalMoves(state) {
    const color = state.turn;
    const pseudo = generatePseudoMoves(state, color);
    const legal = [];
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      if (!m.capture && !m.promo) continue;
      const undo = makeSearchMove(state, m);
      if (isMoveLegalAfterMake(state, color, m)) {
        legal.push(m);
      }
      unmakeSearchMove(state, undo);
    }
    return legal;
  }

  function squareName(state, x, y) {
    if (state.variantId === 'tamerlane') {
      if (x === 11 && y === 8) return 'Cit-W';
      if (x === -1 && y === 1) return 'Cit-B';
    }
    const file = String.fromCharCode(97 + x);
    const rank = state.rows - y;
    return file + rank;
  }

  function formatMoveNotation(stateBefore, move) {
    const p = getPiece(stateBefore, move.fromX, move.fromY);
    if (!p) return '???';
    if (move.castle === 'K') return 'O-O';
    if (move.castle === 'Q') return 'O-O-O';
    if (move.citadelDraw) return 'K→Citadel (Draw)';
    const fromSq = squareName(stateBefore, move.fromX, move.fromY);
    const toSq = squareName(stateBefore, move.toX, move.toY);
    const sep = move.capture ? '×' : '→';
    const prefix = (p.kind === 'P' || p.kind === 'O') ? '' : p.kind;
    const promo = move.promo ? '=' + move.promo : '';
    return prefix + fromSq + sep + toSq + promo;
  }

  function isInsufficientMaterial(state) {
    if (state.variantId === 'tamerlane' || state.variantId === 'koth' || state.variantId === 'atomic') {
      return false;
    }
    const minors = [];
    for (let i = 0; i < state.board.length; i++) {
      const p = state.board[i];
      if (!p || p.kind === 'K') continue;
      if (p.kind === 'B' || p.kind === 'N') {
        minors.push(p);
      } else {
        return false;
      }
    }
    return minors.length <= 1;
  }

  function isKingOnHill(state, color) {
    if (state.variantId !== 'koth') return false;
    const royals = findRoyals(state, color);
    if (royals.length === 0) return false;
    const r = royals[0];
    return (r.x === 3 || r.x === 4) && (r.y === 3 || r.y === 4);
  }

  function applyMove(state, move) {
    const next = cloneState(state);
    const moverColor = next.turn;
    const mover = getPiece(next, move.fromX, move.fromY);
    const san = formatMoveNotation(next, move);
    const undo = makeSearchMove(next, move);

    if (undo.capturedPiece) {
      if (moverColor === 'w') next.capturedByW.push(undo.capturedPiece);
      else next.capturedByB.push(undo.capturedPiece);
      if (next.variantId === 'atomic' && mover) {
        if (moverColor === 'w') next.capturedByB.push(mover);
        else next.capturedByW.push(mover);
      }
    }
    if (undo.explodedPieces && undo.explodedPieces.length > 0) {
      for (let i = 0; i < undo.explodedPieces.length; i++) {
        const ep = undo.explodedPieces[i];
        if (ep.color === 'b') next.capturedByW.push(ep);
        else next.capturedByB.push(ep);
      }
    }

    const key = posKey(next);
    next.repCounts[key] = (next.repCounts[key] || 0) + 1;

    next.lastMove = Object.assign({}, move, {
      san: san,
      color: moverColor,
      pieceKind: mover ? mover.kind : '?',
      exploded: next.variantId === 'atomic' && !!undo.capturedPiece
    });
    next.history.push(next.lastMove);

    // Evaluate game-ending conditions
    const enemy = moverColor === 'w' ? 'b' : 'w';
    if (move.citadelDraw) {
      next.gameOver = {
        winner: 'draw',
        reason: 'Citadel Sanctuary! King entered the opponent’s Citadel for an honorable draw.'
      };
      return next;
    }

    if (next.variantId === 'atomic') {
      const enemyRoyals = findRoyals(next, enemy);
      if (enemyRoyals.length === 0) {
        next.gameOver = {
          winner: moverColor,
          reason: 'Atomic Explosion! The enemy King was vaporized!'
        };
        return next;
      }
    }

    if (next.variantId === 'koth' && isKingOnHill(next, moverColor)) {
      next.gameOver = {
        winner: moverColor,
        reason: 'King of the Hill! Your monarch claimed the center summit!'
      };
      return next;
    }

    const oppMoves = generateLegalMoves(next, enemy);
    if (oppMoves.length === 0) {
      const inChk = isInCheck(next, enemy);
      if (next.variantId === 'tamerlane') {
        next.gameOver = {
          winner: moverColor,
          reason: inChk ? 'Checkmate in Tamerlane Chess!' : 'Stalemate! (In Tamerlane Chess, stalemating the opponent wins!)'
        };
      } else if (inChk) {
        next.gameOver = {
          winner: moverColor,
          reason: 'Checkmate!'
        };
      } else {
        next.gameOver = {
          winner: 'draw',
          reason: 'Stalemate — no legal moves available.'
        };
      }
      return next;
    }

    if (next.halfmove >= 100) {
      next.gameOver = { winner: 'draw', reason: '50-move draw rule.' };
    } else if (next.repCounts[key] >= 3) {
      next.gameOver = { winner: 'draw', reason: 'Threefold repetition draw.' };
    } else if (isInsufficientMaterial(next)) {
      next.gameOver = { winner: 'draw', reason: 'Draw by insufficient material.' };
    }

    return next;
  }

  CC.ChessEngine = {
    ORTHO_DIRS: ORTHO_DIRS,
    DIAG_DIRS: DIAG_DIRS,
    ALL_DIRS: ALL_DIRS,
    KNIGHT_DIRS: KNIGHT_DIRS,
    CAMEL_DIRS: CAMEL_DIRS,
    createInitialState: createInitialState,
    cloneState: cloneState,
    idxOf: idxOf,
    isMainSquare: isMainSquare,
    isCitadelSquare: isCitadelSquare,
    citadelOwner: citadelOwner,
    getPiece: getPiece,
    findRoyals: findRoyals,
    isSquareAttacked: isSquareAttacked,
    isInCheck: isInCheck,
    generatePseudoMoves: generatePseudoMoves,
    generateLegalMoves: generateLegalMoves,
    generateLegalTacticalMoves: generateLegalTacticalMoves,
    makeSearchMove: makeSearchMove,
    unmakeSearchMove: unmakeSearchMove,
    isMoveLegalAfterMake: isMoveLegalAfterMake,
    applyMove: applyMove,
    posKey: posKey,
    recomputeHash: recomputeHash,
    squareName: squareName,
    isKingOnHill: isKingOnHill,
    isTargetCapturable: isTargetCapturable
  };
})(window);
