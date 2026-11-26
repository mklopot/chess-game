(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  // Convert algebraic coordinate like "e4" -> { x: 4, y: 4 } on an 8x8 board
  function parseSq(sq) {
    const x = sq.charCodeAt(0) - 97;
    const rank = parseInt(sq.slice(1), 10);
    const y = 8 - rank;
    return { x: x, y: y };
  }

  /**
   * 5-Level Checkmate Mastery Progression.
   * Each level requires:
   *   - Step 1: Guided run (next move arrow shown)
   *   - Steps 2, 3, 4: Three unguided solo runs (no next-move arrow)
   * before advancing to the next level, all under strict 50-move enforcement.
   */
  const ENDGAME_CATEGORIES = [
    {
      id: 'linear_mate',
      levelNum: 1,
      name: 'Level 1: Linear Mate',
      shortName: '1. Linear Mate',
      icon: '♜',
      description: 'Use two Rooks in a ladder/lawnmower alternating ranks or files to drive Pippin to the edge and checkmate within 50 moves.',
      drills: [
        {
          id: 'linear_1_guided',
          level: 1,
          stageLabel: 'Guided',
          showNextMove: true,
          difficulty: 'Guided',
          title: 'Two-Rook Ladder',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Ke1', 'Ra1', 'Rh1'],
          black: ['Ke5'],
          hint: 'Follow the ladder rhythm: cut off a rank with one Rook, check on the next rank with the other, and swing away if Pippin approaches a Rook.'
        },
        {
          id: 'linear_2_solo1',
          level: 2,
          stageLabel: 'Solo 1',
          showNextMove: false,
          difficulty: 'Solo 1/3',
          title: 'Two-Rook Ladder (Test 1 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Ke1', 'Ra1', 'Rh1'],
          black: ['Kd4'],
          hint: 'No move arrows this time! Alternate Rook checks along ranks or files to push Black straight to the board edge.'
        },
        {
          id: 'linear_3_solo2',
          level: 3,
          stageLabel: 'Solo 2',
          showNextMove: false,
          difficulty: 'Solo 2/3',
          title: 'Offset Rooks (Test 2 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kc2', 'Ra1', 'Rg1'],
          black: ['Ke6'],
          hint: 'Keep your Rooks connected on neighboring ranks/files—if Black’s King attacks a Rook, slide it cleanly to the opposite edge.'
        },
        {
          id: 'linear_4_solo3',
          level: 4,
          stageLabel: 'Solo 3',
          showNextMove: false,
          difficulty: 'Solo 3/3',
          title: 'Active King (Test 3 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kf1', 'Rb1', 'Rh2'],
          black: ['Kd5'],
          hint: 'Complete your third solo Linear Mate within 50 moves to unlock Level 2: Queen Mate!'
        }
      ]
    },
    {
      id: 'queen_mate',
      levelNum: 2,
      name: 'Level 2: Queen Mate',
      shortName: '2. Queen Mate',
      icon: '♛',
      description: 'Use the boxing method (Queen a knight’s distance from the enemy King) plus your King to mate cleanly without stalemate.',
      drills: [
        {
          id: 'queen_1_guided',
          level: 1,
          stageLabel: 'Guided',
          showNextMove: true,
          difficulty: 'Guided',
          title: 'Queen Box',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Ke4', 'Qb2'],
          black: ['Kd6'],
          hint: 'Shrink the box around Black’s King without checking needlessly, bring your King up, and always leave Black at least 1 square until mate.'
        },
        {
          id: 'queen_2_solo1',
          level: 2,
          stageLabel: 'Solo 1',
          showNextMove: false,
          difficulty: 'Solo 1/3',
          title: 'Open Board (Test 1 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kc2', 'Qa1'],
          black: ['Kf5'],
          hint: 'Cut off ranks and files cleanly to force Black toward an edge, then walk your King in for the finish.'
        },
        {
          id: 'queen_3_solo2',
          level: 3,
          stageLabel: 'Solo 2',
          showNextMove: false,
          difficulty: 'Solo 2/3',
          title: 'Corner Climb (Test 2 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Ka1', 'Qh1'],
          black: ['Kd4'],
          hint: 'Watch for accidental stalemate once Black reaches a corner—never trap Black with zero moves unless delivering checkmate!'
        },
        {
          id: 'queen_4_solo3',
          level: 4,
          stageLabel: 'Solo 3',
          showNextMove: false,
          difficulty: 'Solo 3/3',
          title: 'Diagonal Trap (Test 3 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kg2', 'Qh2'],
          black: ['Kc5'],
          hint: 'Finish your third solo Queen Mate inside 50 moves to advance to Level 3: Rook Mate!'
        }
      ]
    },
    {
      id: 'rook_mate',
      levelNum: 3,
      name: 'Level 3: Rook Mate',
      shortName: '3. Rook Mate',
      icon: '🏰',
      description: 'Combine Rook cut-offs with King opposition and waiting tempi to drive Pippin to the edge and checkmate within 50 moves.',
      drills: [
        {
          id: 'rook_1_guided',
          level: 1,
          stageLabel: 'Guided',
          showNextMove: true,
          difficulty: 'Guided',
          title: 'Rook Box & Opposition',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kd3', 'Ra2'],
          black: ['Kd5'],
          hint: 'Use your Rook to slice off ranks/files, bring your King into opposition facing Black’s King, and check with the Rook!'
        },
        {
          id: 'rook_2_solo1',
          level: 2,
          stageLabel: 'Solo 1',
          showNextMove: false,
          difficulty: 'Solo 1/3',
          title: 'Center Cut (Test 1 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kc2', 'Rh1'],
          black: ['Ke5'],
          hint: 'Avoid pointless Rook checks—cut off lines first, walk your King closer, and use a waiting Rook move to seize opposition.'
        },
        {
          id: 'rook_3_solo2',
          level: 3,
          stageLabel: 'Solo 2',
          showNextMove: false,
          difficulty: 'Solo 2/3',
          title: 'Wing Transfer (Test 2 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kb1', 'Rg2'],
          black: ['Kd4'],
          hint: 'Notice how moving your Rook 1 square along the cutoff line forces Black into opposition on your terms!'
        },
        {
          id: 'rook_4_solo3',
          level: 4,
          stageLabel: 'Solo 3',
          showNextMove: false,
          difficulty: 'Solo 3/3',
          title: 'Full Board Rook Mate (Test 3 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Ka1', 'Rh1'],
          black: ['Ke4'],
          hint: 'Solve this third solo Rook Mate within 50 moves to move up to Level 4: Two Bishops Mate!'
        }
      ]
    },
    {
      id: 'two_bishops_mate',
      levelNum: 4,
      name: 'Level 4: Two Bishops Mate',
      shortName: '4. Two Bishops',
      icon: '♗',
      description: 'Keep both Bishops side-by-side slicing adjacent diagonals while your King leads to drive Pippin into a corner within 50 moves.',
      drills: [
        {
          id: 'bishops_1_guided',
          level: 1,
          stageLabel: 'Guided',
          showNextMove: true,
          difficulty: 'Guided',
          title: 'Diagonal Scissors',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kc3', 'Bd3', 'Be3'],
          black: ['Ke6'],
          hint: 'Keep your light and dark Bishops side-by-side forming an impenetrable diagonal barrier while your King advances to push Black backward.'
        },
        {
          id: 'bishops_2_solo1',
          level: 2,
          stageLabel: 'Solo 1',
          showNextMove: false,
          difficulty: 'Solo 1/3',
          title: 'Central Drive (Test 1 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kd2', 'Bc1', 'Bf1'],
          black: ['Kd5'],
          hint: 'Bring both Bishops and your King toward the center first, then tighten the diagonal net toward any corner.'
        },
        {
          id: 'bishops_3_solo2',
          level: 3,
          stageLabel: 'Solo 2',
          showNextMove: false,
          difficulty: 'Solo 2/3',
          title: 'Twin Barrier (Test 2 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kb2', 'Bd2', 'Bf3'],
          black: ['Ke5'],
          hint: 'Once Black reaches an edge, use your King to take away escape squares toward the middle and mate with the corner Bishop!'
        },
        {
          id: 'bishops_4_solo3',
          level: 4,
          stageLabel: 'Solo 3',
          showNextMove: false,
          difficulty: 'Solo 3/3',
          title: 'Full Board Bishops (Test 3 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Ka1', 'Bc2', 'Bd2'],
          black: ['Ke6'],
          hint: 'Pass your third solo Two Bishops checkmate under 50 moves to reach the final challenge: Level 5!'
        }
      ]
    },
    {
      id: 'bishop_knight_mate',
      levelNum: 5,
      name: 'Level 5: Bishop & Knight Mate',
      shortName: '5. Bishop & Knight',
      icon: '♞',
      description: 'The ultimate basic checkmate! Herd Pippin into a corner matching your Bishop’s color and checkmate within the 50-move limit.',
      drills: [
        {
          id: 'kbn_1_guided',
          level: 1,
          stageLabel: 'Guided',
          showNextMove: true,
          difficulty: 'Guided',
          title: 'Edge Transfer & W-Net',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kf6', 'Be5', 'Nd5'],
          black: ['Ke8'],
          hint: 'Your Bishop controls dark squares—keep Black trapped on the back rank and herd the King toward the dark corner h8 (or a1)!'
        },
        {
          id: 'kbn_2_solo1',
          level: 2,
          stageLabel: 'Solo 1',
          showNextMove: false,
          difficulty: 'Solo 1/3',
          title: 'Open Board (Test 1 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kd4', 'Be3', 'Nd3'],
          black: ['Ke6'],
          hint: 'Push Black to any edge first with King + minor pieces working together, then use the W-maneuver to reach a1 or h8 (dark corners!).'
        },
        {
          id: 'kbn_3_solo2',
          level: 3,
          stageLabel: 'Solo 2',
          showNextMove: false,
          difficulty: 'Solo 2/3',
          title: 'Wrong Corner W-Maneuver (Test 2 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kd6', 'Be5', 'Nc5'],
          black: ['Ka8'],
          hint: 'Pippin is hiding in the light corner a8 (wrong color!). Trace the Knight along the W-path to drive Black across to dark corner h8!'
        },
        {
          id: 'kbn_4_solo3',
          level: 4,
          stageLabel: 'Solo 3',
          showNextMove: false,
          difficulty: 'Solo 3/3',
          title: 'Grand Finale (Test 3 of 3)',
          goalType: 'checkmate',
          goalLabel: 'Checkmate ≤ 50 Moves',
          white: ['Kc3', 'Be3', 'Nc4'],
          black: ['Ke6'],
          hint: 'Deliver your third solo Bishop & Knight checkmate inside 50 moves to master all five classic endgame checkmates!'
        }
      ]
    }
  ];

  function getCategory(catId) {
    return ENDGAME_CATEGORIES.find(function (c) { return c.id === catId; }) || ENDGAME_CATEGORIES[0];
  }

  function getDrill(catId, drillId) {
    const cat = getCategory(catId);
    if (!drillId) return cat.drills[0];
    return cat.drills.find(function (d) { return d.id === drillId; }) || cat.drills[0];
  }

  function createEndgameState(puzzle) {
    const st = CC.ChessEngine.createInitialState('classic');
    st.board.fill(null);
    st.castling = { wK: false, wQ: false, bK: false, bQ: false };
    st.allowCastling = false;
    st.pawnDoublePush = true;
    st.ep = null;
    st.halfmove = 0;
    st.fullmove = 1;
    st.history = [];
    st.capturedByW = [];
    st.capturedByB = [];
    st.gameOver = null;
    st.lastMove = null;
    st.turn = puzzle.turn || 'w';

    function putList(list, color) {
      for (let i = 0; i < list.length; i++) {
        const token = list[i];
        const kind = token[0];
        const sq = parseSq(token.slice(1));
        const isUnmovedPawn = kind === 'P' && ((color === 'w' && sq.y === 6) || (color === 'b' && sq.y === 1));
        st.board[sq.y * 8 + sq.x] = { color: color, kind: kind, moved: !isUnmovedPawn };
      }
    }

    putList(puzzle.white, 'w');
    putList(puzzle.black, 'b');

    if (CC.ChessEngine.recomputeHash) {
      CC.ChessEngine.recomputeHash(st);
    }
    st.repCounts = {};
    st.repCounts[CC.ChessEngine.posKey(st)] = 1;
    return st;
  }

  CC.ENDGAME_CATEGORIES = ENDGAME_CATEGORIES;
  CC.getEndgameCategory = getCategory;
  CC.getEndgameDrill = getDrill;
  CC.createEndgameState = createEndgameState;
  CC.parseEndgameSq = parseSq;
})(window);
