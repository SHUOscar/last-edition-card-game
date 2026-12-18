// Entry script: initializes deterministic state, handles ?shot= & ?seed= params, wires render and input.
(function (LE) {
  'use strict';

  const { parseLaunchParams, createMatch, playSelectedCard, previewCardOutcome, renderApp, attachInput } = LE;

  function pickBestSmartIndex(state) {
    const candidates = state.player.hand
      .map((card, idx) => ({ card, idx, p: previewCardOutcome(state, card) }))
      .filter((x) => x.p.affordable);
    candidates.sort((a, b) => {
      const scoreA =
        a.p.readersDelta +
        (a.p.nextFactShield ? 2.4 : 0) +
        a.p.extraColsNext * 1.1 -
        (a.p.nextTypoRisk ? 0.9 : 0) -
        (a.p.retractionHit ? 10 : 0);
      const scoreB =
        b.p.readersDelta +
        (b.p.nextFactShield ? 2.4 : 0) +
        b.p.extraColsNext * 1.1 -
        (b.p.nextTypoRisk ? 0.9 : 0) -
        (b.p.retractionHit ? 10 : 0);
      return scoreB - scoreA;
    });
    return candidates.length > 0 ? candidates[0].idx : 0;
  }

  function pickWorstIndex(state) {
    const candidates = state.player.hand
      .map((card, idx) => ({ card, idx, p: previewCardOutcome(state, card) }))
      .filter((x) => x.p.affordable);
    candidates.sort((a, b) => a.p.readersDelta - b.p.readersDelta);
    return candidates.length > 0 ? candidates[0].idx : 0;
  }

  function buildInitialState(seed, shot) {
    if (!shot || shot === 'title') {
      return createMatch(seed, 'title');
    }

    if (shot === 'cover') {
      // Round 2 before playing: Round 1 settlement bar visible + new hand + focused card highlighted
      const m = createMatch(seed, 'playing');
      playSelectedCard(m, 0);
      return m;
    }

    if (shot === 'table') {
      // Mid-game Round 4 table with both front pages half-built and both hands active
      const m = createMatch(seed, 'playing');
      for (let step = 0; step < 3 && m.screen === 'playing'; step++) {
        const idx = step === 0 ? 0 : pickBestSmartIndex(m);
        playSelectedCard(m, idx);
      }
      return m;
    }

    if (shot === 'end') {
      // Deterministic real match play-through reaching Win screen
      for (let attempt = 0; attempt < 16; attempt++) {
        const trySeed = attempt === 0 ? seed : seed + attempt;
        const m = createMatch(trySeed, 'playing');
        while (m.screen === 'playing') {
          playSelectedCard(m, pickBestSmartIndex(m));
        }
        if (m.screen === 'win') return m;
      }
      const fallback = createMatch(seed, 'playing');
      while (fallback.screen === 'playing') {
        playSelectedCard(fallback, pickBestSmartIndex(fallback));
      }
      return fallback;
    }

    if (shot === 'loss') {
      const m = createMatch(seed, 'playing');
      while (m.screen === 'playing') {
        playSelectedCard(m, pickWorstIndex(m));
      }
      return m;
    }

    return createMatch(seed, 'title');
  }

  const rootEl = document.getElementById('app');
  if (!rootEl) return;

  const launch = parseLaunchParams();
  let baseSeed = launch.seed;
  let currentState = buildInitialState(baseSeed, launch.shot);

  function refresh(staticShot) {
    renderApp(rootEl, currentState, { staticShot: Boolean(staticShot) });
  }

  const controller = {
    getState() {
      return currentState;
    },
    startFromTitle() {
      currentState = createMatch(baseSeed, 'playing');
      refresh(false);
    },
    restartToTable() {
      // Pure reset from seed: zero carry-over state, playable card focused immediately
      currentState = createMatch(baseSeed, 'playing');
      refresh(false);
    },
    nextSeedToTable() {
      baseSeed = (baseSeed + 1) >>> 0;
      currentState = createMatch(baseSeed, 'playing');
      refresh(false);
    },
    goToTitle() {
      currentState = createMatch(baseSeed, 'title');
      refresh(false);
    },
    selectCard(idx) {
      currentState.selectedIndex = idx;
      currentState.flashMessage = '';
      refresh(false);
    },
    flashOverset(idx) {
      const card = currentState.player.hand[idx];
      if (card) {
        currentState.flashMessage = `OVERSET! "${card.title}" needs ${card.cols} Cols (you have ${currentState.player.cols}).`;
        refresh(false);
      }
    },
    playFocused() {
      playSelectedCard(currentState, currentState.selectedIndex);
      refresh(false);
    },
    selectAndPlay(idx) {
      currentState.selectedIndex = idx;
      playSelectedCard(currentState, idx);
      refresh(false);
    },
  };

  attachInput(rootEl, controller);
  refresh(Boolean(launch.shot));
})((globalThis.LastEdition = globalThis.LastEdition || {}));
