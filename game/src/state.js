// Pure deterministic game state, hand dealing, tactical outcome preview, and round settlement.
(function (LE) {
  'use strict';

  const { CARD_CATALOG, SUITS, createRng, shuffleWithRng, DEFAULT_SEED, chooseRivalIntent } = LE;

  const MAX_ROUNDS = 6;
  const MAX_COLS = 8;
  const START_COLS = 6;
  const REGEN_COLS = 2;
  const MAX_RETRACTIONS = 3;

  const HOURS = ['7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM', '12:00 AM'];

  function editionHourLabel(round) {
    if (round <= HOURS.length) return HOURS[round - 1];
    return '12:30 AM EXTRA';
  }

  function createSide(name) {
    return {
      name,
      readers: 0,
      cols: START_COLS,
      retractions: 0,
      typoRisk: false,
      factShield: false,
      lastSuit: null,
      lastCardTitle: null,
      deck: [],
      discard: [],
      hand: [],
      frontPage: [],
      intentIndex: 0,
    };
  }

  function drawOne(side, rng, predicate) {
    if (side.deck.length === 0) {
      side.deck = shuffleWithRng(side.discard, rng);
      side.discard = [];
    }
    if (predicate) {
      const idx = side.deck.findIndex(predicate);
      if (idx !== -1) {
        return side.deck.splice(idx, 1)[0];
      }
      const discIdx = side.discard.findIndex(predicate);
      if (discIdx !== -1) {
        return side.discard.splice(discIdx, 1)[0];
      }
    }
    return side.deck.shift();
  }

  function dealHandForRound(side, round, rng, isPlayer) {
    // Move remaining unplayed wire slips to discard before drawing new hour's packet
    while (side.hand.length > 0) {
      side.discard.push(side.hand.pop());
    }

    if (round === 1) {
      // Round 1 guarantees one dispatch of each suit so every lever is immediately visible
      const suitsOrder = isPlayer
        ? ['HEADLINE', 'BODY', 'PHOTO', 'AD']
        : ['BODY', 'HEADLINE', 'PHOTO', 'AD'];
      for (const s of suitsOrder) {
        const card = drawOne(side, rng, (c) => c.suit === s);
        if (card) side.hand.push(card);
      }
      return;
    }

    // Round 2 guarantees a tempting Headline plus a Body follow-up so the tradeoff is crystal-clear
    if (round === 2 && isPlayer) {
      const body = drawOne(side, rng, (c) => c.suit === 'BODY');
      const photo = drawOne(side, rng, (c) => c.suit === 'PHOTO' && c.cols <= 2) || drawOne(side, rng, (c) => c.suit === 'PHOTO');
      const headline = drawOne(side, rng, (c) => c.suit === 'HEADLINE' && c.cols === 4) || drawOne(side, rng, (c) => c.suit === 'HEADLINE');
      const ad = drawOne(side, rng, (c) => c.suit === 'AD');
      for (const c of [body, photo, headline, ad]) {
        if (c) side.hand.push(c);
      }
      return;
    }

    // Standard press hour packet: 4 cards, guaranteed >= 2 low-cost (<= 2 cols) cards so never soft-locked
    for (let i = 0; i < 4; i++) {
      const lowCount = side.hand.filter((c) => c.cols <= 2).length;
      const needLow = i >= 2 && lowCount < 2;
      const card = needLow
        ? (drawOne(side, rng, (c) => c.cols <= 2) || drawOne(side, rng))
        : drawOne(side, rng);
      if (card) side.hand.push(card);
    }
  }

  function firstPlayableIndex(side) {
    const idx = side.hand.findIndex((c) => c.cols <= side.cols);
    return idx === -1 ? 0 : idx;
  }

  function createMatch(seed, screen) {
    const cleanSeed = (Number(seed === undefined ? DEFAULT_SEED : seed) >>> 0) || DEFAULT_SEED;
    const initialScreen = screen || 'playing';
    const rng = createRng(cleanSeed);

    const player = createSide('The Midnight Herald');
    const rival = createSide('The Daily Clarion');

    player.deck = shuffleWithRng(CARD_CATALOG.map((c) => ({ ...c })), rng);
    rival.deck = shuffleWithRng(CARD_CATALOG.map((c) => ({ ...c })), rng);

    dealHandForRound(player, 1, rng, true);
    dealHandForRound(rival, 1, rng, false);

    rival.intentIndex = chooseRivalIntent(rival, 1, MAX_ROUNDS, rng);

    return {
      seed: cleanSeed,
      rng,
      screen: initialScreen, // 'title' | 'playing' | 'win' | 'loss'
      round: 1,
      maxRounds: MAX_ROUNDS,
      selectedIndex: firstPlayableIndex(player),
      player,
      rival,
      settlement: null,
      history: [],
      endReason: '',
      bestPlayNote: '',
      bestPlayGain: 0,
      flashMessage: '',
    };
  }

  // Computes exact Readers delta, combo tags, and next-round effects for `actor` playing `card` against `oppCard`.
  function evaluateCardResolution(actor, card, oppCard) {
    let readersDelta = card.value;
    const notes = [];
    let comboTag = '';
    let counterTag = '';
    let retractionHit = false;
    let nextTypoRisk = false;
    let nextFactShield = false;
    let extraColsNext = 0;

    if (card.suit === 'HEADLINE') {
      if (actor.typoRisk) {
        readersDelta -= 7;
        retractionHit = true;
        comboTag = 'Typo -7';
        notes.push('Retraction -7');
      } else if (actor.factShield) {
        readersDelta += 3;
        comboTag = 'Verified +3';
        notes.push('Verified Scoop +3');
        nextTypoRisk = false;
      } else {
        if (actor.lastSuit === 'AD') {
          readersDelta += 2;
          comboTag = 'Ad Push +2';
          notes.push('Ad Push +2');
        }
        nextTypoRisk = true;
      }
    } else if (card.suit === 'BODY') {
      if (actor.lastSuit === 'HEADLINE') {
        readersDelta += card.value;
        comboTag = 'Follow-Up x2';
        notes.push(`Follow-Up +${card.value}`);
      } else if (actor.lastSuit === 'PHOTO') {
        readersDelta += 4;
        comboTag = 'Caption +4';
        notes.push('Photo+Caption +4');
      } else if (actor.lastSuit === 'BODY') {
        readersDelta += 4;
        comboTag = 'Series +4';
        notes.push('Serial Expose +4');
      }
      if (!actor.typoRisk) {
        nextFactShield = true;
      }
    } else if (card.suit === 'PHOTO') {
      if (actor.lastSuit === 'PHOTO') {
        readersDelta += 4;
        comboTag = 'Spread +4';
        notes.push('Photo Spread +4');
      } else if (actor.lastSuit === 'BODY' || actor.lastSuit === 'HEADLINE') {
        readersDelta += 3;
        comboTag = 'Illustrated +3';
        notes.push('Illustrated +3');
      }
    } else if (card.suit === 'AD') {
      extraColsNext = 3;
    }

    // Head-to-head press matchup against opposing front page card
    if (oppCard) {
      if (card.suit === 'PHOTO' && oppCard.suit === 'HEADLINE') {
        readersDelta += 2;
        counterTag = 'Upstage +2';
        notes.push('Upstages Headline +2');
      } else if (card.suit === 'HEADLINE' && oppCard.suit === 'PHOTO') {
        readersDelta -= 3;
        counterTag = 'Upstaged -3';
        notes.push('Upstaged by Photo -3');
      } else if (card.suit === 'BODY' && oppCard.suit === 'PHOTO') {
        readersDelta += 2;
        counterTag = 'Exclusive +2';
        notes.push('Exclusive Copy +2');
      } else if (card.suit === 'AD' && (oppCard.suit === 'BODY' || oppCard.suit === 'AD')) {
        readersDelta += 3;
        counterTag = 'Dividend +3';
        notes.push('Sponsor Dividend +3');
      } else if (card.suit === 'PHOTO' && oppCard.suit === 'AD') {
        readersDelta += 2;
        counterTag = 'Eye-Catch +2';
        notes.push('Eye-Catcher +2');
      }
    }

    readersDelta = Math.max(0, readersDelta);

    // Build crisp gain & cost strings for the Settlement Bar
    const tagParts = [comboTag, counterTag].filter(Boolean);
    const gainSuffix = tagParts.length > 0 ? ` (${tagParts.join(', ')})` : '';
    const gainText = `Readers +${readersDelta}${gainSuffix}`;

    const costParts = [`Cols -${card.cols}`];
    if (retractionHit) {
      costParts.push(`Retraction ${actor.retractions + 1}/${MAX_RETRACTIONS}`);
    } else if (nextTypoRisk) {
      costParts.push('Typo Risk next');
    } else if (actor.typoRisk && !nextTypoRisk) {
      costParts.push('Typo Cleared');
    } else if (nextFactShield && !actor.factShield) {
      costParts.push('Fact Shield next');
    } else if (actor.factShield && card.suit === 'HEADLINE') {
      costParts.push('Shield Used');
    }
    if (extraColsNext > 0) {
      costParts.push(`Next Cols +${extraColsNext}`);
    }

    const costText = costParts.join(', ');

    return {
      readersDelta,
      retractionHit,
      nextTypoRisk,
      nextFactShield,
      extraColsNext,
      comboTag,
      counterTag,
      notes,
      gainText,
      costText,
      barText: `${gainText} | ${costText}`,
    };
  }

  // Live tactical badge shown on each card in the player's hand so decisions are readable at a glance.
  function previewCardOutcome(state, card) {
    const affordable = card.cols <= state.player.cols;
    const oppCard = state.rival.hand[state.rival.intentIndex] || null;
    const res = evaluateCardResolution(state.player, card, oppCard);

    let badge = SUITS[card.suit].shortRule;
    let tone = 'neutral';

    if (!affordable) {
      badge = `OVERSET · Need ${card.cols} Cols`;
      tone = 'locked';
    } else if (res.retractionHit) {
      badge = `⚠ TYPO -7! (Net +${res.readersDelta})`;
      tone = 'danger';
    } else if (res.comboTag && res.counterTag) {
      badge = `★ ${res.comboTag} · ${res.counterTag} (+${res.readersDelta})`;
      tone = 'combo';
    } else if (res.comboTag) {
      const clearNote = state.player.typoRisk ? ' · Clears Typo' : '';
      badge = `★ ${res.comboTag}${clearNote} (+${res.readersDelta})`;
      tone = 'combo';
    } else if (res.counterTag) {
      const toneType = res.counterTag.includes('-') ? 'warn' : 'counter';
      badge = `${toneType === 'warn' ? '⚠' : '⚡'} ${res.counterTag} (Net +${res.readersDelta})`;
      tone = toneType;
    } else if (card.suit === 'AD') {
      badge = state.player.typoRisk ? '+3 Cols · Clears Typo' : `+3 Cols next (Net +${res.readersDelta})`;
      tone = 'utility';
    } else if (card.suit === 'HEADLINE' && res.nextTypoRisk) {
      badge = `Arms Typo Risk (-${card.cols} Cols)`;
      tone = 'warn';
    } else if (card.suit === 'BODY' && res.nextFactShield) {
      badge = `Grants Fact Shield (+${res.readersDelta})`;
      tone = 'utility';
    }

    return {
      affordable,
      ...res,
      badge,
      tone,
    };
  }

  function applyResolutionToSide(side, card, res, round) {
    side.readers += res.readersDelta;
    side.cols = Math.max(0, side.cols - card.cols);
    if (res.retractionHit) {
      side.retractions += 1;
    }
    // Strictly 1-round duration status replacement: zero carry-over leak from older rounds
    side.typoRisk = res.nextTypoRisk;
    side.factShield = res.nextFactShield;
    // A retracted story is disgraced and cannot anchor a Scoop Follow-Up next round
    side.lastSuit = res.retractionHit ? 'RETRACTION' : card.suit;
    side.lastCardTitle = card.title;

    side.frontPage.push({
      round,
      suit: card.suit,
      title: card.title,
      cols: card.cols,
      gain: res.readersDelta,
      tag: res.comboTag || res.counterTag || (res.retractionHit ? 'TYPO!' : ''),
    });
  }

  function regenColumnsForNextRound(side, extraCols) {
    side.cols = Math.min(MAX_COLS, side.cols + REGEN_COLS + extraCols);
  }

  function playSelectedCard(state, handIndex) {
    const idx = handIndex === undefined ? state.selectedIndex : handIndex;
    if (state.screen !== 'playing') return { ok: false, reason: 'not-playing' };
    const card = state.player.hand[idx];
    if (!card) return { ok: false, reason: 'invalid-index' };

    if (card.cols > state.player.cols) {
      state.flashMessage = `OVERSET! "${card.title}" needs ${card.cols} Cols (you have ${state.player.cols}).`;
      return { ok: false, reason: 'unaffordable' };
    }

    state.flashMessage = '';
    const playedRound = state.round;
    const rivalIdx = state.rival.intentIndex;
    const rivalCard = state.rival.hand[rivalIdx] || state.rival.hand[0];

    // Evaluate both sides against start-of-round snapshot simultaneously
    const playerRes = evaluateCardResolution(state.player, card, rivalCard);
    const rivalRes = evaluateCardResolution(state.rival, rivalCard, card);

    // Remove played cards to discard
    state.player.hand.splice(idx, 1);
    state.player.discard.push(card);
    state.rival.hand.splice(rivalIdx, 1);
    state.rival.discard.push(rivalCard);

    applyResolutionToSide(state.player, card, playerRes, playedRound);
    applyResolutionToSide(state.rival, rivalCard, rivalRes, playedRound);

    if (playerRes.readersDelta >= state.bestPlayGain) {
      state.bestPlayGain = playerRes.readersDelta;
      state.bestPlayNote = `${card.title} (+${playerRes.readersDelta}k)`;
    }

    state.settlement = {
      round: playedRound,
      playerCard: card,
      rivalCard,
      gainText: playerRes.gainText,
      costText: playerRes.costText,
      barText: playerRes.barText,
      rivalSummary: `Rival printed "${rivalCard.title}" (+${rivalRes.readersDelta}k)`,
      retractionHit: playerRes.retractionHit,
      comboHit: Boolean(playerRes.comboTag || (playerRes.counterTag && !playerRes.counterTag.includes('-'))),
    };

    state.history.push(state.settlement);

    // Check instant retraction collapse (3 strikes = libel shutdown)
    if (state.player.retractions >= MAX_RETRACTIONS && state.rival.retractions < MAX_RETRACTIONS) {
      state.screen = 'loss';
      state.endReason = 'LIBEL SHUTDOWN — 3 Retractions forced your presses to halt!';
      return { ok: true, ended: true };
    }
    if (state.rival.retractions >= MAX_RETRACTIONS && state.player.retractions < MAX_RETRACTIONS) {
      state.screen = 'win';
      state.endReason = 'RIVAL DISGRACED — The Daily Clarion collapsed under 3 retractions!';
      return { ok: true, ended: true };
    }

    // Check press deadline completion (Sudden-death Extra Round 7 if tied at Round 6!)
    if (playedRound >= state.maxRounds) {
      if (state.player.readers === state.rival.readers && state.maxRounds === MAX_ROUNDS) {
        state.maxRounds = MAX_ROUNDS + 1;
      } else if (state.player.readers > state.rival.readers) {
        state.screen = 'win';
        state.endReason = `MORNING SELLOUT — Outsold The Daily Clarion ${state.player.readers}k to ${state.rival.readers}k!`;
        return { ok: true, ended: true };
      } else {
        state.screen = 'loss';
        state.endReason =
          state.player.readers === state.rival.readers
            ? `DEADLOCK LOST ON WIRE — Clarion claimed the newsstands (${state.rival.readers}k-${state.player.readers}k).`
            : `SCOOPED AT DAWN — The Daily Clarion took the streets ${state.rival.readers}k to ${state.player.readers}k.`;
        return { ok: true, ended: true };
      }
    }

    // Advance to next press hour
    state.round += 1;
    regenColumnsForNextRound(state.player, playerRes.extraColsNext);
    regenColumnsForNextRound(state.rival, rivalRes.extraColsNext);

    dealHandForRound(state.player, state.round, state.rng, true);
    dealHandForRound(state.rival, state.round, state.rng, false);

    state.rival.intentIndex = chooseRivalIntent(state.rival, state.round, state.maxRounds, state.rng);
    state.selectedIndex = firstPlayableIndex(state.player);

    return { ok: true, ended: false };
  }

  LE.MAX_ROUNDS = MAX_ROUNDS;
  LE.MAX_COLS = MAX_COLS;
  LE.START_COLS = START_COLS;
  LE.REGEN_COLS = REGEN_COLS;
  LE.MAX_RETRACTIONS = MAX_RETRACTIONS;
  LE.editionHourLabel = editionHourLabel;
  LE.firstPlayableIndex = firstPlayableIndex;
  LE.createMatch = createMatch;
  LE.evaluateCardResolution = evaluateCardResolution;
  LE.previewCardOutcome = previewCardOutcome;
  LE.playSelectedCard = playSelectedCard;
})((globalThis.LastEdition = globalThis.LastEdition || {}));
