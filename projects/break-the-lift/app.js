(function () {
  'use strict';

  const sim = window.BreakTheLiftSim;
  if (!sim) {
    throw new Error('BreakTheLiftSim failed to load from sim.js');
  }

  const { FAULTS, FIXES, DEMO_SCENARIO, runScenario } = sim;
  const FAULT_MAP = new Map(FAULTS.map((f) => [f.id, f]));
  const FIX_MAP = new Map(FIXES.map((f) => [f.id, f]));

  const FLOOR_STEP_PX = 98;
  const SHAFT_HEIGHT_PX = 392;
  const CAR_HEIGHT_PX = 82;
  const STEP_DELAY_MS = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 40 : 620;

  const DEFAULT_EMPTY_HTML =
    'Choose faults (or leave empty for a baseline trip), then press <strong>Run scenario</strong> to watch all 7 safeguards step through in order.';
  const INVALIDATED_MESSAGE =
    'Faults changed — run the scenario again to see the new result.';

  const state = {
    faultStack: [],
    selectedFix: null,
    originalResult: null,
    replayResult: null,
    isPlaying: false,
    playbackToken: 0,
    playbackTimer: null,
    playbackRun: null,
    playbackMode: null,
    playbackIndex: -1,
    invalidated: false,
  };

  // DOM refs
  const faultTogglesEl = document.getElementById('fault-toggles');
  const stackCountEl = document.getElementById('stack-count');
  const stackListEl = document.getElementById('stack-list');
  const stackEmptyEl = document.getElementById('stack-empty');
  const clearStackBtn = document.getElementById('clear-stack-btn');
  const demoBtn = document.getElementById('demo-btn');
  const runBtn = document.getElementById('run-btn');

  const shaftFrameEl = document.getElementById('shaft-frame');
  const floorLedEl = document.getElementById('floor-led');
  const powerBadgeEl = document.getElementById('power-badge');
  const modeBadgeEl = document.getElementById('mode-badge');
  const liftCarEl = document.getElementById('lift-car');
  const hoistCableEl = document.getElementById('hoist-cable');
  const playbackStatusEl = document.getElementById('playback-status');
  const playbackTimeEl = document.getElementById('playback-time');
  const progressFillEl = document.getElementById('progress-fill');
  const skipBtn = document.getElementById('skip-btn');

  const timelineListEl = document.getElementById('timeline-list');
  const timelineEmptyEl = document.getElementById('timeline-empty');
  const resultCardEl = document.getElementById('result-card');
  const resultOutcomeBadgeEl = document.getElementById('result-outcome-badge');
  const resultJourneyBadgeEl = document.getElementById('result-journey-badge');
  const resultHazardBadgeEl = document.getElementById('result-hazard-badge');
  const resultHeadlineEl = document.getElementById('result-headline');
  const resultTurningPointEl = document.getElementById('result-turning-point');
  const resultExplanationEl = document.getElementById('result-explanation');

  const replayLockNoteEl = document.getElementById('replay-lock-note');
  const replayFieldsetEl = document.getElementById('replay-fieldset');
  const fixOptionsEl = document.getElementById('fix-options');
  const replayBtn = document.getElementById('replay-btn');
  const viewOriginalBtn = document.getElementById('view-original-btn');

  const comparisonAreaEl = document.getElementById('comparison-area');
  const diffSummaryEl = document.getElementById('diff-summary');
  const compareOriginalEl = document.getElementById('compare-original');
  const compareReplayEl = document.getElementById('compare-replay');
  const origFixPillEl = document.getElementById('orig-fix-pill');
  const origOutcomeEl = document.getElementById('orig-outcome');
  const origJourneyEl = document.getElementById('orig-journey');
  const origTpEl = document.getElementById('orig-tp');
  const repFixPillEl = document.getElementById('rep-fix-pill');
  const repOutcomeEl = document.getElementById('rep-outcome');
  const repJourneyEl = document.getElementById('rep-journey');
  const repTpEl = document.getElementById('rep-tp');

  function formatFloor(floorNum) {
    if (floorNum === 0) return 'G';
    if (floorNum === 1.5) return '1–2';
    return String(floorNum);
  }

  function formatResultLabel(result) {
    if (result === 'acted') return 'Acted';
    if (result === 'failed') return 'Failed';
    return 'Not needed';
  }

  function formatJourneyLabel(journey) {
    if (journey === 'succeeded') return 'Journey succeeded';
    if (journey === 'failed') return 'Journey failed';
    return 'Journey interrupted';
  }

  function formatOutcomeText(outcome) {
    return outcome === 'trapped' ? 'TRAPPED' : 'NOT TRAPPED';
  }

  function cancelPlayback() {
    state.playbackToken += 1;
    if (state.playbackTimer !== null) {
      window.clearTimeout(state.playbackTimer);
      state.playbackTimer = null;
    }
    state.isPlaying = false;
    state.playbackRun = null;
    state.playbackMode = null;
    state.playbackIndex = -1;
    skipBtn.hidden = true;
  }

  function renderFaultControls() {
    faultTogglesEl.innerHTML = '';
    const activeSet = new Set(state.faultStack);

    for (const fault of FAULTS) {
      const isActive = activeSet.has(fault.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fault-toggle';
      btn.dataset.faultId = fault.id;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');

      const copy = document.createElement('span');
      copy.className = 'fault-toggle-copy';

      const name = document.createElement('span');
      name.className = 'fault-name';
      name.textContent = fault.label;

      const desc = document.createElement('span');
      desc.className = 'fault-desc';
      desc.textContent = fault.description;

      copy.appendChild(name);
      copy.appendChild(desc);

      const pill = document.createElement('span');
      pill.className = 'fault-state';
      pill.textContent = isActive ? 'Added' : 'Add';

      btn.appendChild(copy);
      btn.appendChild(pill);

      btn.addEventListener('click', () => toggleFault(fault.id));
      faultTogglesEl.appendChild(btn);
    }
  }

  function renderStackList() {
    stackCountEl.textContent = String(state.faultStack.length);
    stackListEl.innerHTML = '';

    const hasFaults = state.faultStack.length > 0;
    stackEmptyEl.hidden = hasFaults;
    clearStackBtn.hidden = !hasFaults;

    state.faultStack.forEach((faultId, idx) => {
      const fault = FAULT_MAP.get(faultId);
      const li = document.createElement('li');
      li.className = 'stack-item';

      const left = document.createElement('span');
      left.className = 'stack-item-left';

      const num = document.createElement('span');
      num.className = 'stack-num';
      num.textContent = `#${idx + 1}`;

      const label = document.createElement('span');
      label.className = 'stack-item-name';
      label.textContent = fault.label;

      left.appendChild(num);
      left.appendChild(label);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'stack-remove';
      removeBtn.textContent = 'Remove';
      removeBtn.setAttribute('aria-label', `Remove ${fault.label} from stack`);
      removeBtn.addEventListener('click', () => removeFault(faultId));

      li.appendChild(left);
      li.appendChild(removeBtn);
      stackListEl.appendChild(li);
    });
  }

  function renderFixOptions() {
    fixOptionsEl.innerHTML = '';
    for (const fix of FIXES) {
      const targetFault = FAULT_MAP.get(fix.fixesFault);
      const label = document.createElement('label');
      label.className = 'fix-option';

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'one-fix';
      input.value = fix.id;
      input.checked = state.selectedFix === fix.id;
      input.addEventListener('change', () => {
        state.selectedFix = fix.id;
        updateControls();
      });

      const body = document.createElement('span');
      body.className = 'fix-card-body';

      const titleRow = document.createElement('span');
      titleRow.className = 'fix-title-row';

      const name = document.createElement('span');
      name.className = 'fix-name';
      name.textContent = fix.label;

      const target = document.createElement('span');
      target.className = 'fix-target';
      target.textContent = `Fixes: ${targetFault.shortLabel}`;

      titleRow.appendChild(name);
      titleRow.appendChild(target);

      const desc = document.createElement('span');
      desc.className = 'fix-desc';
      desc.textContent = fix.description;

      body.appendChild(titleRow);
      body.appendChild(desc);

      label.appendChild(input);
      label.appendChild(body);
      fixOptionsEl.appendChild(label);
    }
  }

  function clearDisplayedOutputs() {
    timelineListEl.innerHTML = '';

    resultCardEl.hidden = true;
    resultCardEl.className = 'result-card';
    resultOutcomeBadgeEl.textContent = '';
    resultJourneyBadgeEl.textContent = '';
    resultHazardBadgeEl.hidden = true;
    resultHeadlineEl.textContent = '';
    resultTurningPointEl.textContent = '';
    resultExplanationEl.textContent = '';

    comparisonAreaEl.hidden = true;
    diffSummaryEl.textContent = '';
    origFixPillEl.textContent = '';
    origOutcomeEl.textContent = '';
    origJourneyEl.textContent = '';
    origTpEl.textContent = '';
    repFixPillEl.textContent = '';
    repOutcomeEl.textContent = '';
    repJourneyEl.textContent = '';
    repTpEl.textContent = '';
  }

  function hasAnyRunState() {
    return (
      state.isPlaying ||
      state.playbackRun !== null ||
      state.originalResult !== null ||
      state.replayResult !== null ||
      !resultCardEl.hidden ||
      timelineListEl.children.length > 0
    );
  }

  function invalidatePreviousRun(promptMessage) {
    const hadRun = hasAnyRunState();
    cancelPlayback();
    state.originalResult = null;
    state.replayResult = null;
    clearDisplayedOutputs();

    if (hadRun || state.invalidated) {
      state.invalidated = true;
      timelineEmptyEl.hidden = false;
      timelineEmptyEl.classList.add('is-invalidated');
      timelineEmptyEl.textContent = promptMessage || INVALIDATED_MESSAGE;
      resetShaftIdle(true);
    } else {
      timelineEmptyEl.hidden = false;
      timelineEmptyEl.classList.remove('is-invalidated');
      timelineEmptyEl.innerHTML = DEFAULT_EMPTY_HTML;
      resetShaftIdle(false);
    }

    updateControls();
  }

  function toggleFault(faultId) {
    const idx = state.faultStack.indexOf(faultId);
    if (idx === -1) {
      state.faultStack.push(faultId);
    } else {
      state.faultStack.splice(idx, 1);
    }
    invalidatePreviousRun(INVALIDATED_MESSAGE);
    renderFaultControls();
    renderStackList();
  }

  function removeFault(faultId) {
    const idx = state.faultStack.indexOf(faultId);
    if (idx !== -1) {
      state.faultStack.splice(idx, 1);
      invalidatePreviousRun(INVALIDATED_MESSAGE);
      renderFaultControls();
      renderStackList();
    }
  }

  function updateControls() {
    const busy = state.isPlaying;
    const unlocked = !busy && state.originalResult !== null;

    runBtn.disabled = busy;
    runBtn.textContent =
      busy && state.playbackMode === 'original' ? 'Running…' : 'Run scenario';
    demoBtn.disabled = busy;

    replayFieldsetEl.disabled = !unlocked;
    replayBtn.disabled = !unlocked || !state.selectedFix;
    replayBtn.textContent =
      busy && state.playbackMode === 'replay' ? 'Replaying…' : 'Replay with one fix';

    viewOriginalBtn.disabled = busy;
    viewOriginalBtn.hidden = state.replayResult === null;

    if (busy) {
      replayLockNoteEl.textContent =
        'Playback in progress — one-fix replay unlocks after the final timeline event and result appear.';
    } else if (!state.originalResult) {
      replayLockNoteEl.textContent = state.invalidated
        ? 'Faults changed — run the scenario again to unlock one-fix replay.'
        : 'Run a scenario first to unlock one-fix replay.';
    } else if (!state.selectedFix) {
      replayLockNoteEl.textContent =
        'Pick exactly one fix below to replay the exact same fault stack.';
    } else {
      const fixObj = FIX_MAP.get(state.selectedFix);
      replayLockNoteEl.textContent = `Ready to replay the identical fault stack with only "${fixObj.label}" applied.`;
    }
  }

  function setPowerBadge(power) {
    powerBadgeEl.className = 'power-badge';
    if (power === 'cut') {
      powerBadgeEl.classList.add('power-cut');
      powerBadgeEl.textContent = 'Power cut';
    } else if (power === 'ard') {
      powerBadgeEl.classList.add('power-ard');
      powerBadgeEl.textContent = 'ARD rescue';
    } else if (power === 'generator') {
      powerBadgeEl.classList.add('power-generator');
      powerBadgeEl.textContent = 'Generator ON';
    } else {
      powerBadgeEl.classList.add('power-mains');
      powerBadgeEl.textContent = 'Mains OK';
    }
  }

  function applyShaftCue(visual, timeSec) {
    const stepOffsetPx = visual.tripHazard ? 11 : 0;
    const carY = -(visual.carFloor * FLOOR_STEP_PX + stepOffsetPx);
    const carTopFromShaftTop = SHAFT_HEIGHT_PX - 5 - CAR_HEIGHT_PX + carY;
    const cableScale = Math.max(0.05, Math.min(1, carTopFromShaftTop / SHAFT_HEIGHT_PX));

    liftCarEl.style.transform = `translateY(${carY}px)`;
    hoistCableEl.style.transform = `translateX(-50%) scaleY(${cableScale.toFixed(4)})`;

    liftCarEl.dataset.doors = visual.doors;
    liftCarEl.dataset.power = visual.power;
    liftCarEl.dataset.alarm = visual.alarm ? 'true' : 'false';
    liftCarEl.dataset.buzzer = visual.buzzer ? 'true' : 'false';
    liftCarEl.dataset.hazard = visual.tripHazard ? 'true' : 'false';

    floorLedEl.textContent = formatFloor(visual.carFloor);
    setPowerBadge(visual.power);
    playbackStatusEl.textContent = visual.statusLabel;
    playbackTimeEl.textContent = `T+${timeSec}s`;

    shaftFrameEl.setAttribute(
      'aria-label',
      `Lift at floor ${formatFloor(visual.carFloor)}, power ${visual.power}, doors ${visual.doors}${visual.alarm ? ', emergency alarm active' : ''}${visual.tripHazard ? ', trip hazard step visible' : ''}`
    );
  }

  function resetShaftIdle(isInvalidated) {
    applyShaftCue(
      {
        carFloor: 0,
        doors: 'open',
        power: 'mains',
        alarm: false,
        buzzer: false,
        trapped: false,
        tripHazard: false,
        statusLabel: isInvalidated ? 'Run again to update' : 'Ready to run',
      },
      0
    );
    modeBadgeEl.textContent = isInvalidated ? 'Invalidated' : 'Standby';
    progressFillEl.style.width = '0%';
    skipBtn.hidden = true;
  }

  function buildTimelineItem(ev, isActive) {
    const li = document.createElement('li');
    li.className = `timeline-item res-${ev.result}${isActive ? ' is-active' : ''}`;

    const timeEl = document.createElement('span');
    timeEl.className = 'timeline-time';
    timeEl.textContent = `T+${ev.time}s`;

    const body = document.createElement('div');
    body.className = 'timeline-body';

    const top = document.createElement('div');
    top.className = 'timeline-top';

    const actor = document.createElement('span');
    actor.className = 'timeline-actor';
    actor.textContent = `${ev.step}. ${ev.actor}`;

    const badge = document.createElement('span');
    badge.className = `res-badge res-badge-${ev.result}`;
    badge.textContent = formatResultLabel(ev.result);

    top.appendChild(actor);
    top.appendChild(badge);

    const action = document.createElement('p');
    action.className = 'timeline-action';
    action.textContent = ev.action;

    body.appendChild(top);
    body.appendChild(action);

    li.appendChild(timeEl);
    li.appendChild(body);
    return li;
  }

  function renderResultCard(res) {
    resultCardEl.hidden = false;
    resultCardEl.className = 'result-card';
    if (res.outcome === 'trapped') {
      resultCardEl.classList.add('outcome-trapped');
    } else {
      resultCardEl.classList.add('outcome-not-trapped');
      if (res.tripHazard || res.journey === 'failed') {
        resultCardEl.classList.add('has-warning');
      }
    }

    resultOutcomeBadgeEl.textContent = formatOutcomeText(res.outcome);
    resultJourneyBadgeEl.textContent = formatJourneyLabel(res.journey);
    resultHazardBadgeEl.hidden = !res.tripHazard;
    resultHeadlineEl.textContent = res.headline;
    resultTurningPointEl.textContent = res.turningPoint;
    resultExplanationEl.textContent = res.explanation;
  }

  function applyCompareCardTone(el, res) {
    el.className = 'compare-card';
    if (res.outcome === 'trapped') {
      el.classList.add('card-trapped');
    } else if (res.tripHazard || res.journey === 'failed') {
      el.classList.add('card-warning');
    } else {
      el.classList.add('card-not-trapped');
    }
  }

  function renderComparison(orig, rep) {
    comparisonAreaEl.hidden = false;
    viewOriginalBtn.hidden = false;

    const changed = orig.outcome !== rep.outcome || orig.journey !== rep.journey || orig.tripHazard !== rep.tripHazard;
    const faultNames =
      orig.faults.length === 0
        ? 'No faults'
        : orig.faults.map((id) => FAULT_MAP.get(id).shortLabel).join(' + ');

    if (orig.outcome !== rep.outcome) {
      diffSummaryEl.textContent = `${faultNames}: ${formatOutcomeText(orig.outcome)} → ${formatOutcomeText(rep.outcome)} by changing only "${rep.fixLabel}".`;
    } else if (changed) {
      diffSummaryEl.textContent = `${faultNames}: outcome stayed ${formatOutcomeText(rep.outcome)}, journey changed from ${orig.journey} to ${rep.journey} using only "${rep.fixLabel}".`;
    } else {
      diffSummaryEl.textContent = `${faultNames}: outcome stayed ${formatOutcomeText(rep.outcome)} — "${rep.fixLabel}" alone did not resolve the blocking fault.`;
    }

    applyCompareCardTone(compareOriginalEl, orig);
    origFixPillEl.textContent = 'No fix';
    origOutcomeEl.textContent = formatOutcomeText(orig.outcome);
    origJourneyEl.textContent =
      formatJourneyLabel(orig.journey) + (orig.tripHazard ? ' · Trip hazard' : '');
    origTpEl.textContent = `Turning point: ${orig.turningPoint}`;

    applyCompareCardTone(compareReplayEl, rep);
    repFixPillEl.textContent = `Fix: ${rep.fixLabel}`;
    repOutcomeEl.textContent = formatOutcomeText(rep.outcome);
    repJourneyEl.textContent =
      formatJourneyLabel(rep.journey) + (rep.tripHazard ? ' · Trip hazard' : '');
    repTpEl.textContent = `Turning point: ${rep.turningPoint}`;
  }

  function finishPlayback(token) {
    if (!state.playbackRun || (token !== undefined && token !== state.playbackToken)) {
      return;
    }

    const res = state.playbackRun;
    const mode = state.playbackMode;
    cancelPlayback();

    timelineListEl.innerHTML = '';
    res.timeline.forEach((ev, idx) => {
      timelineListEl.appendChild(buildTimelineItem(ev, idx === res.timeline.length - 1));
    });
    const lastEv = res.timeline[res.timeline.length - 1];
    applyShaftCue(lastEv.visual, lastEv.time);
    progressFillEl.style.width = '100%';
    skipBtn.hidden = true;

    renderResultCard(res);

    if (mode === 'original') {
      state.originalResult = res;
      if (state.replayResult) {
        renderComparison(state.originalResult, state.replayResult);
      }
    } else if (mode === 'replay' && state.originalResult) {
      state.replayResult = res;
      renderComparison(state.originalResult, state.replayResult);
    } else if (mode === 'rewatch' && state.originalResult && state.replayResult) {
      renderComparison(state.originalResult, state.replayResult);
    }

    updateControls();
  }

  function stepPlayback(token) {
    if (!state.isPlaying || !state.playbackRun || token !== state.playbackToken) {
      return;
    }

    const res = state.playbackRun;
    state.playbackIndex += 1;
    if (state.playbackIndex >= res.timeline.length) {
      finishPlayback(token);
      return;
    }

    const ev = res.timeline[state.playbackIndex];
    timelineListEl.innerHTML = '';
    for (let i = 0; i <= state.playbackIndex; i += 1) {
      timelineListEl.appendChild(
        buildTimelineItem(res.timeline[i], i === state.playbackIndex)
      );
    }

    applyShaftCue(ev.visual, ev.time);
    const pct = Math.round(((state.playbackIndex + 1) / res.timeline.length) * 100);
    progressFillEl.style.width = `${pct}%`;

    state.playbackTimer = window.setTimeout(() => stepPlayback(token), STEP_DELAY_MS);
  }

  function playScenario(res, modeLabel, mode) {
    cancelPlayback();
    const token = state.playbackToken;
    state.isPlaying = true;
    state.playbackRun = res;
    state.playbackMode = mode;
    state.playbackIndex = -1;

    timelineEmptyEl.hidden = true;
    timelineEmptyEl.classList.remove('is-invalidated');
    timelineListEl.innerHTML = '';
    resultCardEl.hidden = true;
    comparisonAreaEl.hidden = true;
    modeBadgeEl.textContent = modeLabel;
    skipBtn.hidden = false;
    progressFillEl.style.width = '0%';

    applyShaftCue(
      {
        carFloor: 0,
        doors: 'open',
        power: 'mains',
        alarm: false,
        buzzer: false,
        trapped: false,
        tripHazard: false,
        statusLabel: 'Starting checks',
      },
      0
    );

    updateControls();
    stepPlayback(token);
  }

  function handleRunOriginal() {
    if (state.isPlaying) return;
    const res = runScenario(state.faultStack, null);
    state.originalResult = null;
    state.replayResult = null;
    state.invalidated = false;
    clearDisplayedOutputs();
    playScenario(res, 'Original run', 'original');
  }

  function handleDemo() {
    if (state.isPlaying) return;
    invalidatePreviousRun(INVALIDATED_MESSAGE);
    state.invalidated = false;
    state.faultStack = Array.from(DEMO_SCENARIO.faults);
    state.selectedFix = DEMO_SCENARIO.recommendedFix;
    renderFaultControls();
    renderStackList();
    renderFixOptions();
    handleRunOriginal();
  }

  function handleReplayWithFix() {
    if (state.isPlaying || !state.originalResult || !state.selectedFix) return;
    const replayRes = runScenario(state.originalResult.faults, state.selectedFix);
    state.replayResult = null;
    playScenario(replayRes, 'One-fix replay', 'replay');
  }

  function handleRewatchOriginal() {
    if (state.isPlaying || !state.originalResult) return;
    playScenario(state.originalResult, 'Original run', 'rewatch');
  }

  function handleClearStack() {
    state.faultStack = [];
    invalidatePreviousRun(INVALIDATED_MESSAGE);
    renderFaultControls();
    renderStackList();
  }

  // Wire listeners
  demoBtn.addEventListener('click', handleDemo);
  runBtn.addEventListener('click', handleRunOriginal);
  clearStackBtn.addEventListener('click', handleClearStack);
  replayBtn.addEventListener('click', handleReplayWithFix);
  viewOriginalBtn.addEventListener('click', handleRewatchOriginal);
  skipBtn.addEventListener('click', () => finishPlayback(state.playbackToken));

  // Initial render
  renderFaultControls();
  renderStackList();
  renderFixOptions();
  resetShaftIdle(false);
  updateControls();
})();
