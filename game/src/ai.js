// Rival paper ("The Daily Clarion") decision engine and deterministic intent telegraphing.
(function (LE) {
  'use strict';

  function scoreRivalCandidate(rival, card, round, maxRounds) {
    if (card.cols > rival.cols) return -999;

    let score = card.value;

    // Self combo evaluation
    if (card.suit === 'HEADLINE') {
      if (rival.typoRisk) {
        // Avoid triggering retraction unless desperate on the final press round
        score -= round >= maxRounds ? 4 : 9;
      } else if (rival.factShield) {
        score += 4.5;
      } else if (rival.lastSuit === 'AD') {
        score += 2;
      }
      // Column pressure awareness
      const colsAfter = rival.cols - card.cols;
      if (colsAfter === 0 && round < maxRounds) score -= 1.5;
    } else if (card.suit === 'BODY') {
      if (rival.lastSuit === 'HEADLINE') score += card.value + (rival.typoRisk ? 2.5 : 1);
      else if (rival.lastSuit === 'PHOTO') score += 4;
      else if (rival.lastSuit === 'BODY') score += 3.5;
      else score += 2.2; // Proactive Fact Shield value
    } else if (card.suit === 'PHOTO') {
      if (rival.lastSuit === 'PHOTO') score += 4;
      else if (rival.lastSuit === 'BODY' || rival.lastSuit === 'HEADLINE') score += 3;
      else score += 1.2;
    } else if (card.suit === 'AD') {
      const deficit = 8 - rival.cols;
      score += deficit >= 4 ? 5.2 : deficit >= 3 ? 3.2 : 0.5;
      if (rival.typoRisk) score += 2;
      if (round === maxRounds) score -= 3;
    }

    return score;
  }

  function chooseRivalIntent(rival, round, maxRounds, rng) {
    let bestIdx = 0;
    let bestScore = -1e9;

    for (let i = 0; i < rival.hand.length; i++) {
      const card = rival.hand[i];
      if (card.cols > rival.cols) continue;
      // Tiny deterministic tie-breaker jitter from seeded PRNG
      const jitter = rng() * 0.85;
      const val = scoreRivalCandidate(rival, card, round, maxRounds) + jitter;
      if (val > bestScore) {
        bestScore = val;
        bestIdx = i;
      }
    }

    // Fallback to first affordable card if needed
    if (rival.hand[bestIdx] && rival.hand[bestIdx].cols > rival.cols) {
      const affordable = rival.hand.findIndex((c) => c.cols <= rival.cols);
      if (affordable !== -1) bestIdx = affordable;
    }
    return bestIdx;
  }

  LE.scoreRivalCandidate = scoreRivalCandidate;
  LE.chooseRivalIntent = chooseRivalIntent;
})((globalThis.LastEdition = globalThis.LastEdition || {}));
