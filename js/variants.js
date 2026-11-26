(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  const PIECE_INFO = {
    K: {
      name: 'King (Shah)',
      desc: 'Moves 1 square in any direction. Must stay out of check. Castles where allowed.',
      diagram: {
        moves: [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],
        captures: [],
        jumps: []
      }
    },
    Q: {
      name: 'Queen',
      desc: 'Slides any number of unobstructed squares orthogonally or diagonally.',
      diagram: {
        moves: [[-2,-2],[-1,-1],[1,1],[2,2],[-2,2],[-1,1],[1,-1],[2,-2],[0,-2],[0,-1],[0,1],[0,2],[-2,0],[-1,0],[1,0],[2,0]],
        captures: [],
        jumps: []
      }
    },
    R: {
      name: 'Rook (Rukh)',
      desc: 'Slides any number of unobstructed squares horizontally or vertically.',
      diagram: {
        moves: [[0,-2],[0,-1],[0,1],[0,2],[-2,0],[-1,0],[1,0],[2,0]],
        captures: [],
        jumps: []
      }
    },
    B: {
      name: 'Bishop',
      desc: 'Slides any number of unobstructed squares diagonally.',
      diagram: {
        moves: [[-2,-2],[-1,-1],[1,1],[2,2],[-2,2],[-1,1],[1,-1],[2,-2]],
        captures: [],
        jumps: []
      }
    },
    N: {
      name: 'Knight (Faras)',
      desc: 'Leaps in an L-shape (2×1), jumping cleanly over any intervening pieces.',
      diagram: {
        moves: [],
        captures: [],
        jumps: [[-1,-2],[1,-2],[-2,-1],[2,-1],[-2,1],[2,1],[-1,2],[1,2]]
      }
    },
    P: {
      name: 'Pawn',
      desc: 'Moves straight forward 1 (or 2 from start in modern variants) and captures 1 square diagonally forward.',
      diagram: {
        moves: [[0,-1],[0,-2]],
        captures: [[-1,-1],[1,-1]],
        jumps: []
      }
    },
    A: {
      name: 'Archbishop',
      desc: 'Fairy compound of Bishop + Knight! Slides diagonally OR leaps in an L-shape.',
      diagram: {
        moves: [[-2,-2],[-1,-1],[1,1],[2,2],[-2,2],[-1,1],[1,-1],[2,-2]],
        captures: [],
        jumps: [[-1,-2],[1,-2],[-2,-1],[2,-1],[-2,1],[2,1],[-1,2],[1,2]]
      }
    },
    C: {
      name: 'Chancellor',
      desc: 'Fairy compound of Rook + Knight! Slides orthogonally OR leaps in an L-shape.',
      diagram: {
        moves: [[0,-2],[0,-1],[0,1],[0,2],[-2,0],[-1,0],[1,0],[2,0]],
        captures: [],
        jumps: [[-1,-2],[1,-2],[-2,-1],[2,-1],[-2,1],[2,1],[-1,2],[1,2]]
      }
    },
    M: {
      name: 'Amazon',
      desc: 'Mighty Fairy Royal-killer! Combines Queen + Knight into one super-piece.',
      diagram: {
        moves: [[-2,-2],[-1,-1],[1,1],[2,2],[-2,2],[-1,1],[1,-1],[2,-2],[0,-2],[0,-1],[0,1],[0,2],[-2,0],[-1,0],[1,0],[2,0]],
        captures: [],
        jumps: [[-1,-2],[1,-2],[-2,-1],[2,-1],[-2,1],[2,1],[-1,2],[1,2]]
      }
    },
    G: {
      name: 'Grasshopper',
      desc: 'Slides along any Queen line until hitting exactly ONE piece (the hurdle), and lands on the square immediately beyond it!',
      diagram: {
        moves: [],
        captures: [],
        jumps: [[0,-2],[2,-2],[2,0],[2,2],[0,2],[-2,2],[-2,0],[-2,-2]]
      }
    },
    Y: {
      name: 'Nightrider',
      desc: 'Slides any number of consecutive Knight leaps in the same direction until blocked or capturing!',
      diagram: {
        moves: [],
        captures: [],
        jumps: [[-1,-2],[1,-2],[-2,-1],[2,-1],[-2,1],[2,1],[-1,2],[1,2]]
      }
    },
    O: {
      name: 'Berolina Pawn',
      desc: 'Inverse Pawn! Moves diagonally forward (1 or 2 from start) and captures 1 square straight forward!',
      diagram: {
        moves: [[-1,-1],[1,-1],[-2,-2],[2,-2]],
        captures: [[0,-1]],
        jumps: []
      }
    },
    V: {
      name: 'Vizier (Wazir)',
      desc: 'Tamerlane piece: Steps 1 square orthogonally (up, down, left, or right).',
      diagram: {
        moves: [[0,-1],[0,1],[-1,0],[1,0]],
        captures: [],
        jumps: []
      }
    },
    F: {
      name: 'General (Ferz)',
      desc: 'Tamerlane piece: Steps 1 square diagonally in any direction.',
      diagram: {
        moves: [[-1,-1],[1,-1],[-1,1],[1,1]],
        captures: [],
        jumps: []
      }
    },
    D: {
      name: 'War Engine (Dabbaba)',
      shortLabel: 'War Engine',
      desc: 'Tamerlane leaper: Jumps exactly 2 squares orthogonally, leaping over any piece in between.',
      diagram: {
        moves: [],
        captures: [],
        jumps: [[0,-2],[0,2],[-2,0],[2,0]]
      }
    },
    E: {
      name: 'Elephant (Alfil)',
      desc: 'Tamerlane leaper: Jumps exactly 2 squares diagonally, leaping over the middle square.',
      diagram: {
        moves: [],
        captures: [],
        jumps: [[-2,-2],[2,-2],[-2,2],[2,2]]
      }
    },
    L: {
      name: 'Camel',
      desc: 'Tamerlane long leaper: Jumps (3,1) in an elongated L-shape, jumping over intervening pieces.',
      diagram: {
        moves: [],
        captures: [],
        jumps: [[-1,-2],[1,-2],[-2,-1],[2,-1]]
      }
    },
    Z: {
      name: 'Giraffe (Zurafa)',
      desc: 'Steps 1 square diagonally, then slides AT LEAST 3 squares straight orthogonally outward (cannot jump!).',
      diagram: {
        moves: [[1,-2],[-1,-2],[2,-1],[2,1],[-2,-1],[-2,1],[1,2],[-1,2]],
        captures: [],
        jumps: []
      }
    },
    T: {
      name: 'Picket (Scout)',
      desc: 'Slides diagonally like a Bishop, EXCEPT it must travel at least 2 squares per move.',
      diagram: {
        moves: [[-2,-2],[2,-2],[-2,2],[2,2]],
        captures: [],
        jumps: []
      }
    },
    S: {
      name: 'Prince / Adv. King',
      shortLabel: 'Prince',
      desc: 'Promoted royal piece moving 1 square in any direction. Adv. King may even enter your own Citadel!',
      diagram: {
        moves: [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],
        captures: [],
        jumps: []
      }
    },
    A_E: {
      name: 'Arimaa Elephant (Rank 6)',
      shortLabel: 'Elephant (6)',
      desc: 'Strongest animal! Cannot be frozen. Can push or pull any weaker enemy (Camel through Rabbit).',
      diagram: { moves: [[0,-1],[0,1],[-1,0],[1,0]], captures: [], jumps: [] }
    },
    A_M: {
      name: 'Arimaa Camel (Rank 5)',
      shortLabel: 'Camel (5)',
      desc: 'Steps 1 square orthogonally. Stronger than Horse, Dog, Cat, Rabbit; only Elephant can freeze/push/pull it.',
      diagram: { moves: [[0,-1],[0,1],[-1,0],[1,0]], captures: [], jumps: [] }
    },
    A_H: {
      name: 'Arimaa Horse (Rank 4)',
      shortLabel: 'Horse (4)',
      desc: 'Steps 1 square orthogonally. Stronger than Dog, Cat, Rabbit.',
      diagram: { moves: [[0,-1],[0,1],[-1,0],[1,0]], captures: [], jumps: [] }
    },
    A_D: {
      name: 'Arimaa Dog (Rank 3)',
      shortLabel: 'Dog (3)',
      desc: 'Steps 1 square orthogonally. Stronger than Cat and Rabbit.',
      diagram: { moves: [[0,-1],[0,1],[-1,0],[1,0]], captures: [], jumps: [] }
    },
    A_C: {
      name: 'Arimaa Cat (Rank 2)',
      shortLabel: 'Cat (2)',
      desc: 'Steps 1 square orthogonally. Stronger than Rabbit.',
      diagram: { moves: [[0,-1],[0,1],[-1,0],[1,0]], captures: [], jumps: [] }
    },
    A_R: {
      name: 'Arimaa Rabbit (Rank 1)',
      shortLabel: 'Rabbit (1)',
      desc: 'Moves 1 square forward, left, or right (NEVER backward!). Reach the opposite rank to win!',
      diagram: { moves: [[0,-1],[-1,0],[1,0]], captures: [], jumps: [] }
    }
  };

  const VARIANTS = [
    {
      id: 'classic',
      name: 'Standard Chess',
      shortName: 'Classic',
      icon: '♟',
      tag: '8×8 • FIDE',
      cols: 8,
      rows: 8,
      engine: 'chess',
      summary: 'Traditional chess with castling, en passant, and pawn promotion.',
      rules: [
        'Checkmate the opponent’s King to win.',
        'Pawns may advance 2 squares on their first move and capture en passant.',
        'Castle kingside or queenside when the path is clear and unattacked.'
      ],
      pieces: ['K', 'Q', 'R', 'B', 'N', 'P']
    },
    {
      id: 'peasants',
      name: "Peasant's Revolt",
      shortName: "Peasant's Revolt",
      icon: '⚔',
      tag: '8×8 • Asymmetric',
      cols: 8,
      rows: 8,
      engine: 'chess',
      summary: 'R.L. Frey’s iconic uprising: 8 nimble Peasants & King vs. 4 noble Knights, 1 squire Pawn, and King!',
      rules: [
        'White starts with a King on d1 and 8 Pawns on rank 2.',
        'Black defends with 4 Knights (b8, c8, f8, g8), a Pawn on d7, and a King on d8.',
        'Standard chess moves, en passant, and promotions apply (no castling).'
      ],
      pieces: ['K', 'P', 'N', 'Q']
    },
    {
      id: 'capablanca',
      name: 'Capablanca Chess',
      shortName: 'Capablanca 10×8',
      icon: '🏰',
      tag: '10×8 • Fairy',
      cols: 10,
      rows: 8,
      engine: 'chess',
      summary: 'World Champion José Capablanca’s expanded 10×8 board featuring two powerful compound fairy pieces!',
      rules: [
        'Adds the Archbishop (Bishop + Knight) on c1/c8 and Chancellor (Rook + Knight) on h1/h8.',
        'King castles by moving 3 squares toward a Rook (f1→i1 or f1→c1).',
        'Pawns may promote to Queen, Chancellor, Archbishop, Rook, Bishop, or Knight.'
      ],
      pieces: ['K', 'Q', 'C', 'A', 'R', 'B', 'N', 'P']
    },
    {
      id: 'fairy_menagerie',
      name: 'Fairy Menagerie',
      shortName: 'Fairy Menagerie',
      icon: '🦗',
      tag: '8×8 • Exotic Fairy',
      cols: 8,
      rows: 8,
      engine: 'chess',
      summary: 'A wild fairy wonderland packed with Amazons, Nightriders, Grasshoppers, and Berolina Pawns!',
      rules: [
        'Back rank: Rook, Nightrider, Grasshopper, Amazon, King, Grasshopper, Nightrider, Rook.',
        'Front rank uses Berolina Pawns: step diagonally forward, capture straight forward!',
        'Grasshoppers must hop over exactly 1 piece along any Queen ray to land right behind it.'
      ],
      pieces: ['K', 'M', 'Y', 'G', 'R', 'O']
    },
    {
      id: 'tamerlane',
      name: 'Tamerlane Chess',
      shortName: 'Tamerlane 11×10',
      icon: '🐫',
      tag: '11×10 + Citadels',
      cols: 11,
      rows: 10,
      engine: 'chess',
      summary: '14th-century Timurid Grand Chess on an 11×10 board with 2 protruding Citadels and specialized Pawns!',
      rules: [
        'Pawns move 1 square straight (no double-step) and each promotes strictly to its named piece!',
        'Both Checkmate AND Stalemate win! Baring the King does NOT win—the King can still run to a Citadel.',
        'Move your King into the opponent’s protruding Citadel to force an immediate Draw! (Only an Adv. King may enter your own Citadel.)',
        'Pawn of Pawns freezes on its 1st arrival (until it can fork/trap an enemy), jumps home on 2nd, and becomes an Adv. King on 3rd!'
      ],
      pieces: ['K', 'Z', 'L', 'D', 'E', 'T', 'V', 'F', 'R', 'N', 'S', 'P']
    },
    {
      id: 'arimaa',
      name: 'Arimaa',
      shortName: 'Arimaa',
      icon: '🐘',
      tag: '8×8 • 4-Step Animal',
      cols: 8,
      rows: 8,
      engine: 'arimaa',
      summary: 'Deep tactical battle of 6 ranked animals: Elephant(6) > Camel(5) > Horse(4) > Dog(3) > Cat(2) > Rabbit(1).',
      rules: [
        'Take 1 to 4 orthogonal steps per turn (you must make a net board change and avoid 3-fold repetition).',
        'Stronger adjacent enemies FREEZE weaker unguarded pieces, and can PUSH or PULL them (2 steps).',
        '4 Trap Squares (c3, f3, c6, f6): any piece standing there with NO adjacent friendly buddy is immediately captured!',
        'Win by ending a turn with a Rabbit on the far rank, eliminating all enemy Rabbits, or leaving your rival with no legal moves!'
      ],
      pieces: ['A_E', 'A_M', 'A_H', 'A_D', 'A_C', 'A_R']
    },
    {
      id: 'koth',
      name: 'King of the Hill',
      shortName: 'King of the Hill',
      icon: '⛰',
      tag: '8×8 • Race',
      cols: 8,
      rows: 8,
      engine: 'chess',
      summary: 'Standard chess rules with an exciting second win condition: march your King to the center summit!',
      rules: [
        'Win by Checkmate OR by moving your King onto any of the 4 highlighted center Hill squares (d4, e4, d5, e5)!',
        'Standard chess movement, castling, en passant, and check legality apply—you cannot step into check, even onto a Hill square.'
      ],
      pieces: ['K', 'Q', 'R', 'B', 'N', 'P']
    },
    {
      id: 'atomic',
      name: 'Atomic Chess',
      shortName: 'Atomic Boom',
      icon: '💥',
      tag: '8×8 • Explosive',
      cols: 8,
      rows: 8,
      engine: 'chess',
      summary: 'Every capture triggers a 3×3 blast that vaporizes both combatants and all non-Pawn neighbors!',
      rules: [
        'Captures destroy both pieces AND every non-Pawn piece in the surrounding 8 squares.',
        'Kings can never capture and may not self-explode—so adjacent Kings do NOT check each other!',
        'Exploding the enemy King (without blasting your own) wins immediately, even if you were in check!'
      ],
      pieces: ['K', 'Q', 'R', 'B', 'N', 'P']
    },
    {
      id: 'chess960',
      name: 'Chess960 (Fischer Random)',
      shortName: 'Chess960',
      icon: '🎲',
      tag: '8×8 • Random 960',
      cols: 8,
      rows: 8,
      engine: 'chess',
      summary: 'Shuffles the back rank into one of 960 symmetrical starting layouts so creativity beats memorization!',
      rules: [
        'Bishops always start on opposite square colors; the King starts somewhere between the two Rooks.',
        'Castling works from any 960 layout: King ends on c1/g1 (c8/g8) and Rook ends on d1/f1 (d8/f8).',
        'Click the King’s castling target square OR click the target Rook directly to castle!'
      ],
      pieces: ['K', 'Q', 'R', 'B', 'N', 'P']
    }
  ];

  function getVariant(id) {
    return VARIANTS.find(function (v) { return v.id === id; }) || VARIANTS[0];
  }

  function generateChess960Rank() {
    const arr = new Array(8).fill(null);
    const evenCols = [0, 2, 4, 6];
    const oddCols = [1, 3, 5, 7];
    arr[evenCols[Math.floor(Math.random() * 4)]] = 'B';
    arr[oddCols[Math.floor(Math.random() * 4)]] = 'B';

    const empties1 = [];
    for (let i = 0; i < 8; i++) if (!arr[i]) empties1.push(i);
    const qIdx = empties1[Math.floor(Math.random() * empties1.length)];
    arr[qIdx] = 'Q';

    const empties2 = [];
    for (let i = 0; i < 8; i++) if (!arr[i]) empties2.push(i);
    const n1Pick = Math.floor(Math.random() * empties2.length);
    arr[empties2[n1Pick]] = 'N';
    empties2.splice(n1Pick, 1);
    const n2Pick = Math.floor(Math.random() * empties2.length);
    arr[empties2[n2Pick]] = 'N';

    const lastThree = [];
    for (let i = 0; i < 8; i++) if (!arr[i]) lastThree.push(i);
    arr[lastThree[0]] = 'R';
    arr[lastThree[1]] = 'K';
    arr[lastThree[2]] = 'R';
    return arr;
  }

  CC.PIECE_INFO = PIECE_INFO;
  CC.VARIANTS = VARIANTS;
  CC.getVariant = getVariant;
  CC.generateChess960Rank = generateChess960Rank;
})(window);
