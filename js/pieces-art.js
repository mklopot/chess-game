(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  function paletteFor(color, isArimaa) {
    if (isArimaa) {
      if (color === 'w') {
        return {
          fill: '#f4c24d',
          fill2: '#ffe18b',
          stroke: '#5b3908',
          detail: '#7c4c0a',
          badgeBg: '#783f04',
          badgeFg: '#fff5d6'
        };
      }
      return {
        fill: '#cbd5e1',
        fill2: '#f1f5f9',
        stroke: '#253142',
        detail: '#475569',
        badgeBg: '#1e293b',
        badgeFg: '#f8fafc'
      };
    }

    if (color === 'w') {
      return {
        fill: '#fffaf0',
        fill2: '#eadcc6',
        stroke: '#251e19',
        detail: '#4a3d33',
        badgeBg: '#3a2d24',
        badgeFg: '#fff8ec'
      };
    }
    return {
      fill: '#33303d',
      fill2: '#555064',
      stroke: '#121017',
      detail: '#ece6da',
      badgeBg: '#f6efe3',
      badgeFg: '#211d29'
    };
  }

  function svgWrap(inner) {
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  function renderChessPieceSvg(piece) {
    if (!piece) return '';
    const isArimaa = piece.kind && piece.kind.startsWith('A_');
    const c = paletteFor(piece.color, isArimaa);
    const sw = 2.4;

    switch (piece.kind) {
      case 'K':
        return svgWrap(`
          <path d="M32 8v9M27.5 12.5h9" stroke="${c.stroke}" stroke-width="3" stroke-linecap="round"/>
          <path d="M18 46c-4-7-5-16 1-21 4-3 9-1 13 4 4-5 9-7 13-4 6 5 5 14 1 21H18z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M29 22c0-3 6-3 6 0v7h-6v-7z" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M23 36c3-3 15-3 18 0" stroke="${c.detail}" stroke-width="2" fill="none" stroke-linecap="round"/>
        `);

      case 'Q':
        return svgWrap(`
          <circle cx="14" cy="18" r="3" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
          <circle cx="23" cy="13" r="3" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
          <circle cx="32" cy="11" r="3.2" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
          <circle cx="41" cy="13" r="3" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
          <circle cx="50" cy="18" r="3" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
          <path d="M15 21l6 15 3-20 8 18 8-18 3 20 6-15-4 24H19L15 21z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <rect x="17" y="45" width="30" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="50" width="36" height="6" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'R':
        return svgWrap(`
          <path d="M17 13h7v6h5v-6h6v6h5v-6h7v12l-5 4v16H22V29l-5-4V13z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M22 29h20M22 42h20" stroke="${c.detail}" stroke-width="2"/>
          <rect x="16" y="45" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="50" width="36" height="6" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'B':
        return svgWrap(`
          <circle cx="32" cy="11" r="3.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M32 15c-9 6-13 15-10 24 2 4 4 6 4 6h12s2-2 4-6c3-9-1-18-10-24z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M27 28l10-6M32 23v11M27 28.5h10" stroke="${c.detail}" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="18" y="45" width="28" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="15" y="50" width="34" height="6" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'N':
        return svgWrap(`
          <path d="M21 47c1-8 5-13 9-16-4 1-8 1-11-2-2-2-2-6 1-9l6-6 2-5 6 4c7 1 13 7 15 16 1 6 0 12-3 18H21z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="28" cy="21" r="2.2" fill="${c.detail}"/>
          <path d="M40 19c4 5 5 12 3 21" stroke="${c.detail}" stroke-width="2" fill="none" stroke-linecap="round"/>
          <rect x="16" y="47" width="32" height="4.5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51.5" width="36" height="5.5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'P': {
        const promoBadge = piece.promoKind
          ? `<circle cx="48" cy="17" r="9.5" fill="${c.badgeBg}" stroke="${c.stroke}" stroke-width="1.5"/>
             <text x="48" y="21" text-anchor="middle" font-size="11" font-weight="800" fill="${c.badgeFg}" font-family="sans-serif">${piece.promoKind}</text>`
          : '';
        const stuckHalo = piece.stage === 1
          ? `<circle cx="32" cy="34" r="24" fill="none" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="4 3"/>`
          : '';
        return svgWrap(`
          ${stuckHalo}
          <circle cx="32" cy="20" r="8.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M24 29h16c-2 6 3 12 5 17H19c2-5 7-11 5-17z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <rect x="16" y="46" width="32" height="4.5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="50.5" width="36" height="5.5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          ${promoBadge}
        `);
      }

      case 'O': // Berolina Pawn
        return svgWrap(`
          <polygon points="32,11 41,20 32,29 23,20" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M23 30l-7-4M41 30l7-4" stroke="${c.stroke}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M24 30h16l5 16H19l5-16z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <rect x="15" y="46" width="34" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="13" y="51" width="38" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'A': // Archbishop (Bishop + Knight)
        return svgWrap(`
          <path d="M20 46c0-9 4-14 8-17l-7-3c-2-2-1-6 2-8l7-5 2-5 5 4c7 2 11 9 11 19 0 6-2 11-5 15H20z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M31 19l8-6M35 12v11" stroke="${c.detail}" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="27" cy="20" r="2" fill="${c.detail}"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'C': // Chancellor (Rook + Knight)
        return svgWrap(`
          <path d="M17 13h6v5h5v-5h6v5h5v-5h6v10l-3 4c5 4 7 11 5 19H19c1-7 4-12 8-15l-7-2c-3-1-3-5-1-8l-2-2V13z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="27" cy="24" r="2" fill="${c.detail}"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'M': // Amazon (Queen + Knight)
        return svgWrap(`
          <path d="M15 17l7 10 4-14 6 11 6-11 4 14 7-10-4 14c3 4 4 10 2 15H19c1-6 3-11 6-14l-6-2c-3-2-4-6-4-13z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="32" cy="10" r="3" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <circle cx="21" cy="13" r="2.3" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="1.8"/>
          <circle cx="43" cy="13" r="2.3" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="1.8"/>
          <circle cx="27" cy="29" r="2" fill="${c.detail}"/>
          <rect x="15" y="46" width="34" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="13" y="51" width="38" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'G': // Grasshopper
        return svgWrap(`
          <path d="M23 12c2 5 6 8 9 10M41 12c-2 5-6 8-9 10" stroke="${c.stroke}" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="32" cy="28" rx="9" ry="12" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M23 33l-9 9 6 4M41 33l9 9-6 4" stroke="${c.stroke}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="29" cy="23" r="2" fill="${c.detail}"/>
          <circle cx="35" cy="23" r="2" fill="${c.detail}"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'Y': // Nightrider (winged knight)
        return svgWrap(`
          <path d="M12 20c5-7 13-9 19-4l-4 6c-6-2-10-1-15-2z" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M21 47c1-8 5-13 9-16-4 1-8 1-11-2-2-2-2-6 1-9l7-6 3-5 6 4c8 1 13 8 15 17 1 6 0 12-3 17H21z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M40 16l11-4-5 9" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="29" cy="21" r="2.2" fill="${c.detail}"/>
          <rect x="16" y="47" width="32" height="4.5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51.5" width="36" height="5.5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      // Tamerlane specific pieces
      case 'V': // Vizier (Wazir - orthogonal)
        return svgWrap(`
          <path d="M27 11h10v9h9v10h-9v16H27V30h-9V20h9v-9z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="32" cy="25" r="3" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'F': // General (Ferz - diagonal)
        return svgWrap(`
          <polygon points="32,10 38,22 50,28 38,34 32,46 26,34 14,28 26,22" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="32" cy="28" r="4" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'D': // War Engine / Dabbaba
        return svgWrap(`
          <path d="M16 17h32v18l-4 7H20l-4-7V17z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M22 25h20M32 17v25" stroke="${c.detail}" stroke-width="2.2"/>
          <circle cx="22" cy="46" r="5" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <circle cx="42" cy="46" r="5" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'E': // Elephant (Alfil)
        return svgWrap(`
          <path d="M16 26c0-9 7-14 16-14s16 5 16 14c0 6-3 10-7 12v8H23v-8c-4-2-7-6-7-12z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M29 30c0 8-2 14-8 14" stroke="${c.stroke}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M20 32l-4 6M44 32l4 6" stroke="${c.fill2}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="26" cy="22" r="2" fill="${c.detail}"/>
          <circle cx="38" cy="22" r="2" fill="${c.detail}"/>
          <rect x="15" y="46" width="34" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="13" y="51" width="38" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'L': // Camel
        return svgWrap(`
          <path d="M15 46v-12c0-4 3-7 6-7 2 0 4 2 5 4 2-4 5-7 8-7 4 0 6 4 7 7l3-11c1-4 4-6 8-5l3 1-2 6h-4l-2 13v11H15z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="47" cy="18" r="1.8" fill="${c.detail}"/>
          <rect x="14" y="46" width="36" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="12" y="51" width="40" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'Z': // Giraffe
        return svgWrap(`
          <path d="M20 46V30c0-4 4-6 9-6l7-14h-3l2-4 5 2 3-3 2 4-4 4-4 17v16H20z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="26" cy="34" r="2.2" fill="${c.detail}"/>
          <circle cx="32" cy="30" r="2" fill="${c.detail}"/>
          <circle cx="34" cy="21" r="1.6" fill="${c.detail}"/>
          <rect x="15" y="46" width="34" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="13" y="51" width="38" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'T': // Picket / Scout
        return svgWrap(`
          <path d="M22 10v36" stroke="${c.stroke}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M24 12l24 8-24 10V12z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <path d="M28 19l10 2-10 4" stroke="${c.detail}" stroke-width="1.8" fill="none"/>
          <rect x="15" y="46" width="34" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="13" y="51" width="38" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      case 'S': // Prince / Adventitious King
        return svgWrap(`
          <path d="M18 22l7-10 7 8 7-8 7 10-3 24H21l-3-24z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
          <circle cx="32" cy="15" r="3" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <path d="M25 32l7-5 7 5-7 5-7-5z" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="1.8"/>
          <rect x="16" y="46" width="32" height="5" rx="2" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <rect x="14" y="51" width="36" height="5" rx="2.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
        `);

      // Arimaa pieces with rank badge
      case 'A_E': // Elephant (Rank 6)
        return svgWrap(`
          <circle cx="32" cy="34" r="21" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M13 24c-4 2-5 12 1 16 3 2 5-1 5-6" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <path d="M51 24c4 2 5 12-1 16-3 2-5-1-5-6" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <path d="M32 34c0 9-2 15-7 15" stroke="${c.stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M23 39l-4 5M41 39l4 5" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
          <circle cx="26" cy="27" r="2.4" fill="${c.detail}"/>
          <circle cx="38" cy="27" r="2.4" fill="${c.detail}"/>
          ${rankBadge(c, '6')}
        `);

      case 'A_M': // Camel (Rank 5)
        return svgWrap(`
          <circle cx="32" cy="34" r="21" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M16 44V31c0-4 3-7 6-7 2 0 4 2 5 4 2-4 5-7 8-7 3 0 5 3 6 6l3-10c1-3 4-4 7-3l1 5-4 1-2 12v12H16z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.1" stroke-linejoin="round"/>
          ${rankBadge(c, '5')}
        `);

      case 'A_H': // Horse (Rank 4)
        return svgWrap(`
          <circle cx="32" cy="34" r="21" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <path d="M21 47c1-7 4-11 8-14-3 1-7 0-9-2-2-2-1-6 2-8l6-5 2-5 5 4c6 1 11 7 12 15 1 5 0 10-2 15H21z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.1" stroke-linejoin="round"/>
          <circle cx="28" cy="24" r="2" fill="${c.detail}"/>
          ${rankBadge(c, '4')}
        `);

      case 'A_D': // Dog (Rank 3)
        return svgWrap(`
          <circle cx="32" cy="35" r="19" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <ellipse cx="16" cy="31" rx="5" ry="10" transform="rotate(14 16 31)" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <ellipse cx="48" cy="31" rx="5" ry="10" transform="rotate(-14 48 31)" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2"/>
          <circle cx="26" cy="31" r="2.5" fill="${c.detail}"/>
          <circle cx="38" cy="31" r="2.5" fill="${c.detail}"/>
          <ellipse cx="32" cy="38" rx="4" ry="2.8" fill="${c.detail}"/>
          <path d="M28 43c2 2 6 2 8 0" stroke="${c.detail}" stroke-width="2" fill="none" stroke-linecap="round"/>
          ${rankBadge(c, '3')}
        `);

      case 'A_C': // Cat (Rank 2)
        return svgWrap(`
          <path d="M16 26l4-12 9 7h6l9-7 4 12" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="32" cy="36" r="18" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <circle cx="25" cy="33" r="2.4" fill="${c.detail}"/>
          <circle cx="39" cy="33" r="2.4" fill="${c.detail}"/>
          <polygon points="32,37 29,40 35,40" fill="${c.detail}"/>
          <path d="M12 36h9M12 40h9M43 36h9M43 40h9" stroke="${c.detail}" stroke-width="1.6" stroke-linecap="round"/>
          ${rankBadge(c, '2')}
        `);

      case 'A_R': // Rabbit (Rank 1)
        return svgWrap(`
          <ellipse cx="24" cy="19" rx="4.6" ry="12" transform="rotate(-10 24 19)" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2.2"/>
          <ellipse cx="40" cy="19" rx="4.6" ry="12" transform="rotate(10 40 19)" fill="${c.fill2}" stroke="${c.stroke}" stroke-width="2.2"/>
          <circle cx="32" cy="39" r="16" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>
          <circle cx="26" cy="36" r="2.3" fill="${c.detail}"/>
          <circle cx="38" cy="36" r="2.3" fill="${c.detail}"/>
          <ellipse cx="32" cy="40" rx="2.8" ry="2" fill="#e11d48"/>
          <path d="M28 44c2 2 6 2 8 0" stroke="${c.detail}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          ${rankBadge(c, '1')}
        `);

      default:
        return svgWrap(`<circle cx="32" cy="32" r="20" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>`);
    }
  }

  function rankBadge(c, num) {
    return `
      <circle cx="51" cy="51" r="9.5" fill="${c.badgeBg}" stroke="${c.stroke}" stroke-width="1.5"/>
      <text x="51" y="55" text-anchor="middle" font-size="11.5" font-weight="800" fill="${c.badgeFg}" font-family="sans-serif">${num}</text>
    `;
  }

  CC.renderPieceSvg = renderChessPieceSvg;
})(window);
