// Story-fragment suits, full 24-card press deck, and procedural SVG editorial woodcut artwork.
(function (LE) {
  'use strict';

  const SUITS = {
    HEADLINE: {
      id: 'HEADLINE',
      label: 'HEADLINE',
      cn: '头条',
      shape: 'octagon',
      shapeGlyph: '✶',
      color: '#b8221d',
      accent: '#fae6e3',
      ink: '#6e110e',
      shortRule: 'Big score · Arms Typo Risk',
    },
    BODY: {
      id: 'BODY',
      label: 'BODY',
      cn: '正文',
      shape: 'diamond',
      shapeGlyph: '◆',
      color: '#18538a',
      accent: '#e2effb',
      ink: '#0d3257',
      shortRule: 'Follow-up x2 · Fact Shield',
    },
    PHOTO: {
      id: 'PHOTO',
      label: 'PHOTO',
      cn: '摄影',
      shape: 'circle',
      shapeGlyph: '●',
      color: '#b8690c',
      accent: '#fbf0da',
      ink: '#6e3c04',
      shortRule: 'Upstages Headline · Spread +4',
    },
    AD: {
      id: 'AD',
      label: 'AD',
      cn: '广告',
      shape: 'hexagon',
      shapeGlyph: '⬢',
      color: '#186b42',
      accent: '#e1f5ea',
      ink: '#0c4026',
      shortRule: '+3 Cols next · Clears Typo',
    },
  };

  const CARD_CATALOG = [
    // HEADLINE (3-4 cols, high base readers, arms Typo Risk unless Fact Shield active)
    {
      id: 'hl-mayor',
      suit: 'HEADLINE',
      title: 'MAYOR INDICTED',
      kicker: 'CITY HALL GRAFT',
      value: 9,
      cols: 4,
      art: 'gavel',
    },
    {
      id: 'hl-docks',
      suit: 'HEADLINE',
      title: 'DOCKS IN FLAMES',
      kicker: 'PIER 7 INFERNO',
      value: 9,
      cols: 4,
      art: 'flame',
    },
    {
      id: 'hl-vault',
      suit: 'HEADLINE',
      title: 'MINT VAULT HEIST',
      kicker: 'BULLION VANISHES',
      value: 10,
      cols: 4,
      art: 'vault',
    },
    {
      id: 'hl-strike',
      suit: 'HEADLINE',
      title: 'RAILWAY WALKOUT',
      kicker: 'MIDNIGHT HALT',
      value: 8,
      cols: 3,
      art: 'train',
    },
    {
      id: 'hl-blackout',
      suit: 'HEADLINE',
      title: 'GRID BLACKOUT',
      kicker: 'WARD 4 IN DARK',
      value: 8,
      cols: 3,
      art: 'bolt',
    },
    {
      id: 'hl-treaty',
      suit: 'HEADLINE',
      title: 'SECRET PACT LEAK',
      kicker: 'ENVOY EXPOSED',
      value: 9,
      cols: 4,
      art: 'seal',
    },

    // BODY (2 cols, clears Typo Risk or grants Fact Shield; x2 after Headline, +4 after Photo or Body)
    {
      id: 'bd-ledger',
      suit: 'BODY',
      title: 'SWORN LEDGER',
      kicker: 'AUDITOR NOTES',
      value: 5,
      cols: 2,
      art: 'ledger',
    },
    {
      id: 'bd-witness',
      suit: 'BODY',
      title: 'KEY WITNESS TALK',
      kicker: 'GRAND JURY COPY',
      value: 5,
      cols: 2,
      art: 'quill',
    },
    {
      id: 'bd-cable',
      suit: 'BODY',
      title: 'NIGHT WIRE COPY',
      kicker: 'TELEX DISPATCH',
      value: 4,
      cols: 2,
      art: 'wire',
    },
    {
      id: 'bd-autopsy',
      suit: 'BODY',
      title: 'LAB DOSSIER',
      kicker: 'FORENSIC PROOF',
      value: 5,
      cols: 2,
      art: 'flask',
    },
    {
      id: 'bd-ward',
      suit: 'BODY',
      title: 'PRECINCT TALLY',
      kicker: 'BALLOT BREAKDOWN',
      value: 4,
      cols: 2,
      art: 'columns',
    },
    {
      id: 'bd-expose',
      suit: 'BODY',
      title: 'INSIDER MEMO',
      kicker: 'CARBON TRANSCRIPT',
      value: 5,
      cols: 2,
      art: 'typewriter',
    },

    // PHOTO (2-3 cols, counters Rival Headline (+2 / Rival -3), +4 Photo Spread, +3 after Body/Headline)
    {
      id: 'ph-steps',
      suit: 'PHOTO',
      title: 'COURTHOUSE SNAP',
      kicker: 'FLASH ON STEPS',
      value: 5,
      cols: 2,
      art: 'camera',
    },
    {
      id: 'ph-harbor',
      suit: 'PHOTO',
      title: 'HARBOR SKYLINE',
      kicker: 'SMOKE OVER BAY',
      value: 6,
      cols: 3,
      art: 'harbor',
    },
    {
      id: 'ph-getaway',
      suit: 'PHOTO',
      title: 'GETAWAY SEDAN',
      kicker: 'ALLEY HALFTONE',
      value: 5,
      cols: 2,
      art: 'car',
    },
    {
      id: 'ph-crowd',
      suit: 'PHOTO',
      title: 'PICKET CROWD',
      kicker: 'WIDE LENS PLATE',
      value: 6,
      cols: 3,
      art: 'crowd',
    },
    {
      id: 'ph-mug',
      suit: 'PHOTO',
      title: 'CUFFED SUSPECT',
      kicker: 'PRECINCT FLASH',
      value: 5,
      cols: 2,
      art: 'flash',
    },
    {
      id: 'ph-aerial',
      suit: 'PHOTO',
      title: 'ZEPPELIN VIEW',
      kicker: 'ROOFTOP PANORAMA',
      value: 6,
      cols: 3,
      art: 'airship',
    },

    // AD (1 col, +3 Cols next round, clears Typo Risk, +3 Dividend vs Rival Body/Ad)
    {
      id: 'ad-watch',
      suit: 'AD',
      title: 'CHRONO WATCH AD',
      kicker: 'PAID DISPLAY 1C',
      value: 2,
      cols: 1,
      art: 'watch',
    },
    {
      id: 'ad-tonic',
      suit: 'AD',
      title: 'IRON TONIC COUPON',
      kicker: 'APOTHECARY BOX',
      value: 2,
      cols: 1,
      art: 'bottle',
    },
    {
      id: 'ad-theater',
      suit: 'AD',
      title: 'GRAND REVUE BILL',
      kicker: 'MATINEE SPONSOR',
      value: 3,
      cols: 1,
      art: 'ticket',
    },
    {
      id: 'ad-motor',
      suit: 'AD',
      title: 'COMET COUPE AD',
      kicker: 'SHOWROOM INSERT',
      value: 3,
      cols: 1,
      art: 'wheel',
    },
    {
      id: 'ad-tea',
      suit: 'AD',
      title: 'CEYLON TEA STAMP',
      kicker: 'GROCER CLASSIFIED',
      value: 2,
      cols: 1,
      art: 'cup',
    },
    {
      id: 'ad-bank',
      suit: 'AD',
      title: 'UNION BOND NOTE',
      kicker: 'SAVINGS NOTICE',
      value: 2,
      cols: 1,
      art: 'coin',
    },
  ];

  function renderSuitIconSvg(suitId, size) {
    const px = size || 18;
    const common = `width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" aria-hidden="true"`;
    if (suitId === 'HEADLINE') {
      return `<svg ${common}><path d="M3 10.2L15.2 4.8v14.4L3 13.8v-3.6z" fill="currentColor"/><path d="M18 7.5c2.3 1.9 2.3 7.1 0 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="5.2" y="14" width="3.2" height="5.5" rx="1" fill="currentColor"/></svg>`;
    }
    if (suitId === 'BODY') {
      return `<svg ${common}><path d="M18.5 3.5L20.6 5.6 9.2 17l-4.7 1.5L6 13.8 18.5 3.5z" fill="currentColor"/><path d="M4 20.5h16" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>`;
    }
    if (suitId === 'PHOTO') {
      return `<svg ${common}><rect x="2.5" y="6.5" width="19" height="13" rx="2.4" stroke="currentColor" stroke-width="2.3"/><path d="M8 6.5l1.6-2.5h4.8L16 6.5" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="currentColor"/></svg>`;
    }
    return `<svg ${common}><circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="2.3"/><path d="M12 6.8v10.4M9.3 9.5c0-1.2 1.2-2 2.7-2s2.7.8 2.7 2-1.1 1.7-2.7 2.1c-1.6.4-2.7 1-2.7 2.2s1.2 2 2.7 2 2.7-.8 2.7-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  }

  // Bespoke 1930s woodcut / copperplate zinc-etching vignette for all 24 editorial story fragments
  function renderCardArtSvg(card) {
    const suit = SUITS[card.suit];
    const stroke = suit.ink;
    const fill = suit.color;
    const tint = suit.accent;
    const paper = '#fffcf5';

    let motif = '';
    switch (card.art) {
      case 'gavel':
        motif = `
          <path d="M18 22l6-4M14 14l7 2M27 10l2 6" stroke="${fill}" stroke-width="2" stroke-linecap="round"/>
          <g transform="rotate(-28 36 21)">
            <rect x="22" y="14" width="26" height="11" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
            <rect x="20" y="13" width="4" height="13" rx="1" fill="${stroke}"/>
            <rect x="46" y="13" width="4" height="13" rx="1" fill="${stroke}"/>
          </g>
          <line x1="37" y1="22" x2="62" y2="41" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M14 44h34l-3-5H17l-3 5z" fill="${stroke}"/>`;
        break;
      case 'flame':
        motif = `
          <path d="M13 42V28l9-5 8 5v14M48 42V30l12-5v17" fill="${stroke}" opacity="0.46"/>
          <rect x="17" y="30" width="3" height="3" fill="${paper}" opacity="0.75"/>
          <rect x="53" y="32" width="3" height="3" fill="${paper}" opacity="0.75"/>
          <path d="M40 7c6 9-2 13 4 20 4-3 6-7 6-12 8 7 8 19-1 25-9 6-22 4-26-5-3-7 2-16 9-20 0 5 3 7 5 7-2-6 0-11 3-15z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
          <path d="M39 23c3 5-1 8 2 12 2-2 3-4 3-6 4 4 3 10-2 12-5 2-10 0-11-4-1-4 3-9 8-14z" fill="${paper}" opacity="0.9"/>
          <path d="M12 43h56" stroke="${stroke}" stroke-width="2.8"/>
          <path d="M18 46h16M44 46h18" stroke="${fill}" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>`;
        break;
      case 'vault':
        motif = `
          <rect x="19" y="9" width="42" height="36" rx="3" fill="${paper}" stroke="${stroke}" stroke-width="2.5"/>
          <rect x="16" y="14" width="4" height="7" rx="1" fill="${stroke}"/>
          <rect x="16" y="33" width="4" height="7" rx="1" fill="${stroke}"/>
          <circle cx="40" cy="27" r="12" fill="${tint}" stroke="${stroke}" stroke-width="2.4"/>
          <circle cx="40" cy="27" r="3.2" fill="${fill}"/>
          <path d="M40 16v22M29 27h22M32.5 19.5l15 15M47.5 19.5l-15 15" stroke="${fill}" stroke-width="2"/>`;
        break;
      case 'train':
        motif = `
          <line x1="12" y1="44" x2="68" y2="44" stroke="${stroke}" stroke-width="2.6"/>
          <path d="M22 14c4-4 10-4 14-1 4-2 9-1 11 2" stroke="${fill}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <rect x="20" y="23" width="34" height="16" rx="3" fill="${stroke}"/>
          <rect x="44" y="17" width="13" height="22" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <rect x="47" y="20" width="7" height="6" fill="${paper}"/>
          <rect x="24" y="16" width="5" height="7" fill="${fill}"/>
          <path d="M20 39l-6 5h8z" fill="${fill}"/>
          <circle cx="28" cy="41" r="3.5" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="39" cy="41" r="3.5" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="51" cy="41" r="3.5" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>`;
        break;
      case 'bolt':
        motif = `
          <path d="M13 44V28h9v16M24 44V22h10v22M50 44V25h9v19M60 44V31h8v13" fill="${stroke}" opacity="0.82"/>
          <rect x="27" y="26" width="3" height="3" fill="${paper}"/><rect x="53" y="29" width="3" height="3" fill="${paper}"/>
          <polygon points="44,7 29,27 39,27 33,46 53,23 42,23" fill="${fill}" stroke="${paper}" stroke-width="1.4"/>`;
        break;
      case 'seal':
        motif = `
          <path d="M21 11h32l6 6v26H21V11z" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M53 11v6h6" fill="${tint}" stroke="${stroke}" stroke-width="1.8"/>
          <path d="M26 19h18M26 25h24M26 31h15" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
          <path d="M47 37l-4 10 5-3 5 3-4-10" fill="${stroke}"/>
          <circle cx="48" cy="34" r="7.2" fill="${fill}" stroke="${paper}" stroke-width="1.4"/>
          <circle cx="48" cy="34" r="4" fill="none" stroke="${paper}" stroke-width="1.2"/>`;
        break;
      case 'ledger':
        motif = `
          <path d="M15 13c8-2 16-2 25 1 9-3 17-3 25-1v29c-8-2-16-2-25 1-9-3-17-3-25-1V13z" fill="${paper}" stroke="${stroke}" stroke-width="2.3"/>
          <line x1="40" y1="14" x2="40" y2="43" stroke="${stroke}" stroke-width="2"/>
          <path d="M20 20h15M20 26h15M20 32h12M45 20h15M45 26h15M45 32h11" stroke="${fill}" stroke-width="2" stroke-linecap="round"/>
          <path d="M52 37l10-10 3 3-10 10-4 1 1-4z" fill="${stroke}"/>`;
        break;
      case 'quill':
        motif = `
          <rect x="17" y="13" width="32" height="31" rx="2" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M22 21h18M22 27h20M22 33h13" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
          <path d="M61 9c-9 2-17 10-21 23l-4 8 8-3c11-4 18-13 17-28z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
          <line x1="36" y1="40" x2="56" y2="15" stroke="${paper}" stroke-width="1.6"/>`;
        break;
      case 'wire':
        motif = `
          <path d="M18 45V16M25 20h-14M23 26h-10" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M24 20c14 5 26 2 42-4M22 26c15 5 28 3 44-3" stroke="${fill}" stroke-width="1.8" fill="none"/>
          <polygon points="48,25 41,35 47,35 43,45 55,33 49,33" fill="${fill}"/>
          <circle cx="60" cy="21" r="2.2" fill="${fill}"/><circle cx="35" cy="15" r="2" fill="${fill}"/>`;
        break;
      case 'flask':
        motif = `
          <rect x="17" y="10" width="26" height="33" rx="2" fill="${paper}" stroke="${stroke}" stroke-width="2"/>
          <path d="M22 17h14M22 23h16M22 29h10" stroke="${stroke}" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M49 12h8M51 12v9l12 18c1 2 0 5-3 5H46c-3 0-4-3-3-5l12-18v-9" fill="${paper}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M45.5 35h15l3 6.5H42.5L45.5 35z" fill="${fill}"/>
          <circle cx="53" cy="31" r="1.8" fill="${fill}"/><circle cx="56" cy="26" r="1.4" fill="${fill}"/>`;
        break;
      case 'columns':
        motif = `
          <rect x="16" y="10" width="48" height="34" rx="2" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="23" y="27" width="7" height="12" fill="${fill}"/>
          <rect x="34" y="19" width="7" height="20" fill="${stroke}"/>
          <rect x="45" y="23" width="7" height="16" fill="${fill}"/>
          <path d="M22 15h24" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
          <polyline points="53,17 56,20 61,13" stroke="${fill}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
        break;
      case 'typewriter':
        motif = `
          <rect x="25" y="9" width="30" height="17" fill="${paper}" stroke="${stroke}" stroke-width="2"/>
          <path d="M29 14h20M29 19h15" stroke="${fill}" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="18" y1="24" x2="62" y2="24" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
          <path d="M19 25h42l4 18H15l4-18z" fill="${stroke}"/>
          <rect x="23" y="28" width="34" height="5" rx="1.5" fill="${fill}"/>
          <circle cx="24" cy="38" r="2" fill="${paper}"/><circle cx="32" cy="38" r="2" fill="${paper}"/>
          <circle cx="40" cy="38" r="2" fill="${paper}"/><circle cx="48" cy="38" r="2" fill="${paper}"/>
          <circle cx="56" cy="38" r="2" fill="${paper}"/>`;
        break;
      case 'camera':
        motif = `
          <rect x="17" y="17" width="40" height="26" rx="3.5" fill="${stroke}"/>
          <path d="M26 17l3-5h12l3 5" fill="${fill}"/>
          <circle cx="37" cy="30" r="9.5" fill="${paper}" stroke="${fill}" stroke-width="2.6"/>
          <circle cx="37" cy="30" r="4.2" fill="${stroke}"/>
          <circle cx="59" cy="16" r="7.5" fill="${paper}" stroke="${fill}" stroke-width="2.2"/>
          <circle cx="59" cy="16" r="2.6" fill="${fill}"/>`;
        break;
      case 'flash':
        motif = `
          <polygon points="55,7 59,15 68,13 62,20 68,27 59,25 56,33 52,25 43,26 49,19 44,12 52,14" fill="${fill}"/>
          <circle cx="56" cy="20" r="4.5" fill="${paper}"/>
          <circle cx="25" cy="32" r="8.5" fill="none" stroke="${stroke}" stroke-width="3.2"/>
          <circle cx="42" cy="35" r="8.5" fill="none" stroke="${stroke}" stroke-width="3.2"/>
          <path d="M31 27c3-3 6-3 8 1" stroke="${stroke}" stroke-width="2.6" fill="none"/>`;
        break;
      case 'harbor':
        motif = `
          <path d="M22 14c5-3 11-2 16 0 5 2 10 1 15-2" stroke="${fill}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M18 37V22h6v15M27 37V19h6v18M37 37l12-16v16" fill="${stroke}"/>
          <line x1="49" y1="21" x2="63" y2="15" stroke="${stroke}" stroke-width="2.5"/>
          <path d="M13 38h54l-5 6H18l-5-6z" fill="${fill}"/>
          <path d="M14 45c6-2 12 2 18 0s12-2 18 0 12 2 16 0" stroke="${stroke}" stroke-width="2" fill="none"/>`;
        break;
      case 'car':
        motif = `
          <polygon points="56,9 69,36 46,36" fill="${fill}" opacity="0.28"/>
          <line x1="63" y1="9" x2="63" y2="44" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M15 35l4-7h9l6-8h15l6 8h6v7H15z" fill="${stroke}"/>
          <path d="M31 23h12l3 5H27l4-5z" fill="${paper}"/>
          <circle cx="25" cy="36" r="5" fill="${paper}" stroke="${fill}" stroke-width="2.6"/>
          <circle cx="49" cy="36" r="5" fill="${paper}" stroke="${fill}" stroke-width="2.6"/>`;
        break;
      case 'crowd':
        motif = `
          <rect x="17" y="10" width="16" height="11" rx="1" fill="${paper}" stroke="${stroke}" stroke-width="2"/>
          <line x1="25" y1="21" x2="25" y2="33" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="44" y="12" width="18" height="11" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <line x1="53" y1="23" x2="53" y2="34" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="22" cy="34" r="4.2" fill="${stroke}"/><circle cx="34" cy="32" r="4.6" fill="${fill}"/>
          <circle cx="46" cy="34" r="4.2" fill="${stroke}"/><circle cx="58" cy="33" r="4.4" fill="${stroke}"/>
          <path d="M14 45c2-6 12-6 15 0 3-7 13-7 16 0 3-6 15-6 21 0z" fill="${stroke}"/>`;
        break;
      case 'airship':
        motif = `
          <path d="M58 45V27l3-9 3 9v18" fill="${stroke}"/>
          <path d="M14 21l-4-5v10l4-5z" fill="${stroke}"/>
          <ellipse cx="35" cy="21" rx="21" ry="8.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <line x1="16" y1="21" x2="54" y2="21" stroke="${paper}" stroke-width="1.6"/>
          <rect x="29" y="29" width="12" height="4" rx="1" fill="${stroke}"/>`;
        break;
      case 'watch':
        motif = `
          <circle cx="40" cy="7.5" r="3" fill="none" stroke="${stroke}" stroke-width="2"/>
          <rect x="35" y="10" width="10" height="4.5" rx="1.2" fill="${fill}"/>
          <circle cx="40" cy="29" r="15" fill="${paper}" stroke="${stroke}" stroke-width="2.8"/>
          <circle cx="40" cy="29" r="11.5" fill="none" stroke="${fill}" stroke-width="1.2" stroke-dasharray="2 3"/>
          <line x1="40" y1="29" x2="40" y2="19.5" stroke="${fill}" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="40" y1="29" x2="48" y2="29" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="40" cy="29" r="2.2" fill="${stroke}"/>`;
        break;
      case 'bottle':
        motif = `
          <rect x="34" y="8" width="12" height="4" rx="1" fill="${fill}"/>
          <path d="M36 12h8v5l7 5v21a2 2 0 0 1-2 2H31a2 2 0 0 1-2-2V22l7-5v-5z" fill="${stroke}"/>
          <rect x="32" y="25" width="16" height="14" rx="1.5" fill="${paper}"/>
          <path d="M40 28v8M36 32h8" stroke="${fill}" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 'ticket':
        motif = `
          <path d="M14 14h52v8a4.5 4.5 0 0 0 0 10v8H14v-8a4.5 4.5 0 0 0 0-10v-8z" fill="${paper}" stroke="${stroke}" stroke-width="2.3"/>
          <line x1="25" y1="15" x2="25" y2="39" stroke="${fill}" stroke-width="1.8" stroke-dasharray="3 2.5"/>
          <polygon points="45,17 48,24 55,24 49.5,28.5 51.5,35.5 45,31 38.5,35.5 40.5,28.5 35,24 42,24" fill="${fill}"/>`;
        break;
      case 'wheel':
        motif = `
          <path d="M13 23h12l3 5H17zM67 23H55l-3 5h11z" fill="${fill}"/>
          <circle cx="40" cy="28" r="15.5" stroke="${stroke}" stroke-width="3.2" fill="${paper}"/>
          <circle cx="40" cy="28" r="11" stroke="${fill}" stroke-width="1.6" fill="none"/>
          <path d="M40 13v30M25 28h30M29.5 17.5l21 21M50.5 17.5l-21 21" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="40" cy="28" r="4.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
        break;
      case 'cup':
        motif = `
          <path d="M31 11c-2 3 2 5 0 8M39 10c-2 3 2 5 0 8M47 11c-2 3 2 5 0 8" stroke="${fill}" stroke-width="2" stroke-linecap="round" fill="none"/>
          <path d="M23 21h28v11c0 7.5-6.2 12.5-14 12.5S23 39.5 23 32V21z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <path d="M51 23h5c3.2 0 5.5 2.2 5.5 5.2S59.2 33.5 56 33.5h-5" stroke="${stroke}" stroke-width="2.5" fill="none"/>
          <path d="M18 45h38" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
        break;
      default:
        motif = `
          <rect x="15" y="11" width="50" height="32" rx="3" fill="${paper}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="19" y="15" width="42" height="24" rx="1.5" fill="none" stroke="${fill}" stroke-width="1.4" stroke-dasharray="3 2"/>
          <circle cx="40" cy="27" r="9.5" fill="${fill}"/>
          <text x="40" y="31.5" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="13.5" font-weight="900" fill="${paper}">$</text>`;
        break;
    }

    return `<svg class="card-art-svg" viewBox="0 0 80 54" aria-hidden="true">
      <rect x="1.5" y="1.5" width="77" height="51" rx="4" fill="${tint}" stroke="${stroke}" stroke-opacity="0.38" stroke-width="1.4"/>
      <rect x="4.2" y="4.2" width="71.6" height="45.6" rx="2.2" fill="none" stroke="${stroke}" stroke-opacity="0.2" stroke-width="0.9"/>
      <g fill="${stroke}" opacity="0.11">
        <circle cx="11" cy="11" r="0.9"/><circle cx="17" cy="11" r="0.9"/><circle cx="23" cy="11" r="0.9"/>
        <circle cx="11" cy="17" r="0.9"/><circle cx="17" cy="17" r="0.9"/>
        <circle cx="69" cy="43" r="0.9"/><circle cx="63" cy="43" r="0.9"/><circle cx="57" cy="43" r="0.9"/>
        <circle cx="69" cy="37" r="0.9"/><circle cx="63" cy="37" r="0.9"/>
      </g>
      <circle cx="7.5" cy="7.5" r="1.1" fill="${stroke}" opacity="0.34"/>
      <circle cx="72.5" cy="7.5" r="1.1" fill="${stroke}" opacity="0.34"/>
      <circle cx="7.5" cy="46.5" r="1.1" fill="${stroke}" opacity="0.34"/>
      <circle cx="72.5" cy="46.5" r="1.1" fill="${stroke}" opacity="0.34"/>
      ${motif}
    </svg>`;
  }

  LE.SUITS = SUITS;
  LE.CARD_CATALOG = CARD_CATALOG;
  LE.renderSuitIconSvg = renderSuitIconSvg;
  LE.renderCardArtSvg = renderCardArtSvg;
})((globalThis.LastEdition = globalThis.LastEdition || {}));
