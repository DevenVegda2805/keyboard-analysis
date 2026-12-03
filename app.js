(() => {
  'use strict';

  const STORAGE_KEY = 'keyboard-lab-v1';
  const THEME_KEY = 'keyboard-lab-theme';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const DEFAULT_KEYS = [
    // Letters
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => ({ id: `Key${l}`, label: l, group: 'Letters', expected: { code: `Key${l}` }, inferred: `Letter ${l}` })),
    // Numbers row
    ...'1234567890'.split('').map((d) => ({ id: `Digit${d}`, label: d, group: 'Numbers', expected: { code: `Digit${d}` }, inferred: `Digit ${d}` })),
    { id: 'Minus', label: '-', group: 'Numbers', expected: { code: 'Minus' }, inferred: 'Minus / underscore' },
    { id: 'Equal', label: '=', group: 'Numbers', expected: { code: 'Equal' }, inferred: 'Equals / plus' },
    { id: 'Backspace', label: 'Backspace', group: 'Editing', expected: { code: 'Backspace' }, inferred: 'Delete backward' },
    // Modifiers / control
    { id: 'Tab', label: 'Tab', group: 'Navigation', expected: { code: 'Tab' }, inferred: 'Next focus / indent; Shift+Tab reverse' },
    { id: 'CapsLock', label: 'Caps Lock', group: 'Modifiers', expected: { code: 'CapsLock' }, inferred: 'Toggle caps lock' },
    { id: 'Enter', label: 'Enter', group: 'Editing', expected: { code: 'Enter' }, inferred: 'Confirm / new line' },
    { id: 'ShiftLeft', label: 'Left Shift', group: 'Modifiers', expected: { code: 'ShiftLeft' }, inferred: 'Modifier for uppercase/symbols/shortcuts' },
    { id: 'ShiftRight', label: 'Right Shift', group: 'Modifiers', expected: { code: 'ShiftRight' }, inferred: 'Modifier for uppercase/symbols/shortcuts' },
    { id: 'ControlLeft', label: 'Left Ctrl', group: 'Modifiers', expected: { code: 'ControlLeft' }, inferred: 'Control modifier (shortcuts)' },
    { id: 'ControlRight', label: 'Right Ctrl', group: 'Modifiers', expected: { code: 'ControlRight' }, inferred: 'Control modifier (shortcuts)' },
    { id: 'AltLeft', label: 'Left Alt', group: 'Modifiers', expected: { code: 'AltLeft' }, inferred: 'Alt/Option modifier; may trigger alternate chars' },
    { id: 'AltRight', label: 'Right Alt / AltGr', group: 'Modifiers', expected: { code: 'AltRight' }, inferred: 'AltGr/alternate symbols on some layouts' },
    { id: 'MetaLeft', label: 'Meta/Cmd/Win/Search (Left)', group: 'Modifiers', expected: { code: 'MetaLeft' }, inferred: 'OS modifier (Cmd/Win/Search) - often intercepted' },
    { id: 'MetaRight', label: 'Meta/Cmd/Win/Search (Right)', group: 'Modifiers', expected: { code: 'MetaRight' }, inferred: 'OS modifier (Cmd/Win/Search) - often intercepted' },
    { id: 'Space', label: 'Space', group: 'Editing', expected: { code: 'Space' }, inferred: 'Insert space; may switch language with modifiers' },
    { id: 'ContextMenu', label: 'Menu/Context', group: 'Navigation', expected: { code: 'ContextMenu' }, inferred: 'Open context menu' },
    // Navigation
    { id: 'ArrowUp', label: 'Arrow Up', group: 'Navigation', expected: { code: 'ArrowUp' }, inferred: 'Move cursor/up' },
    { id: 'ArrowDown', label: 'Arrow Down', group: 'Navigation', expected: { code: 'ArrowDown' }, inferred: 'Move cursor/down' },
    { id: 'ArrowLeft', label: 'Arrow Left', group: 'Navigation', expected: { code: 'ArrowLeft' }, inferred: 'Move cursor/left' },
    { id: 'ArrowRight', label: 'Arrow Right', group: 'Navigation', expected: { code: 'ArrowRight' }, inferred: 'Move cursor/right' },
    { id: 'Home', label: 'Home', group: 'Navigation', expected: { code: 'Home' }, inferred: 'Go to line/start (app dependent)' },
    { id: 'End', label: 'End', group: 'Navigation', expected: { code: 'End' }, inferred: 'Go to line/end (app dependent)' },
    { id: 'PageUp', label: 'Page Up', group: 'Navigation', expected: { code: 'PageUp' }, inferred: 'Scroll/page up' },
    { id: 'PageDown', label: 'Page Down', group: 'Navigation', expected: { code: 'PageDown' }, inferred: 'Scroll/page down' },
    { id: 'Insert', label: 'Insert', group: 'Editing', expected: { code: 'Insert' }, inferred: 'Insert/overwrite toggle (layout dependent)' },
    { id: 'Delete', label: 'Delete', group: 'Editing', expected: { code: 'Delete' }, inferred: 'Delete forward' },
    { id: 'Escape', label: 'Escape', group: 'System', expected: { code: 'Escape' }, inferred: 'Cancel/close/back (app dependent)' },
    // Punctuation/common
    { id: 'Backquote', label: '` / ~', group: 'Punctuation', expected: { code: 'Backquote' }, inferred: 'Backtick/tilde' },
    { id: 'BracketLeft', label: '[ / {', group: 'Punctuation', expected: { code: 'BracketLeft' }, inferred: 'Left bracket/brace' },
    { id: 'BracketRight', label: '] / }', group: 'Punctuation', expected: { code: 'BracketRight' }, inferred: 'Right bracket/brace' },
    { id: 'Backslash', label: '\\ / |', group: 'Punctuation', expected: { code: 'Backslash' }, inferred: 'Backslash/pipe' },
    { id: 'Semicolon', label: '; / :', group: 'Punctuation', expected: { code: 'Semicolon' }, inferred: 'Semicolon/colon' },
    { id: 'Quote', label: "' / \"", group: 'Punctuation', expected: { code: 'Quote' }, inferred: 'Quote/apostrophe' },
    { id: 'Comma', label: ', / <', group: 'Punctuation', expected: { code: 'Comma' }, inferred: 'Comma/less-than' },
    { id: 'Period', label: '. / >', group: 'Punctuation', expected: { code: 'Period' }, inferred: 'Period/greater-than' },
    { id: 'Slash', label: '/ / ?', group: 'Punctuation', expected: { code: 'Slash' }, inferred: 'Slash/question mark' },
    // Function keys
    ...Array.from({ length: 12 }, (_, i) => ({ id: `F${i + 1}`, label: `F${i + 1}`, group: 'Function', expected: { code: `F${i + 1}` }, inferred: `Function key F${i + 1} (may be media/OS dependent)` })),
    // Common extras that may appear
    { id: 'PrintScreen', label: 'Print Screen', group: 'System', expected: { code: 'PrintScreen' }, inferred: 'Screenshot/print screen (often intercepted)' },
    { id: 'ScrollLock', label: 'Scroll Lock', group: 'System', expected: { code: 'ScrollLock' }, inferred: 'Scroll lock (rare)' },
    { id: 'Pause', label: 'Pause/Break', group: 'System', expected: { code: 'Pause' }, inferred: 'Pause/break (rare)' },
  ];

  const DEFAULT_SHORTCUTS = [
    { id: uid(), name: 'Copy', combo: 'Ctrl+C', category: 'Editing', notes: 'Standard copy', expected: 'Ctrl+C' },
    { id: uid(), name: 'Paste', combo: 'Ctrl+V', category: 'Editing', notes: 'Standard paste', expected: 'Ctrl+V' },
    { id: uid(), name: 'Cut', combo: 'Ctrl+X', category: 'Editing', notes: 'Standard cut', expected: 'Ctrl+X' },
    { id: uid(), name: 'Undo', combo: 'Ctrl+Z', category: 'Editing', notes: 'Standard undo', expected: 'Ctrl+Z' },
    { id: uid(), name: 'Redo', combo: 'Ctrl+Y', category: 'Editing', notes: 'Standard redo; some apps use Ctrl+Shift+Z', expected: 'Ctrl+Y' },
    { id: uid(), name: 'Select All', combo: 'Ctrl+A', category: 'Editing', notes: 'Standard select all', expected: 'Ctrl+A' },
    { id: uid(), name: 'Find', combo: 'Ctrl+F', category: 'Editing', notes: 'Browser/app find; browser may intercept', expected: 'Ctrl+F' },
    { id: uid(), name: 'Switch App', combo: 'Alt+Tab', category: 'System', notes: 'Often intercepted by Android/Samsung', expected: 'Alt+Tab' },
    { id: uid(), name: 'Close/Back behavior', combo: 'Alt+F4', category: 'System', notes: 'Often intercepted; behavior varies', expected: 'Alt+F4' },
    { id: uid(), name: 'Samsung/Meta Settings (reported)', combo: 'Meta+Z', category: 'Samsung/Android', notes: 'Reported by third-party sources; may vary by device/One UI. Verify manually.', expected: 'Meta+Z' },
    { id: uid(), name: 'Samsung/Meta Home (reported)', combo: 'Meta+Enter', category: 'Samsung/Android', notes: 'Reported/Samsung DeX-style shortcut; may vary.', expected: 'Meta+Enter' },
    { id: uid(), name: 'Samsung/Meta Notifications (reported)', combo: 'Meta+N', category: 'Samsung/Android', notes: 'Reported/Samsung shortcut; may vary.', expected: 'Meta+N' },
    { id: uid(), name: 'Samsung/Meta Lock (reported)', combo: 'Meta+L', category: 'Samsung/Android', notes: 'Reported/Samsung shortcut; may vary.', expected: 'Meta+L' },
  ];

  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

  function generateComboTests() {
    const modifiers = ['Ctrl', 'Alt', 'Meta', 'Shift'];
    const keys = [
      ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
      ...'1234567890'.split(''),
      ...Array.from({ length: 12 }, (_, i) => `F${i + 1}`),
    ];
    const out = [];
    for (const mod of modifiers) {
      for (const key of keys) {
        out.push({ id: `combo-${mod}-${key}`, combo: `${mod}+${key}`, status: 'pending', detected: '', lastEvent: null });
      }
    }
    return out;
  }

  function defaultState() {
    return {
      version: 2,
      keys: DEFAULT_KEYS.map((k) => ({
        ...k,
        detected: false,
        detectedKey: '',
        detectedCode: '',
        detectedLocation: '',
        lastEvent: null,
        status: 'missing',
        customLabel: '',
        customFunction: '',
        notes: '',
        seenCount: 0,
      })),
      shortcuts: DEFAULT_SHORTCUTS.map((s) => ({ ...s, status: 'pending', detected: '', lastEvent: null })),
      comboTests: generateComboTests(),
      connected: false,
      connecting: false,
      fullTest: { active: false, phase: 'idle', comboIndex: 0, shortcutIndex: 0 },
      scan: { active: false, index: 0, started: false },
      log: [],
      settings: { preventDefaults: true, autoAdvance: true },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return mergeState(defaultState(), parsed);
    } catch {
      return defaultState();
    }
  }

  function mergeState(base, saved) {
    const out = { ...base, ...saved, settings: { ...base.settings, ...(saved.settings || {}) }, scan: { ...base.scan, ...(saved.scan || {}) } };
    const byId = new Map((saved.keys || []).map((k) => [k.id, k]));
    out.keys = base.keys.map((k) => ({ ...k, ...(byId.get(k.id) || {}) }));
    // keep any custom keys user may have added
    for (const k of (saved.keys || [])) if (!out.keys.find((x) => x.id === k.id)) out.keys.push({ ...k });
    out.shortcuts = Array.isArray(saved.shortcuts) && saved.shortcuts.length ? saved.shortcuts.map((s) => ({ status: 'pending', detected: '', lastEvent: null, ...s })) : base.shortcuts;
    const savedCombos = new Map((saved.comboTests || []).map((c) => [c.combo, c]));
    out.comboTests = base.comboTests.map((c) => ({ ...c, ...(savedCombos.get(c.combo) || {}) }));
    for (const c of (saved.comboTests || [])) if (!out.comboTests.find((x) => x.combo === c.combo)) out.comboTests.push({ ...c });
    out.connected = false;
    out.connecting = false;
    out.scan = { ...out.scan, active: false };
    out.fullTest = { ...base.fullTest, active: false, phase: 'idle' };
    out.log = Array.isArray(saved.log) ? saved.log.slice(0, 200) : [];
    return out;
  }

  let state = loadState();
  let shortcutTest = { active: false, shortcutId: null, recording: false, recordTarget: null };
  let comboTest = { active: false, comboId: null };

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, log: state.log.slice(0, 200) })); }

  function currentTheme() { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; }

  function syncThemeToggle() {
    const btn = $('#themeToggle');
    if (!btn) return;
    const dark = currentTheme() === 'dark';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.title = label;
  }

  function applyTheme(theme) {
    if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
    else document.documentElement.removeAttribute('data-theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#000000' : '#f5f5f7');
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    syncThemeToggle();
  }

  function toggleTheme() { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark'); }

  function normalizeCombo(e) {
    const parts = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.metaKey) parts.push('Meta');
    const key = normalizeMainKey(e);
    if (key && !['Control', 'Shift', 'Alt', 'Meta'].includes(key)) parts.push(key);
    return parts.join('+');
  }

  function normalizeMainKey(e) {
    const code = inferCode(e);
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit\d$/.test(code)) return code.slice(5);
    if (/^F\d+$/.test(code)) return code;
    const map = {
      Escape: 'Esc', Backspace: 'Backspace', Tab: 'Tab', Enter: 'Enter', Space: 'Space',
      ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
      Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown',
      Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backquote: '`',
      ContextMenu: 'Menu', CapsLock: 'CapsLock', PrintScreen: 'PrintScreen',
    };
    if (map[code]) return map[code];
    if (e.key && e.key.length === 1) return e.key.toUpperCase();
    return e.key || code || 'Unknown';
  }

  function inferCode(e) {
    if (e.code) return e.code;
    const k = e.key || '';
    if (/^[a-z]$/i.test(k)) return `Key${k.toUpperCase()}`;
    if (/^[0-9]$/.test(k)) return `Digit${k}`;
    const map = {
      ' ': 'Space', Escape: 'Escape', Esc: 'Escape', Backspace: 'Backspace', Tab: 'Tab', Enter: 'Enter',
      ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight',
      Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown',
      '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash',
      ';': 'Semicolon', "'": 'Quote', ',': 'Comma', '.': 'Period', '/': 'Slash', '`': 'Backquote',
      Control: 'ControlLeft', Shift: 'ShiftLeft', Alt: 'AltLeft', Meta: 'MetaLeft',
    };
    return map[k] || (k.length === 1 ? `Char:${k.toUpperCase()}` : k || 'Unknown');
  }

  function locationLabel(loc) { return ['Standard', 'Left', 'Right', 'Numpad'][loc] || String(loc); }

  function formatEvent(e) {
    return {
      time: new Date().toLocaleTimeString(),
      type: e.type,
      key: e.key,
      code: inferCode(e),
      rawCode: e.code || '',
      location: locationLabel(e.location),
      repeat: e.repeat,
      ctrl: e.ctrlKey, shift: e.shiftKey, alt: e.altKey, meta: e.metaKey,
      combo: normalizeCombo(e),
    };
  }

  function pushLog(entry) {
    state.log.unshift(entry);
    state.log = state.log.slice(0, 200);
  }

  function inferFunction(e) {
    const code = inferCode(e);
    const key = e.key || '';
    if (/^Key[A-Z]$/.test(code)) return `Types letter ${code.slice(3)} (layout dependent with modifiers)`;
    if (/^Digit\d$/.test(code)) return `Types digit ${code.slice(5)} or symbol with Shift`;
    const known = {
      Backspace: 'Deletes character before cursor', Tab: 'Moves focus / inserts tab', Enter: 'Confirms input or inserts newline',
      ShiftLeft: 'Shift modifier', ShiftRight: 'Shift modifier', ControlLeft: 'Ctrl modifier', ControlRight: 'Ctrl modifier',
      AltLeft: 'Alt modifier / alternate chars', AltRight: 'AltGr/right Alt modifier', MetaLeft: 'Meta/Cmd/Win/Search modifier (often OS-handled)', MetaRight: 'Meta/Cmd/Win/Search modifier',
      CapsLock: 'Toggles caps lock', Escape: 'Escape/cancel/back', Space: 'Space character; may act as language switch with modifier',
      ArrowLeft: 'Moves cursor left', ArrowRight: 'Moves cursor right', ArrowUp: 'Moves cursor up', ArrowDown: 'Moves cursor down',
      Delete: 'Deletes forward', Home: 'Moves to start/home', End: 'Moves to end', PageUp: 'Pages up', PageDown: 'Pages down',
      ContextMenu: 'Opens context menu',
    };
    if (known[code]) return known[code];
    if (code.startsWith('F') && /^F\d+$/.test(code)) return `Function key ${code}; may be media/system dependent or require Fn layer`;
    if (key === 'Dead') return 'Dead key / compose key (layout dependent)';
    return `Detected as ${key || code}; function may be layout/app dependent`;
  }

  function ensureKeyEntry(code, e) {
    let k = state.keys.find((x) => x.id === code || x.expected.code === code);
    if (k) return k;
    k = {
      id: code || `Unknown-${uid()}`, label: e.key || code || 'Unknown', group: 'Detected', expected: { code },
      inferred: inferFunction(e), detected: true, detectedKey: e.key, detectedCode: inferCode(e), detectedLocation: locationLabel(e.location),
      lastEvent: formatEvent(e), status: 'unknown', customLabel: '', customFunction: '', notes: 'Auto-added from detected keypress.', seenCount: 1,
    };
    state.keys.push(k);
    return k;
  }

  function markKeyDetected(e) {
    const code = inferCode(e);
    const k = ensureKeyEntry(code, e);
    k.detected = true;
    k.detectedKey = e.key;
    k.detectedCode = code;
    k.detectedLocation = locationLabel(e.location);
    k.lastEvent = formatEvent(e);
    k.seenCount = (k.seenCount || 0) + 1;
    if (k.status === 'missing' || k.status === 'skipped' || k.status === 'intercepted') k.status = 'detected';
    if (k.status === 'unknown' && k.detected) k.status = 'detected';
    if (!k.inferred) k.inferred = inferFunction(e);
    return k;
  }

  function updateModifierChips(e) {
    $$('.chip[data-mod]').forEach((c) => c.classList.remove('on'));
    if (e.ctrlKey) $('.chip[data-mod="ctrl"]').classList.add('on');
    if (e.shiftKey) $('.chip[data-mod="shift"]').classList.add('on');
    if (e.altKey) $('.chip[data-mod="alt"]').classList.add('on');
    if (e.metaKey) $('.chip[data-mod="meta"]').classList.add('on');
    if (inferCode(e).startsWith('F') || e.key === 'Fn') $('.chip[data-mod="fnHint"]').classList.add('on');
  }

  function renderLastEvent(e, entry) {
    $('#lastKeyDisplay .last-key-main').textContent = entry.combo || e.key || entry.code || '—';
    $('#lastKeyDisplay .last-key-meta').textContent = `key="${e.key}" code="${entry.code}" location=${locationLabel(e.location)} repeat=${e.repeat}`;
    $('#eventDetails').textContent = JSON.stringify(entry, null, 2);
  }

  function renderLog() {
    const el = $('#eventLog');
    el.innerHTML = state.log.map((l) => `<div class="log-item"><span class="t">[${l.time}]</span> <strong>${escapeHtml(l.combo || l.key)}</strong> key="${escapeHtml(l.key)}" code="${escapeHtml(l.code)}" loc=${escapeHtml(l.location)} mods=${['ctrl','shift','alt','meta'].filter(m=>l[m]).join('+') || 'none'} ${l.repeat ? 'repeat' : ''}</div>`).join('');
    $('#logCount').textContent = `${state.log.length} events`;
  }

  function escapeHtml(s='') { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function currentScanKey() { return state.keys[state.scan.index]; }

  function setScanStatus(msg) { $('#scanLastResult').textContent = msg; }
  function setConnectStatus(msg) { $('#connectStatus').textContent = msg; }
  function setFullTestStatus(msg) { $('#fullTestStatus').textContent = msg; }
  function setComboStatus(msg) { $('#comboTestStatus').textContent = msg; }
  function setCaptureStatus(msg) { const el = $('#captureStatus'); if (el) el.textContent = msg; }
  function setShortcutTestStatus(msg) { const el = $('#shortcutTestStatus'); if (el) el.textContent = msg; }

  function connectKeyboard() {
    if (state.connected) { setConnectStatus('Already connected.'); return; }
    if (!confirm('Allow this page to capture keyboard events from your physical keyboard? Keys you press will be recorded locally so the app can test them. Nothing is sent anywhere.')) return;
    state.connecting = true;
    setConnectStatus('Permission granted. Press any key on your keyboard now to confirm the connection.');
    saveState();
    renderConnection();
    $('#captureArea').focus();
  }

  function disconnectKeyboard() {
    state.connected = false;
    state.connecting = false;
    state.scan.active = false;
    state.fullTest = { active: false, phase: 'idle', comboIndex: 0, shortcutIndex: 0 };
    shortcutTest.active = false;
    shortcutTest.recording = false;
    shortcutTest.recordTarget = null;
    comboTest.active = false;
    comboTest.comboId = null;
    comboTest.runAll = false;
    setConnectStatus('Disconnected. Click Connect keyboard to reconnect.');
    setFullTestStatus('Connect keyboard first.');
    setComboStatus('Connect keyboard first.');
    setScanStatus('Connect keyboard first.');
    setShortcutTestStatus('Connect keyboard first.');
    $('#shortcutLiveCombo').textContent = 'Detected combo: —';
    saveState();
    renderAll();
  }

  function startFullTest() {
    if (!state.connected) { setFullTestStatus('Connect keyboard first.'); return; }
    state.fullTest = { active: true, phase: 'scan', comboIndex: 0, shortcutIndex: 0 };
    state.scan.index = 0;
    state.scan.active = true;
    state.scan.started = true;
    state.shortcuts.forEach((s) => { s.status = 'pending'; s.detected = ''; });
    state.comboTests.forEach((c) => { c.status = 'pending'; c.detected = ''; });
    shortcutTest.active = false;
    comboTest.active = false;
    comboTest.runAll = false;
    setFullTestStatus('Full test running: keys phase. Press each prompted key.');
    setScanStatus('Full test: keys phase. Press the target key.');
    setComboStatus('Waiting for shortcuts phase to finish.');
    setShortcutTestStatus('Waiting for shortcuts phase to begin.');
    $('#shortcutLiveCombo').textContent = 'Detected combo: —';
    saveState();
    renderAll();
    $('#captureArea').focus();
  }

  function onScanComplete() {
    if (state.fullTest.active && state.fullTest.phase === 'scan') startShortcutPhase();
  }

  function startShortcutPhase() {
    state.fullTest.phase = 'shortcut';
    state.fullTest.shortcutIndex = 0;
    state.scan.active = false;
    setFullTestStatus('Full test running: shortcuts phase.');
    activateShortcutForFullTest();
  }

  function activateShortcutForFullTest() {
    const i = state.fullTest.shortcutIndex || 0;
    const s = state.shortcuts[i];
    if (!s) { startComboPhase(); return; }
    shortcutTest.active = true;
    shortcutTest.shortcutId = s.id;
    setFullTestStatus(`Shortcut ${i + 1}/${state.shortcuts.length}: press ${s.combo} (${s.name}).`);
    setShortcutTestStatus(`Full test: press ${s.combo} for ${s.name}.`);
    setComboStatus('Waiting for shortcuts phase to finish.');
    $('#shortcutLiveCombo').textContent = 'Detected combo: —';
    $('#shortcutTestArea').focus();
    renderAll();
  }

  function advanceFullTestShortcut() {
    if (!(state.fullTest.active && state.fullTest.phase === 'shortcut')) return;
    state.fullTest.shortcutIndex = (state.fullTest.shortcutIndex || 0) + 1;
    if (state.fullTest.shortcutIndex >= state.shortcuts.length) startComboPhase();
    else activateShortcutForFullTest();
  }

  function startComboPhase() {
    state.fullTest.phase = 'combo';
    state.fullTest.comboIndex = 0;
    shortcutTest.active = false;
    setFullTestStatus('Full test running: combinations phase.');
    activateComboForFullTest();
  }

  function activateComboForFullTest() {
    const i = state.fullTest.comboIndex || 0;
    const c = state.comboTests[i];
    if (!c) { finishFullTest(); return; }
    comboTest.active = true;
    comboTest.comboId = c.id;
    comboTest.runAll = false;
    setFullTestStatus(`Combination ${i + 1}/${state.comboTests.length}: press ${c.combo}.`);
    setComboStatus(`Testing ${c.combo}. Press the combination now.`);
    $('#captureArea').focus();
    renderAll();
  }

  function advanceFullTestCombo() {
    if (!(state.fullTest.active && state.fullTest.phase === 'combo')) return;
    state.fullTest.comboIndex = (state.fullTest.comboIndex || 0) + 1;
    if (state.fullTest.comboIndex >= state.comboTests.length) finishFullTest();
    else activateComboForFullTest();
  }

  function finishFullTest() {
    state.fullTest = { active: false, phase: 'done', comboIndex: 0, shortcutIndex: 0 };
    comboTest.active = false;
    comboTest.runAll = false;
    shortcutTest.active = false;
    state.scan.active = false;
    setFullTestStatus('Full test complete. Review results below.');
    setComboStatus('Combination test complete.');
    setScanStatus('Full test complete.');
    setShortcutTestStatus('Full test complete.');
    $('#shortcutLiveCombo').textContent = 'Detected combo: —';
    saveState();
    renderAll();
  }

  function stopFullTest() {
    state.fullTest = { active: false, phase: 'idle', comboIndex: 0, shortcutIndex: 0 };
    state.scan.active = false;
    comboTest.active = false;
    comboTest.runAll = false;
    shortcutTest.active = false;
    setFullTestStatus('Full test stopped.');
    setComboStatus('Full test stopped.');
    setScanStatus('Full test stopped.');
    setShortcutTestStatus('Full test stopped.');
    $('#shortcutLiveCombo').textContent = 'Detected combo: —';
    saveState();
    renderAll();
  }

  function testAllCombos() {
    if (!state.connected) { setComboStatus('Connect keyboard first.'); return; }
    if (state.fullTest.active) { setComboStatus('Stop the full test before starting a manual combination test.'); return; }
    state.comboTests.forEach((c) => { c.status = 'pending'; c.detected = ''; });
    state.fullTest = { active: false, phase: 'idle', comboIndex: 0, shortcutIndex: 0 };
    state.scan.active = false;
    shortcutTest.active = false;
    const first = state.comboTests[0];
    if (!first) return;
    comboTest.active = true;
    comboTest.comboId = first.id;
    comboTest.runAll = true;
    setComboStatus(`Testing ${first.combo}. Press it now.`);
    saveState();
    renderAll();
    $('#captureArea').focus();
  }

  function stopCombos() {
    if (state.fullTest.active && state.fullTest.phase === 'combo') { stopFullTest(); return; }
    comboTest.active = false;
    comboTest.runAll = false;
    setComboStatus('Combination test stopped.');
    saveState();
    renderAll();
  }

  function handleComboTest(e, entry) {
    const c = state.comboTests.find((x) => x.id === comboTest.comboId);
    if (!c) return;
    const detected = entry.combo;
    const isModifierOnly = ['Ctrl', 'Shift', 'Alt', 'Meta', 'Control', 'AltGraph'].includes(e.key);
    c.detected = detected;
    c.lastEvent = entry;
    if (isModifierOnly) {
      setComboStatus(`Modifier held for ${c.combo}. Complete the combination...`);
      return;
    }
    const expectedNorm = normalizeComboString(c.combo);
    const detectedNorm = normalizeComboString(detected);
    if (expectedNorm && detectedNorm === expectedNorm) {
      c.status = 'pass';
      setComboStatus(`PASS: ${c.combo} detected as ${detected}.`);
    } else {
      c.status = 'fail';
      setComboStatus(`FAIL: expected ${c.combo}, detected ${detected}.`);
    }
    comboTest.active = false;
    saveState();
    renderAll();
    if (state.fullTest.active && state.fullTest.phase === 'combo') advanceFullTestCombo();
    else if (comboTest.runAll) {
      const idx = state.comboTests.findIndex((x) => x.id === c.id);
      const next = state.comboTests[idx + 1];
      if (next) {
        comboTest.active = true;
        comboTest.comboId = next.id;
        setComboStatus(`Testing ${next.combo}. Press it now.`);
        saveState();
        renderAll();
      } else {
        comboTest.runAll = false;
        setComboStatus('All combinations tested.');
        saveState();
        renderAll();
      }
    }
  }

  function renderCaptureStatus() {
    if (state.connecting) { setCaptureStatus('Press any key on your keyboard to confirm…'); return; }
    if (!state.connected) { setCaptureStatus('Connect your keyboard to begin.'); return; }
    if (state.fullTest.active) {
      if (state.fullTest.phase === 'scan') setCaptureStatus(`Full test — press ${currentScanKey()?.label || 'the target key'}.`);
      else if (state.fullTest.phase === 'combo') setCaptureStatus('Full test — press the prompted combination.');
      else setCaptureStatus('Full test running — follow the prompt.');
      return;
    }
    if (state.scan.active) { setCaptureStatus(`Scanning — press ${currentScanKey()?.label || 'the target key'}.`); return; }
    setCaptureStatus('Connected — focus here and press any key.');
  }

  function renderConnection() {
    const badge = $('#connectionBadge');
    if (!badge) return;
    const connected = !!state.connected;
    const fullActive = !!state.fullTest.active;
    const scanActive = !!state.scan.active;
    badge.textContent = connected ? 'Connected' : (state.connecting ? 'Awaiting key...' : 'Not connected');
    badge.className = 'status ' + (connected ? 'detected' : (state.connecting ? 'pending' : 'missing'));
    const runBtn = $('#runFullTestBtn');
    const stopBtn = $('#stopFullTestBtn');
    const combosBtn = $('#testAllCombosBtn');
    const stopCombosBtn = $('#stopCombosBtn');
    if (runBtn) runBtn.disabled = !connected || fullActive;
    if (stopBtn) stopBtn.disabled = !fullActive;
    if (combosBtn) combosBtn.disabled = !connected || fullActive;
    if (stopCombosBtn) stopCombosBtn.disabled = !comboTest.active;
    const connectBtn = $('#connectBtn');
    if (connectBtn) {
      connectBtn.textContent = connected ? 'Connected' : (state.connecting ? 'Press any key...' : 'Connect keyboard');
      connectBtn.disabled = connected || state.connecting;
    }
    const disconnectBtn = $('#disconnectBtn');
    if (disconnectBtn) disconnectBtn.disabled = !connected && !state.connecting;
    const startScan = $('#startScanBtn');
    if (startScan) startScan.disabled = !connected || fullActive || scanActive;
    const pauseScan = $('#pauseScanBtn');
    if (pauseScan) pauseScan.disabled = !scanActive || fullActive;
    ['#skipScanBtn', '#retryScanBtn', '#markInterceptedBtn'].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.disabled = !connected || !scanActive;
    });
    const nextShortcut = $('#runShortcutTestBtn');
    if (nextShortcut) nextShortcut.disabled = !connected || fullActive;
    const addShortcut = $('#addShortcutBtn');
    if (addShortcut) addShortcut.disabled = fullActive;
    renderCaptureStatus();
  }

  function renderCombos() {
    const body = $('#comboBody');
    if (!body) return;
    body.innerHTML = state.comboTests.map((c) => `
      <tr>
        <td><strong>${escapeHtml(c.combo)}</strong></td>
        <td>${escapeHtml(c.detected || '—')}</td>
        <td><span class="status ${escapeHtml(c.status || 'pending')}">${escapeHtml(c.status || 'pending')}</span></td>
        <td><button class="btn btn-small" data-action="test-combo" data-id="${escapeHtml(c.id)}">Test</button></td>
      </tr>`).join('');
  }

  function renderScan() {
    const total = state.keys.length;
    const idx = Math.min(state.scan.index, total);
    const k = state.keys[idx];
    $('#scanTarget').textContent = k ? k.label : 'Scan complete';
    $('#scanInstruction').textContent = k ? `Press "${k.label}" (${k.expected.code}). If it is not detected, it may be intercepted by OS/browser/firmware or not present.` : 'All scan targets processed. Review key map below.';
    $('#scanMeta').textContent = `${Math.min(idx + (k ? 0 : 0), total)} / ${total} targets • active: ${state.scan.active ? 'yes' : 'no'}`;
    const pct = total ? (state.keys.filter(x => x.status !== 'missing').length / total * 100) : 0;
    $('#scanProgressBar').style.width = `${pct}%`;
  }

  function advanceScan() {
    if (state.scan.index < state.keys.length - 1) {
      state.scan.index += 1;
    } else {
      state.scan.index = state.keys.length;
      state.scan.active = false;
      setScanStatus('Scan finished. Review detected, skipped, and intercepted keys below.');
      onScanComplete();
    }
    renderScan();
    renderConnection();
  }

  function handleScanKey(e, entry) {
    if (!state.scan.active) return;
    const target = currentScanKey();
    if (!target) return;
    const code = inferCode(e);
    const codeMatch = code === target.expected.code;
    const keyMatch = (e.key || '').toLowerCase() === (target.label || '').toLowerCase();
    if (codeMatch || keyMatch) {
      target.status = 'detected';
      target.notes = target.notes || '';
      setScanStatus(`Matched ${target.label}: key="${e.key}" code="${code}". ${inferFunction(e)}`);
      saveState(); renderAll();
      if (state.settings.autoAdvance || state.fullTest.active) advanceScan();
      return;
    }
    // If different key pressed, still record it but inform mismatch.
    setScanStatus(`Scan expected ${target.label} (${target.expected.code}), but detected "${e.key}" (${code}). Recorded detected key; you can Skip/Retry target.`);
  }

  function renderStats() {
    const detected = state.keys.filter((k) => k.detected).length;
    const tested = state.keys.filter((k) => k.status !== 'missing').length;
    const missing = state.keys.filter((k) => k.status === 'missing').length;
    const shortcutPass = state.shortcuts.filter((s) => s.status === 'pass').length;
    $('#statDetected').textContent = detected;
    $('#statTested').textContent = tested;
    $('#statMissing').textContent = missing;
    $('#statShortcuts').textContent = `${shortcutPass}/${state.shortcuts.length}`;
  }

  function renderKeyMap() {
    const filter = $('#keyFilter').value.toLowerCase().trim();
    const statusFilter = $('#statusFilter').value;
    const rows = state.keys.filter((k) => {
      const hay = [k.label,k.id,k.group,k.inferred,k.customLabel,k.customFunction,k.notes,k.detectedKey,k.detectedCode,k.status].join(' ').toLowerCase();
      if (filter && !hay.includes(filter)) return false;
      if (statusFilter !== 'all' && k.status !== statusFilter) return false;
      return true;
    });
    $('#keyMapBody').innerHTML = rows.map((k) => `
      <tr>
        <td><strong>${escapeHtml(k.label)}</strong><div class="muted">${escapeHtml(k.group)} • ${escapeHtml(k.expected.code)}</div></td>
        <td>${k.detected ? `<div><strong>${escapeHtml(k.detectedKey || '')}</strong></div><div class="muted">${escapeHtml(k.detectedCode || '')} ${k.detectedLocation ? '• '+escapeHtml(k.detectedLocation) : ''}</div><div class="muted">seen ${k.seenCount||0}x</div>` : '<span class="muted">Not seen</span>'}</td>
        <td>${escapeHtml(k.inferred || '')}</td>
        <td>
          <input class="cell-input" data-edit="customLabel" data-id="${escapeHtml(k.id)}" value="${escapeHtml(k.customLabel || '')}" placeholder="Custom label">
          <div style="height:6px"></div>
          <input class="cell-input" data-edit="customFunction" data-id="${escapeHtml(k.id)}" value="${escapeHtml(k.customFunction || '')}" placeholder="Custom function/behavior">
        </td>
        <td>
          <select class="cell-input" data-edit="status" data-id="${escapeHtml(k.id)}">
            ${['detected','missing','skipped','intercepted','unknown'].map(s => `<option value="${s}" ${k.status===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </td>
        <td><textarea class="cell-input notes" data-edit="notes" data-id="${escapeHtml(k.id)}" placeholder="Notes">${escapeHtml(k.notes || '')}</textarea></td>
      </tr>`).join('');
  }

  function renderShortcuts() {
    $('#shortcutBody').innerHTML = state.shortcuts.map((s) => `
      <tr>
        <td><strong>${escapeHtml(s.name)}</strong><div class="muted">${escapeHtml(s.category || '')}</div></td>
        <td><span class="muted">${escapeHtml(s.combo)}</span></td>
        <td>${escapeHtml(s.detected || '—')}</td>
        <td><span class="status ${escapeHtml(s.status || 'pending')}">${escapeHtml(s.status || 'pending')}</span></td>
        <td>${escapeHtml(s.notes || '')}</td>
        <td class="actions">
          <button class="btn btn-small" data-action="test-shortcut" data-id="${escapeHtml(s.id)}">Test</button>
          <button class="btn btn-small" data-action="edit-shortcut" data-id="${escapeHtml(s.id)}">Edit</button>
          <button class="btn btn-small" data-action="delete-shortcut" data-id="${escapeHtml(s.id)}">Delete</button>
        </td>
      </tr>`).join('');
  }

  function renderAll() {
    renderStats(); renderScan(); renderKeyMap(); renderShortcuts(); renderCombos(); renderConnection(); renderLog();
    $('#preventDefaults').checked = !!state.settings.preventDefaults;
    $('#autoAdvance').checked = !!state.settings.autoAdvance;
  }

  function onKeyEvent(e) {
    if (e.type !== 'keydown') return;
    const inCapture = e.target.closest('#captureArea') || e.target.closest('#shortcutTestArea') || document.activeElement === document.body;
    const inShortcutTest = shortcutTest.active && (e.target.closest('#shortcutTestArea') || e.target.closest('#shortcutDialog'));
    const inCaptureArea = e.target.closest('#captureArea');

    // Allow normal typing in inputs/textareas/contenteditable except capture areas
    const tag = (e.target.tagName || '').toLowerCase();
    const typingField = (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) && !inCaptureArea && !e.target.closest('#shortcutTestArea') && !shortcutTest.recording;

    if (state.connecting) {
      state.connected = true;
      state.connecting = false;
      setConnectStatus(`Connected. Confirmed with "${e.key || e.code}".`);
      setFullTestStatus('Ready. Click Run full test.');
      setComboStatus('Ready. Test a combination or run all.');
      setShortcutTestStatus('Ready. Test a shortcut or run next shortcut.');
      e.preventDefault();
      saveState();
      renderAll();
      return;
    }

    if (typingField) return;

    const entry = formatEvent(e);
    pushLog(entry);
    updateModifierChips(e);
    renderLastEvent(e, entry);

    const keyEntry = markKeyDetected(e);

    if (state.settings.preventDefaults && (inCaptureArea || inShortcutTest || shortcutTest.recording || comboTest.active || state.scan.active)) {
      // avoid trapping browser critical combos too aggressively unless focused capture; still try to prevent common ones
      const combo = entry.combo;
      const dangerousBrowserOnly = ['Ctrl+W','Ctrl+T','Ctrl+N','Ctrl+Shift+N'];
      if (!dangerousBrowserOnly.includes(combo)) e.preventDefault();
    }

    if (shortcutTest.recording && shortcutTest.recordTarget) {
      e.preventDefault();
      $(shortcutTest.recordTarget).value = entry.combo;
      shortcutTest.recording = false;
      $('#recordComboBtn').textContent = 'Record combo';
      saveState(); renderAll();
      return;
    }

    if (shortcutTest.active) {
      e.preventDefault();
      handleShortcutTest(e, entry);
      return;
    }

    if (comboTest.active) {
      e.preventDefault();
      handleComboTest(e, entry);
      saveState();
      renderStats();
      renderCombos();
      return;
    }

    if (state.scan.active && (inCaptureArea || document.activeElement?.id === 'captureArea' || !typingField)) {
      handleScanKey(e, entry);
    }

    if (!state.fullTest.active && !state.scan.active && !shortcutTest.active && !comboTest.active && !shortcutTest.recording) {
      setCaptureStatus(`Last key: ${entry.combo || entry.code || e.key}. Focus here to keep capturing.`);
    }

    saveState();
    renderStats();
    renderKeyMap();
    renderLog();
  }

  function handleShortcutTest(e, entry) {
    const s = state.shortcuts.find((x) => x.id === shortcutTest.shortcutId);
    if (!s) return;
    const detected = entry.combo;
    $('#shortcutLiveCombo').textContent = `Detected combo: ${detected}`;
    const expectedNorm = normalizeComboString(s.combo);
    const detectedNorm = normalizeComboString(detected);
    s.detected = detected;
    s.lastEvent = entry;
    const isModifierOnly = ['Ctrl','Shift','Alt','Meta','Control','AltGraph'].includes(e.key);
    if (isModifierOnly) {
      $('#shortcutTestStatus').textContent = `Modifier detected for "${s.name}". Complete the combo...`;
      return;
    }
    if (expectedNorm && detectedNorm === expectedNorm) {
      s.status = 'pass';
      $('#shortcutTestStatus').textContent = `PASS: ${s.name} detected ${detected}.`;
    } else {
      s.status = 'fail';
      $('#shortcutTestStatus').textContent = `FAIL: ${s.name} expected ${s.combo}, detected ${detected}. You can edit the expected combo if your keyboard differs.`;
    }
    shortcutTest.active = false;
    saveState();
    renderAll();
    if (state.fullTest.active && state.fullTest.phase === 'shortcut') advanceFullTestShortcut();
  }

  function normalizeComboString(combo='') {
    const raw = combo.split('+').map(s => s.trim()).filter(Boolean);
    const mods = [];
    let main = '';
    for (const p of raw) {
      const u = p.toUpperCase();
      if (['CTRL','CONTROL'].includes(u)) mods.push('Ctrl');
      else if (['ALT','OPTION','ALTGR'].includes(u)) mods.push('Alt');
      else if (['SHIFT'].includes(u)) mods.push('Shift');
      else if (['META','CMD','COMMAND','WIN','WINDOWS','SUPER','SEARCH'].includes(u)) mods.push('Meta');
      else main = normalizeMainLabel(p);
    }
    const order = ['Ctrl','Alt','Shift','Meta'];
    const uniq = order.filter(m => mods.includes(m));
    return [...uniq, main].filter(Boolean).join('+');
  }

  function normalizeMainLabel(p) {
    const u = p.trim().toUpperCase();
    if (/^[A-Z]$/.test(u) || /^\d$/.test(u) || /^F\d+$/.test(u)) return u.length === 1 ? u : u.toUpperCase().replace(/^F(\d+)$/, 'F$1');
    const map = { ESC:'Esc', ESCAPE:'Esc', DEL:'Delete', DELETE:'Delete', INS:'Insert', INSERT:'Insert', PGUP:'PageUp', PAGEUP:'PageUp', PGDN:'PageDown', PAGEDOWN:'PageDown', UP:'Up', DOWN:'Down', LEFT:'Left', RIGHT:'Right', SPACE:'Space', TAB:'Tab', ENTER:'Enter', RETURN:'Enter', BACKSPACE:'Backspace', MENU:'Menu' };
    return map[u] || p.trim();
  }

  function bindUI() {
    $('#captureArea').addEventListener('click', () => $('#captureArea').focus());
    $('#shortcutTestArea').addEventListener('click', () => $('#shortcutTestArea').focus());
    document.addEventListener('keydown', onKeyEvent, true);
    ['focus','blur'].forEach(evt => {
      $('#captureArea').addEventListener(evt, () => $('#captureArea').classList.toggle('active', document.activeElement === $('#captureArea')));
      $('#shortcutTestArea').addEventListener(evt, () => $('#shortcutTestArea').classList.toggle('active', document.activeElement === $('#shortcutTestArea')));
    });

    $('#clearLogBtn').onclick = () => { state.log = []; saveState(); renderLog(); };
    $('#preventDefaults').onchange = (e) => { state.settings.preventDefaults = e.target.checked; saveState(); };
    $('#autoAdvance').onchange = (e) => { state.settings.autoAdvance = e.target.checked; saveState(); };
    const themeToggle = $('#themeToggle');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    const importBtn = $('#importBtn');
    if (importBtn) importBtn.addEventListener('click', () => $('#importInput').click());

    $('#connectBtn').onclick = connectKeyboard;
    $('#disconnectBtn').onclick = disconnectKeyboard;
    $('#runFullTestBtn').onclick = startFullTest;
    $('#stopFullTestBtn').onclick = stopFullTest;
    $('#testAllCombosBtn').onclick = testAllCombos;
    $('#stopCombosBtn').onclick = stopCombos;

    $('#startScanBtn').onclick = () => {
      if (!state.connected) { setScanStatus('Connect keyboard first.'); return; }
      if (state.fullTest.active) { setScanStatus('Stop the full test before starting a manual scan.'); return; }
      if (state.scan.active) { setScanStatus('Scan is already active.'); return; }
      state.scan.active = true; state.scan.started = true; if (state.scan.index >= state.keys.length) state.scan.index = 0; setScanStatus('Scan active. Focus capture area and press the target key.'); $('#captureArea').focus(); saveState(); renderAll();
    };
    $('#pauseScanBtn').onclick = () => { if (!state.scan.active) return; state.scan.active = false; setScanStatus('Scan paused.'); saveState(); renderAll(); };
    $('#skipScanBtn').onclick = () => { if (!state.scan.active) return; const k=currentScanKey(); if(!k) return; if(k.status==='missing') k.status='skipped'; setScanStatus(`Skipped ${k.label}.`); advanceScan(); saveState(); renderAll(); };
    $('#retryScanBtn').onclick = () => { if (!state.scan.active) return; const k=currentScanKey(); if(!k) return; setScanStatus(`Retry ${k.label}. Press it now.`); $('#captureArea').focus(); };
    $('#markInterceptedBtn').onclick = () => { if (!state.scan.active) return; const k=currentScanKey(); if(!k) return; k.status='intercepted'; k.notes = k.notes || 'Marked as intercepted/not observed in browser.'; setScanStatus(`Marked ${k.label} as intercepted/not observed. This may be handled by OS/browser/firmware.`); advanceScan(); saveState(); renderAll(); };

    $('#keyFilter').oninput = renderKeyMap;
    $('#statusFilter').onchange = renderKeyMap;
    $('#keyMapBody').addEventListener('input', (e) => {
      const id = e.target.dataset.id; const field = e.target.dataset.edit;
      if (!id || !field) return;
      const k = state.keys.find(x => x.id === id); if (!k) return;
      k[field] = e.target.value;
      saveState(); renderStats();
    });

    $('#addShortcutBtn').onclick = () => openShortcutDialog();
    $('#cancelShortcutBtn').onclick = () => { shortcutTest.recording = false; $('#recordComboBtn').textContent='Record combo'; $('#shortcutDialog').close(); };
    $('#shortcutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#shortcutId').value || uid();
      const existing = state.shortcuts.find(s => s.id === id);
      const combo = $('#shortcutCombo').value.trim();
      const comboChanged = !!existing && normalizeComboString(existing.combo) !== normalizeComboString(combo);
      const data = {
        id, name: $('#shortcutName').value.trim(), combo, category: $('#shortcutCategory').value.trim(), notes: $('#shortcutNotes').value.trim(),
        status: comboChanged ? 'pending' : (existing?.status || 'pending'),
        detected: comboChanged ? '' : (existing?.detected || ''),
        lastEvent: comboChanged ? null : (existing?.lastEvent || null)
      };
      if (existing) Object.assign(existing, data); else state.shortcuts.push(data);
      shortcutTest.recording = false; $('#recordComboBtn').textContent='Record combo';
      $('#shortcutDialog').close(); saveState(); renderAll();
    });
    $('#recordComboBtn').onclick = () => {
      shortcutTest.recording = !shortcutTest.recording;
      shortcutTest.recordTarget = '#shortcutCombo';
      $('#recordComboBtn').textContent = shortcutTest.recording ? 'Press keys...' : 'Record combo';
      if (shortcutTest.recording) $('#shortcutCombo').focus();
    };

    $('#shortcutBody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]'); if (!btn) return;
      const id = btn.dataset.id; const action = btn.dataset.action;
      const s = state.shortcuts.find(x => x.id === id); if (!s) return;
      if (action === 'edit-shortcut') openShortcutDialog(s);
      if (action === 'delete-shortcut') { state.shortcuts = state.shortcuts.filter(x => x.id !== id); saveState(); renderAll(); }
      if (action === 'test-shortcut') {
        if (!state.connected) { setShortcutTestStatus('Connect keyboard first.'); return; }
        if (state.fullTest.active) { setShortcutTestStatus('Stop the full test before testing a shortcut manually.'); return; }
        shortcutTest.active = true; shortcutTest.shortcutId = id;
        setShortcutTestStatus(`Testing "${s.name}". Focus this box and press ${s.combo}.`);
        $('#shortcutLiveCombo').textContent = 'Detected combo: —';
        $('#shortcutTestArea').focus();
      }
    });

    const runShortcutBtn = $('#runShortcutTestBtn');
    if (runShortcutBtn) runShortcutBtn.onclick = () => {
      if (!state.connected) { setShortcutTestStatus('Connect keyboard first.'); return; }
      if (state.fullTest.active) { setShortcutTestStatus('Stop the full test before testing shortcuts manually.'); return; }
      const first = state.shortcuts[0];
      const s = state.shortcuts.find(x => x.status !== 'pass') || first;
      if (!s) { setShortcutTestStatus('Add a shortcut first.'); return; }
      shortcutTest.active = true; shortcutTest.shortcutId = s.id;
      setShortcutTestStatus(`Testing "${s.name}". Focus this box and press ${s.combo}.`);
      $('#shortcutLiveCombo').textContent = 'Detected combo: —';
      $('#shortcutTestArea').focus();
    };

    $('#comboBody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="test-combo"]');
      if (!btn) return;
      const c = state.comboTests.find((x) => x.id === btn.dataset.id);
      if (!c) return;
      if (!state.connected) { setComboStatus('Connect keyboard first.'); return; }
      comboTest.active = true;
      comboTest.comboId = c.id;
      comboTest.runAll = false;
      setComboStatus(`Testing ${c.combo}. Press it now.`);
      $('#captureArea').focus();
      saveState();
      renderConnection();
    });

    $('#exportBtn').onclick = exportData;
    $('#importInput').addEventListener('change', importData);
    $('#resetBtn').onclick = () => {
      if (!confirm('Reset all key/shortcut data and logs?')) return;
      state = defaultState();
      shortcutTest.active = false; shortcutTest.recording = false; shortcutTest.recordTarget = null;
      comboTest.active = false; comboTest.runAll = false; comboTest.comboId = null;
      saveState();
      setConnectStatus('Waiting for permission.');
      setFullTestStatus('Connect keyboard first.');
      setComboStatus('Connect keyboard first.');
      setScanStatus('Connect keyboard first.');
      setShortcutTestStatus('Connect keyboard first.');
      $('#shortcutLiveCombo').textContent = 'Detected combo: —';
      renderAll();
    };
  }

  function openShortcutDialog(s=null) {
    $('#shortcutDialogTitle').textContent = s ? 'Edit shortcut' : 'Add shortcut';
    $('#shortcutId').value = s?.id || '';
    $('#shortcutName').value = s?.name || '';
    $('#shortcutCombo').value = s?.combo || '';
    $('#shortcutCategory').value = s?.category || '';
    $('#shortcutNotes').value = s?.notes || '';
    $('#shortcutDialog').showModal();
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keyboard-lab-export.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function importData(e) {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      state = mergeState(defaultState(), parsed);
      state.connected = false;
      state.connecting = false;
      state.scan.active = false;
      state.fullTest = { active: false, phase: 'idle', comboIndex: 0, shortcutIndex: 0 };
      shortcutTest.active = false;
      shortcutTest.recording = false;
      shortcutTest.recordTarget = null;
      comboTest.active = false;
      comboTest.runAll = false;
      comboTest.comboId = null;
      saveState();
      setConnectStatus('Not connected. Click Connect keyboard to reconnect.');
      setFullTestStatus('Connect keyboard first.');
      setComboStatus('Connect keyboard first.');
      setScanStatus('Connect keyboard first.');
      setShortcutTestStatus('Connect keyboard first.');
      $('#shortcutLiveCombo').textContent = 'Detected combo: —';
      renderAll();
    } catch (err) {
      alert('Import failed: ' + err.message);
    } finally {
      e.target.value = '';
    }
  }

  bindUI();
  syncThemeToggle();
  renderAll();
  $('#captureArea').focus();
})();
