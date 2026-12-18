// DOM renderer for Title Screen, Composing Table (both face-up hands, broadsheets, settlement bar), and Win/Loss screens.
(function (LE) {
  'use strict';

  const {
    SUITS,
    renderSuitIconSvg,
    renderCardArtSvg,
    MAX_COLS,
    MAX_RETRACTIONS,
    editionHourLabel,
    previewCardOutcome,
  } = LE;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderColPips(cols) {
    const low = cols <= 2;
    let html = '<span class="col-pips" aria-hidden="true">';
    for (let i = 0; i < MAX_COLS; i++) {
      const cls = i < cols ? `col-pip filled${low ? ' low' : ''}` : 'col-pip';
      html += `<span class="${cls}"></span>`;
    }
    html += '</span>';
    return html;
  }

  function renderBroadsheet(side, isPlayer, maxRounds) {
    const badges = [];
    if (side.typoRisk) {
      badges.push('<span class="sheet-badge badge-risk">⚠ TYPO RISK</span>');
    } else if (side.factShield) {
      badges.push('<span class="sheet-badge badge-shield">★ FACT SHIELD</span>');
    } else {
      badges.push('<span class="sheet-badge badge-clean">PROOF CLEAN</span>');
    }
    if (side.lastSuit && SUITS[side.lastSuit]) {
      badges.push(`<span class="sheet-badge badge-last">LAST: ${SUITS[side.lastSuit].shapeGlyph} ${side.lastSuit}</span>`);
    } else if (side.lastSuit === 'RETRACTION') {
      badges.push('<span class="sheet-badge badge-risk">LAST: RETRACTED</span>');
    }

    let slotsHtml = '';
    const slotCount = Math.max(6, maxRounds);
    for (let i = 0; i < slotCount; i++) {
      const entry = side.frontPage[i];
      if (entry) {
        const suit = SUITS[entry.suit];
        slotsHtml += `
          <div class="fp-slot printed suit-slot-${suit.id}" style="border-color:${suit.color}">
            <div class="fp-slot-top bg-${suit.id}">
              <span>${suit.shapeGlyph} ${suit.label}</span>
              <span>${entry.cols}C</span>
            </div>
            <div class="fp-slot-title">${escapeHtml(entry.title)}</div>
            <div class="fp-slot-foot">
              <span class="fp-tag">${entry.tag ? escapeHtml(entry.tag) : `R${entry.round}`}</span>
              <span class="fp-gain">+${entry.gain}k</span>
            </div>
          </div>`;
      } else {
        slotsHtml += `<div class="fp-slot empty"><span class="empty-hour">${editionHourLabel(i + 1)}</span></div>`;
      }
    }

    const typosCls = side.retractions > 0 ? 'typos-tally has-typos' : 'typos-tally';

    return `
      <section class="broadsheet ${isPlayer ? 'broadsheet-you' : 'broadsheet-rival'}" aria-label="${escapeHtml(side.name)} front page">
        <div class="masthead-bar">
          <div class="paper-masthead-name">
            <span class="owner-pill">${isPlayer ? 'YOUR FRONT PAGE' : 'RIVAL FRONT PAGE'}</span>
            <span class="masthead-serif">${escapeHtml(side.name)}</span>
          </div>
          <div class="${typosCls}">TYPOS: ${side.retractions}/${MAX_RETRACTIONS}</div>
        </div>
        <div class="sheet-status-row">
          <div class="col-gauge">
            <span class="col-label">COLS ${side.cols}/${MAX_COLS}</span>
            ${renderColPips(side.cols)}
          </div>
          <div class="sheet-badges">${badges.join('')}</div>
        </div>
        <div class="frontpage-grid">${slotsHtml}</div>
      </section>`;
  }

  function counterAdviceForRivalCard(oppCard) {
    if (!oppCard) return 'Pick a story fragment to lead.';
    if (oppCard.suit === 'HEADLINE') {
      return '● PHOTO Upstages (+2 / Rival -3)';
    }
    if (oppCard.suit === 'PHOTO') {
      return '◆ BODY +2 · Avoid ✶ HEADLINE (-3)';
    }
    if (oppCard.suit === 'BODY') {
      return '⬢ AD +3 Dividend · Safe ✶ Window';
    }
    return '⬢ AD +3 · ● PHOTO +2 · Safe ✶';
  }

  function renderRivalCardPlate(card, rivalCols, isIntent) {
    const suit = SUITS[card.suit];
    const affordable = card.cols <= rivalCols;
    const cls = [
      'rival-hand-card',
      `suit-${suit.id}`,
      isIntent ? 'is-intent' : '',
      !affordable ? 'is-locked' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const roleLabel = isIntent ? 'Rival telegraphed next move' : 'Rival held card';
    return `
      <div
        class="${cls}"
        aria-label="${roleLabel}: ${suit.label} ${escapeHtml(card.title)}, +${card.value} readers, ${card.cols} columns"
      >
        <div class="rival-card-head bg-${suit.id}">
          <span class="rival-suit-chip">
            <span class="shape-badge shape-badge-sm">${renderSuitIconSvg(suit.id, 12)}</span>
            <span>${suit.label}</span>
          </span>
          <span class="rival-cost-pill">${card.cols} COL</span>
        </div>
        <div class="rival-card-body">
          <span class="rival-card-val">+${card.value}</span>
          <span class="rival-card-title">${escapeHtml(card.title)}</span>
        </div>
      </div>`;
  }

  function renderRivalZone(state) {
    const rival = state.rival;
    const intentIdx = rival.hand[rival.intentIndex] ? rival.intentIndex : 0;
    const intentCard = rival.hand[intentIdx] || null;

    let heldCardsHtml = '';
    for (let i = 0; i < rival.hand.length; i++) {
      if (i === intentIdx) continue;
      heldCardsHtml += renderRivalCardPlate(rival.hand[i], rival.cols, false);
    }

    let intentHtml = '';
    if (intentCard) {
      intentHtml = `
        <div class="rival-intent-slot">
          <div class="intent-callout">
            <span class="intent-eyebrow">RIVAL</span>
            <span class="intent-eyebrow">INTENT</span>
            <span class="intent-next">NEXT ▶</span>
          </div>
          ${renderRivalCardPlate(intentCard, rival.cols, true)}
        </div>`;
    }

    const statusChip = rival.typoRisk
      ? '<span class="meter-chip status-risk">⚠ Typo</span>'
      : rival.factShield
        ? '<span class="meter-chip status-shield">★ Shield</span>'
        : '';

    const counterHeader = intentCard
      ? `COUNTER vs ${SUITS[intentCard.suit].shapeGlyph} ${SUITS[intentCard.suit].label}`
      : 'COUNTER PLAY';

    return `
      <section class="rival-zone" aria-label="Opponent hand and telegraphed intent">
        <div class="rival-dossier">
          <span class="rival-tag">RIVAL HAND</span>
          <div class="rival-paper-title">The Daily Clarion</div>
          <div class="mini-meters"><span class="meter-chip">${rival.cols}/${MAX_COLS} Cols</span>${statusChip}</div>
        </div>
        <div class="rival-hand-strip">
          <div class="rival-held-fan" aria-label="Rival held dispatches">
            ${heldCardsHtml}
          </div>
          ${intentHtml}
        </div>
        <div class="counter-tip-box">
          <div class="counter-tip-title">${escapeHtml(counterHeader)}</div>
          <div class="counter-tip-main">${escapeHtml(counterAdviceForRivalCard(intentCard))}</div>
        </div>
      </section>`;
  }

  function renderSettlementSection(state) {
    const s = state.settlement;
    let barHtml = '';
    if (!s) {
      barHtml = `<div id="settlement-bar" class="settlement-bar is-prompt" role="status" aria-live="polite">7:00 PM PRESS OPEN — Select card (←/→ or 1-4) &amp; press ENTER or CLICK to print!</div>`;
    } else {
      const gainCls = s.retractionHit ? 'settle-gain is-typo' : 'settle-gain';
      const costPositive =
        s.costText.includes('Cleared') ||
        s.costText.includes('Shield next') ||
        s.costText.includes('Next Cols +');
      const costCls = costPositive ? 'settle-cost is-positive' : 'settle-cost';
      barHtml = `<div id="settlement-bar" class="settlement-bar" role="status" aria-live="polite"><span class="${gainCls}">${escapeHtml(s.gainText)}</span><span class="settle-divider"> | </span><span class="${costCls}">${escapeHtml(s.costText)}</span></div>`;
    }

    const flashHtml = state.flashMessage
      ? `<div class="settlement-sub flash-error">${escapeHtml(state.flashMessage)}</div>`
      : '';

    return `<div class="settlement-wrap">${barHtml}${flashHtml}</div>`;
  }

  function renderPlayerHand(state) {
    const cardsHtml = state.player.hand
      .map((card, idx) => {
        const suit = SUITS[card.suit];
        const preview = previewCardOutcome(state, card);
        const isFocused = idx === state.selectedIndex;
        const cls = [
          'story-card',
          `suit-${suit.id}`,
          isFocused ? 'is-focused' : '',
          !preview.affordable ? 'is-locked' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const ctaText = !preview.affordable ? 'LOCKED' : isFocused ? '⏎ PRINT' : 'CLICK';

        return `
          <button
            type="button"
            class="${cls}"
            data-card-index="${idx}"
            aria-label="Card ${idx + 1}: ${suit.label} ${escapeHtml(card.title)}, base +${card.value} readers, costs ${card.cols} columns. ${escapeHtml(preview.badge)}"
          >
            ${isFocused ? '<span class="focus-crown">▼ FOCUSED · ENTER</span>' : ''}
            <div class="card-banner">
              <span class="suit-chip">
                <span class="shape-badge">${renderSuitIconSvg(suit.id, 15)}</span>
                <span class="suit-chip-text">${suit.label} <span class="suit-cn">· ${suit.cn}</span></span>
              </span>
              <span class="cost-pill">${card.cols} COL</span>
            </div>
            <div class="card-hero">
              <div class="value-box">
                <span class="value-num">+${card.value}</span>
                <span class="value-caption">READERS</span>
              </div>
              ${renderCardArtSvg(card)}
            </div>
            <div class="card-story-block">
              <div class="story-kicker-rule"><span class="story-kicker">${escapeHtml(card.kicker)}</span></div>
              <div class="story-headline">${escapeHtml(card.title)}</div>
            </div>
            <div class="card-tactical-strip tone-${preview.tone}">
              ${escapeHtml(preview.badge)}
            </div>
            <div class="card-footer">
              <span class="key-badge">[${idx + 1}]</span>
              <span class="play-cta-tag">${ctaText}</span>
            </div>
          </button>`;
      })
      .join('');

    return `<section class="hand-zone" aria-label="Your story fragment hand">${cardsHtml}</section>`;
  }

  function renderTopBar(state) {
    const roundText =
      state.screen === 'title'
        ? 'MIDNIGHT PRESS DUEL'
        : `ROUND ${Math.min(state.round, state.maxRounds)} / ${state.maxRounds} · ${editionHourLabel(state.round)}`;

    return `
      <header class="press-topbar">
        <div class="brand-cluster">
          <span class="brand-seal">末版印刷</span>
          <span class="brand-title">LAST EDITION</span>
          <span class="round-pill">${escapeHtml(roundText)}</span>
        </div>
        <div class="scoreboard-pill" aria-label="Circulation score">
          <div class="score-side score-you">
            <span class="score-label">YOU</span>
            <span class="score-num">${state.player.readers}k</span>
          </div>
          <span class="score-vs">VS</span>
          <div class="score-side score-rival">
            <span class="score-num">${state.rival.readers}k</span>
            <span class="score-label">RIVAL</span>
          </div>
        </div>
        <div class="controls-hint">
          <span class="kbd-chip">←/→</span><span class="kbd-chip">1-4</span> Select
          <span class="kbd-chip">Enter</span> Print
          <span class="kbd-chip">R</span> Restart
        </div>
      </header>`;
  }

  function renderStoneBackdrop() {
    return `
      <div class="stone-backdrop" aria-hidden="true">
        <span class="chase-corner tl"></span>
        <span class="chase-corner tr"></span>
        <span class="chase-corner bl"></span>
        <span class="chase-corner br"></span>
        <div class="ghost-proof ghost-left">
          <div class="ghost-mast">THE MIDNIGHT HERALD · GALLEY PROOF</div>
          <div class="ghost-banner">LATE WIRE · COMPOSING STONE</div>
          <div class="ghost-cols"><span></span><span></span><span></span></div>
        </div>
        <div class="ghost-proof ghost-right">
          <div class="ghost-mast">THE DAILY CLARION · RIVAL EDITION</div>
          <div class="ghost-banner">PRESS RUN · TWELVE O'CLOCK</div>
          <div class="ghost-cols"><span></span><span></span><span></span></div>
        </div>
      </div>`;
  }

  function renderTitleScreen(state) {
    const suitSpecs = {
      HEADLINE: {
        cols: '3–4 COL',
        stat: '+8 to +10k READERS',
        copy: 'Massive lead, but arms <em>Typo Risk</em> (-7k if you rush a 2nd unverified Headline).',
      },
      BODY: {
        cols: '2 COL',
        stat: '+4 to +5k READERS',
        copy: '<em>Follow-Up ×2</em> after Headline &amp; clears Typo Risk, or banks <em>Fact Shield</em> (+4 Serial).',
      },
      PHOTO: {
        cols: '2–3 COL',
        stat: '+5 to +6k READERS',
        copy: '<em>Upstages</em> Rival Headline (+2k / -3k) &amp; chains <em>Photo Spread (+4k)</em>.',
      },
      AD: {
        cols: '1 COL',
        stat: '+2 to +3k READERS',
        copy: 'Restores <em>+3 Bonus Columns</em> next hour, clears Typo Risk, +3 Dividend vs quiet press.',
      },
    };

    const suitCards = Object.values(SUITS)
      .map((s) => {
        const spec = suitSpecs[s.id];
        return `
        <div class="suit-guide-card suit-${s.id}">
          <div class="suit-guide-head bg-${s.id}">
            <span class="suit-guide-title">
              <span class="shape-badge shape-badge-sm">${renderSuitIconSvg(s.id, 13)}</span>
              <span>${s.label} <span class="suit-cn">· ${s.cn}</span></span>
            </span>
            <span class="guide-col-chip">${spec.cols}</span>
          </div>
          <div class="suit-guide-stat">${spec.stat}</div>
          <div class="suit-guide-body">${spec.copy}</div>
        </div>`;
      })
      .join('');

    return `
      ${renderTopBar(state)}
      <main class="overlay-stage">
        ${renderStoneBackdrop()}
        <article class="title-sheet" aria-label="Last Edition title screen">
          <div class="title-top-rule">
            <span>VOL. XCII · NO. 1218 · LATE NIGHT COMPOSING ROOM</span>
            <span class="title-edition-star">✦ SPECIAL MIDNIGHT EXTRA ✦</span>
            <span>6 PRESS HOURS TO DAWN · SEED #${state.seed}</span>
          </div>
          <div class="title-hero">
            <div class="title-ear-box" aria-hidden="true">
              <span class="ear-kicker">NIGHT SHIFT</span>
              <strong class="ear-main">6 HOURS</strong>
              <span class="ear-sub">7 PM – 12 AM</span>
            </div>
            <div class="title-masthead-center">
              <div class="title-kicker-line"><span>THE MIDNIGHT HERALD</span> · <span>FRONT-PAGE TYPESETTING DUEL</span></div>
              <h1 class="title-main-h1">LAST EDITION</h1>
              <div class="title-sub">Assemble the Winning Front Page Before Midnight Press Time</div>
            </div>
            <div class="vermilion-stamp">
              <div class="vermilion-cn">末版印刷</div>
              <div class="vermilion-en">DEADLINE DUEL</div>
            </div>
          </div>
          <div class="suit-showcase">${suitCards}</div>
          <div class="rules-ribbon">
            <div class="rule-item">
              <span class="wire-pill">PRESS GOAL</span>
              <span>Out-circulate <em>The Daily Clarion</em> across 6 press hours (3 Retractions = Libel Shutdown).</span>
            </div>
            <div class="rule-divider" aria-hidden="true"></div>
            <div class="rule-item">
              <span class="wire-pill">RIVAL WIRE</span>
              <span>Read Rival Hand &amp; counter their highlighted <strong>NEXT ▶</strong> Intent plate!</span>
            </div>
          </div>
          <div class="cta-row">
            <button type="button" id="start-btn" class="primary-press-btn" data-action="start">
              <span class="btn-star" aria-hidden="true">✦</span>
              <span>START PRESS RUN · [ENTER / SPACE]</span>
              <span class="btn-star" aria-hidden="true">✦</span>
            </button>
          </div>
        </article>
      </main>`;
  }

  function renderEndScreen(state) {
    const isWin = state.screen === 'win';
    const ribbons = isWin
      ? Array.from({ length: 18 }, (_, i) => {
          const colors = ['#ffd166', '#c82822', '#1d7548', '#1b5a94', '#f5ecda'];
          const sideLeft = i % 2 === 0 ? 2 + ((i * 3) % 11) : 87 + ((i * 3) % 10);
          const topPct = 6 + ((i * 17) % 82);
          const rot = ((i * 43) % 140) - 70;
          const delay = ((i * 0.23) % 2.4).toFixed(2);
          return `<span class="confetti-ribbon" style="left:${sideLeft}%;top:${topPct}%;transform:rotate(${rot}deg);background:${colors[i % colors.length]};animation-delay:-${delay}s"></span>`;
        }).join('')
      : '';

    return `
      ${renderTopBar(state)}
      <main class="overlay-stage">
        ${renderStoneBackdrop()}
        ${ribbons}
        <article class="end-sheet ${isWin ? 'end-win' : 'end-loss'}" aria-label="${isWin ? 'Victory screen' : 'Defeat screen'}">
          <div class="end-banner">
            <div>
              <div class="end-kicker">${isWin ? 'EXTRA! EXTRA! · 末版大捷' : 'PRESS TIME DEFEAT · 号角夺魁'}</div>
              <h1 class="end-headline">${isWin ? 'MORNING EDITION TRIUMPH!' : 'SCOOPED AT PRESS TIME!'}</h1>
            </div>
            <div class="vermilion-stamp end-stamp">
              <div class="end-stamp-text">${isWin ? 'SOLD OUT' : 'OUTSOLD'}</div>
            </div>
          </div>
          <div class="end-reason-bar">${escapeHtml(state.endReason)}</div>
          <div class="end-tally-grid">
            <div class="tally-box">
              <div>
                <div class="tally-header">CIRCULATION AUDIT</div>
                <div class="tally-big-score">
                  <span>YOUR HERALD</span>
                  <strong>${state.player.readers}k</strong>
                </div>
                <div class="tally-big-score rival-line">
                  <span>RIVAL CLARION</span>
                  <strong>${state.rival.readers}k</strong>
                </div>
              </div>
              <div class="tally-meta">
                <div><span>Top Story</span><strong>${escapeHtml(state.bestPlayNote || 'None')}</strong></div>
                <div><span>Retractions</span><strong>${state.player.retractions} / ${MAX_RETRACTIONS}</strong></div>
                <div><span>Edition Seed</span><strong>#${state.seed}</strong></div>
              </div>
            </div>
            ${renderBroadsheet(state.player, true, state.maxRounds)}
          </div>
          <div class="end-settlement-note">
            ${state.settlement ? `Final Hour Settlement — ${escapeHtml(state.settlement.barText)}` : ''}
          </div>
          <div class="cta-row">
            <button type="button" id="restart-btn" class="primary-press-btn" data-action="restart">
              <span class="btn-star" aria-hidden="true">✦</span>
              <span>PRINT NEW EDITION · [R / ENTER]</span>
              <span class="btn-star" aria-hidden="true">✦</span>
            </button>
            <button type="button" id="new-seed-btn" class="secondary-press-btn" data-action="new-seed">
              NEXT NIGHT'S WIRE · [N]
            </button>
          </div>
        </article>
      </main>`;
  }

  function renderApp(rootEl, state, options) {
    const opts = options || {};
    if (opts.staticShot) {
      rootEl.classList.add('static-shot');
    } else {
      rootEl.classList.remove('static-shot');
    }

    if (state.screen === 'title') {
      rootEl.innerHTML = renderTitleScreen(state);
      const btn = rootEl.querySelector('#start-btn');
      if (btn) btn.focus({ preventScroll: true });
      return;
    }

    if (state.screen === 'win' || state.screen === 'loss') {
      rootEl.innerHTML = renderEndScreen(state);
      const btn = rootEl.querySelector('#restart-btn');
      if (btn) btn.focus({ preventScroll: true });
      return;
    }

    rootEl.innerHTML = `
      ${renderTopBar(state)}
      <main class="table-stage">
        ${renderRivalZone(state)}
        <div class="broadsheets-row">
          ${renderBroadsheet(state.player, true, state.maxRounds)}
          ${renderBroadsheet(state.rival, false, state.maxRounds)}
        </div>
        ${renderSettlementSection(state)}
        ${renderPlayerHand(state)}
      </main>`;

    const focusedCardEl = rootEl.querySelector('.story-card.is-focused');
    if (focusedCardEl) {
      focusedCardEl.focus({ preventScroll: true });
    }
  }

  LE.renderApp = renderApp;
})((globalThis.LastEdition = globalThis.LastEdition || {}));
