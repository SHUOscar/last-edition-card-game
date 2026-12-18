// Keyboard and mouse input controller (pure keyboard loop + click/hover support).
(function (LE) {
  'use strict';

  const { firstPlayableIndex, previewCardOutcome } = LE;

  function cyclePlayableIndex(state, dir) {
    const hand = state.player.hand;
    if (hand.length === 0) return 0;
    let idx = state.selectedIndex;
    for (let step = 0; step < hand.length; step++) {
      idx = (idx + dir + hand.length) % hand.length;
      if (hand[idx].cols <= state.player.cols) {
        return idx;
      }
    }
    return firstPlayableIndex(state.player);
  }

  function attachInput(rootEl, controller) {
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const state = controller.getState();
      const key = e.key;

      // Instant keyboard restart from ANY state straight to Round 1 with playable card focused
      if (key === 'r' || key === 'R') {
        e.preventDefault();
        controller.restartToTable();
        return;
      }

      if (key === 'n' || key === 'N') {
        if (state.screen === 'win' || state.screen === 'loss') {
          e.preventDefault();
          controller.nextSeedToTable();
          return;
        }
      }

      if (state.screen === 'title') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          controller.startFromTitle();
        }
        return;
      }

      if (state.screen === 'win' || state.screen === 'loss') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          controller.restartToTable();
        } else if (key === 'Escape') {
          e.preventDefault();
          controller.goToTitle();
        }
        return;
      }

      // Playing state
      if (key === 'ArrowLeft' || key === 'ArrowUp') {
        e.preventDefault();
        controller.selectCard(cyclePlayableIndex(state, -1));
        return;
      }

      if (key === 'ArrowRight' || key === 'ArrowDown') {
        e.preventDefault();
        controller.selectCard(cyclePlayableIndex(state, 1));
        return;
      }

      if (key >= '1' && key <= '4') {
        e.preventDefault();
        const idx = Number(key) - 1;
        if (idx < state.player.hand.length) {
          const card = state.player.hand[idx];
          if (card.cols <= state.player.cols) {
            controller.selectCard(idx);
          } else {
            controller.flashOverset(idx);
          }
        }
        return;
      }

      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        controller.playFocused();
        return;
      }

      if (key === 'Escape') {
        e.preventDefault();
        controller.goToTitle();
      }
    });

    // Mouse click delegation
    rootEl.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const action = actionBtn.getAttribute('data-action');
        if (action === 'start') controller.startFromTitle();
        else if (action === 'restart') controller.restartToTable();
        else if (action === 'new-seed') controller.nextSeedToTable();
        return;
      }

      const cardBtn = e.target.closest('[data-card-index]');
      if (cardBtn) {
        const idx = Number.parseInt(cardBtn.getAttribute('data-card-index'), 10);
        if (Number.isFinite(idx)) {
          const state = controller.getState();
          const card = state.player.hand[idx];
          if (!card) return;
          const preview = previewCardOutcome(state, card);
          if (!preview.affordable) {
            controller.flashOverset(idx);
            return;
          }
          controller.selectAndPlay(idx);
        }
      }
    });
  }

  LE.attachInput = attachInput;
})((globalThis.LastEdition = globalThis.LastEdition || {}));
