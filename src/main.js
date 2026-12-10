/** petrosub: a hub with two buttons, and one popup that holds the whole setup. */
import { GAMES } from './data.js';
import { startField } from './particles.js';
import { ICONS } from './icons.js';
import { setLang, t, applyTranslations } from './i18n.js';

const KEY = 'petrosub.v2';
const STEPS = ['source', 'display', 'connection', 'live', 'game'];
const STEP_TITLE = {
  source: 'stepSource',
  display: 'stepDisplay',
  connection: 'stepConn',
  live: 'stepLive',
  game: 'stepGame'
};
const SOURCES = ['playstation', 'xbox', 'camera'];
const SOURCE_KEY = { playstation: 'srcPs', xbox: 'srcXbox', camera: 'srcCam' };
const SOURCE_SUB = { playstation: 'srcPsSub', xbox: 'srcXboxSub', camera: 'srcCamSub' };
const DEVICES = ['tv', 'monitor'];
const DEVICE_KEY = { tv: 'devTv', monitor: 'devMonitor' };
const BRANDS = ['samsung', 'lg', 'google', 'sony', 'tcl', 'philips', 'other'];
const BRAND_KEY = {
  samsung: 'brandSamsung',
  lg: 'brandLg',
  google: 'brandGoogle',
  sony: 'brandSony',
  tcl: 'brandTcl',
  philips: 'brandPhilips',
  other: 'brandOther'
};
const OUTPUTS = ['screen', 'tv', 'both'];
const OUTPUT_KEY = { screen: 'outScreen', tv: 'outTv', both: 'outBoth' };
const SIZES = ['s', 'm', 'l'];
const SIZE_KEY = { s: 'sizeS', m: 'sizeM', l: 'sizeL' };
const WINDOW_MS = 5 * 60 * 1000;
const IPV4 = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const DEFAULTS = {
  lang: 'en',
  source: null,
  device: null,
  tvBrand: 'samsung',
  output: 'screen',
  psn: '',
  ip: '192.168.1.221',
  subtitle: true,
  ocr: false,
  dub: false,
  aaSize: 'm',
  trServer: '',
  ttsServer: '',
  game: GAMES[0].id
};

const $ = (id) => document.getElementById(id);
const body = $('wizard-body');
const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const gameTitle = () => GAMES.find((g) => g.id === state.game)?.title || '';

/** The Game step searches the whole catalogue; the query is session-only. */
function filteredGames() {
  const query = ui.gameQuery.trim().toLowerCase();
  return query
    ? GAMES.filter((game) => game.title.toLowerCase().includes(query))
    : GAMES;
}

function gameButtonsHtml() {
  const games = filteredGames();
  if (!games.length) return `<p class="note" role="status">${t('gameEmpty')}</p>`;
  return games
    .map((game) =>
      optBtn({
        action: 'game',
        value: game.id,
        icon: 'game',
        label: game.title,
        pressed: state.game === game.id
      })
    )
    .join('');
}

/** Re-renders only the game list, so typing in the search box keeps focus. */
function paintGameList() {
  const list = $('game-list');
  if (!list) return;
  list.innerHTML = gameButtonsHtml();
  const count = $('game-count');
  if (count) count.textContent = t('gameCount', { n: filteredGames().length, total: GAMES.length });
}
const ready = () => Boolean(state.source && state.device);

function load() {
  const base = { ...DEFAULTS };
  try {
    Object.assign(base, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (error) {
    /* unreadable or blocked storage: start from the defaults */
  }
  base.lang = base.lang === 'fa' ? 'fa' : 'en';
  base.source = pick(base.source, SOURCES, null);
  base.device = pick(base.device, DEVICES, null);
  base.tvBrand = pick(base.tvBrand, BRANDS, DEFAULTS.tvBrand);
  base.output = pick(base.output, OUTPUTS, DEFAULTS.output);
  base.aaSize = pick(base.aaSize, SIZES, DEFAULTS.aaSize);
  base.game = GAMES.some((g) => g.id === base.game) ? base.game : DEFAULTS.game;
  base.psn = String(base.psn || '');
  base.ip = String(base.ip ?? DEFAULTS.ip);
  base.trServer = String(base.trServer || '');
  base.ttsServer = String(base.ttsServer || '');
  return base;
}

const state = load();
// Session-only UI state: never saved, so a reload starts clean.
const ui = {
  step: 0,
  live: false,
  hubNote: null,
  note: null,
  digits: Array(8).fill(''),
  gameQuery: '',
  windowEnds: null,
  timer: null,
  tr: { status: 'idle', input: '', result: '', engine: '', error: null }
};
const TR_MAX_BYTES = 500;
const ENGINE_KEY = {
  libre: 'trViaLibre',
  lingva: 'trViaLingva',
  memory: 'trViaMemory'
};

function save(patch) {
  Object.assign(state, patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (error) {
    /* blocked storage: the state stays in memory for this visit */
  }
}

function formatTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function optBtn({ action, value, icon, label, sub, pressed }) {
  return `<button type="button" class="glass-btn wide" data-action="${action}" data-value="${value}" aria-pressed="${pressed}"><span class="logo" aria-hidden="true">${ICONS[icon]}</span><span class="label">${esc(label)}${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</span></button>`;
}

function pill(action, value, label, pressed) {
  return `<button type="button" class="glass-btn small" data-action="${action}" data-value="${value}" aria-pressed="${pressed}">${esc(label)}</button>`;
}

function logoBtn(action, icon, label) {
  return `<button type="button" class="glass-btn wide" data-action="${action}"><span class="logo" aria-hidden="true">${ICONS[icon]}</span><span class="label">${esc(label)}</span></button>`;
}

function noteHtml(where) {
  if (!ui.note || ui.note.where !== where) return '';
  return `<p class="note${ui.note.error ? ' error' : ''}" role="status">${esc(t(ui.note.key))}</p>`;
}

const BODY = {
  source: () => `
    <p class="hint">${t('hintSource')}</p>
    <div class="options">${SOURCES.map((s) =>
      optBtn({ action: 'source', value: s, icon: s, label: t(SOURCE_KEY[s]), sub: t(SOURCE_SUB[s]), pressed: state.source === s })
    ).join('')}</div>`,

  display: () => `
    <p class="hint">${t('hintDisplay')}</p>
    <div class="options">${DEVICES.map((d) =>
      optBtn({ action: 'device', value: d, icon: d, label: t(DEVICE_KEY[d]), pressed: state.device === d })
    ).join('')}</div>
    <label class="field"><span>${t('tvBrand')}</span>
      <select data-field="tvBrand">${BRANDS.map((b) =>
        `<option value="${b}"${b === state.tvBrand ? ' selected' : ''}>${esc(t(BRAND_KEY[b]))}</option>`
      ).join('')}</select>
    </label>
    <div class="row"><span class="note">${t('subOut')}</span>${OUTPUTS.map((o) =>
      pill('output', o, t(OUTPUT_KEY[o]), state.output === o)
    ).join('')}</div>
    ${state.output !== 'screen' ? `<p class="note">${t('outNote')}</p>` : ''}`,

  connection: () => `
    <p class="hint">${t('hintConn')}</p>
    <label class="field"><span>${t('psnLabel')}</span>
      <input type="text" autocomplete="off" data-field="psn" placeholder="${esc(t('psnPh'))}" value="${esc(state.psn)}" />
    </label>
      ${logoBtn('sony', 'key', t('signInSony'))}
      ${noteHtml('sony')}
    <label class="field"><span>${t('consoleAddr')}</span>
      <input type="text" inputmode="decimal" autocomplete="off" data-field="ip" value="${esc(state.ip)}" />
    </label>
    <div class="row"><button type="button" class="glass-btn small" data-action="refresh">${t('refresh')}</button></div>
    ${noteHtml('refresh')}
    <fieldset>
      <legend>${t('pairingCode')}</legend>
      <div class="digits" dir="ltr">${ui.digits.map((d, i) =>
        `<input class="digit" type="text" inputmode="numeric" autocomplete="off" data-digit="${i}" aria-label="${esc(t('digitN', { n: i + 1 }))}" value="${esc(d)}" />`
      ).join('')}</div>
      <div class="row">
        <button type="button" class="glass-btn small" data-action="window">${t('startWindow')}</button>
        <span class="timer" data-timer></span>
      </div>
      ${noteHtml('window')}
      ${logoBtn('pair', 'link', t('pair'))}
      ${noteHtml('pair')}
      <p class="note">${t('codeNote')}</p>
    </fieldset>
    <h3>${t('googleTv')}</h3>
    ${logoBtn('tv', 'tv', t('connectTv'))}
    ${noteHtml('tv')}
    <p class="note">${t('tvStore')}</p>`,

  live: () => `
    <p class="hint">${t('hintLive')}</p>
    <label class="switch"><input type="checkbox" data-field="subtitle"${state.subtitle ? ' checked' : ''} /><span>${t('swSubtitle')}</span></label>
    <label class="switch"><input type="checkbox" data-field="ocr"${state.ocr ? ' checked' : ''} /><span>${t('swOcr')}</span></label>
    <label class="switch"><input type="checkbox" data-field="dub"${state.dub ? ' checked' : ''} /><span>${t('swDub')}: ${t(state.dub ? 'on' : 'off')}</span></label>
    ${state.dub ? `<p class="note">${t('dubMsg')}</p>` : ''}
    ${state.ocr ? `<p class="note">${t('ocrNote')}</p>` : ''}
    <label class="field"><span>${t('aa')}</span>
      <select data-field="aaSize">${SIZES.map((s) =>
        `<option value="${s}"${s === state.aaSize ? ' selected' : ''}>${t(SIZE_KEY[s])}</option>`
      ).join('')}</select>
    </label>
    <h3>${t('servicesTitle')}</h3>
    <label class="field"><span>${t('trServerLabel')}</span>
      <input type="url" inputmode="url" autocomplete="off" data-field="trServer" value="${esc(state.trServer)}" placeholder="https://libretranslate.example.com" />
      <span class="note">${t('trServerNote')}</span>
    </label>
    <label class="field"><span>${t('ttsServerLabel')}</span>
      <input type="url" inputmode="url" autocomplete="off" data-field="ttsServer" value="${esc(state.ttsServer)}" placeholder="http://192.168.1.20:5002/api/tts" />
      <span class="note">${t('ttsServerNote')}</span>
    </label>`,

  game: () => `
    <p class="hint">${t('hintGame')}</p>
    <label class="field"><span>${t('gameSearch')}</span>
      <input type="search" autocomplete="off" data-field="gameQuery" value="${esc(ui.gameQuery)}" placeholder="${esc(t('gameSearchPh'))}" />
    </label>
    <p class="note" id="game-count">${t('gameCount', { n: filteredGames().length, total: GAMES.length })}</p>
    <div id="game-list" class="options">${gameButtonsHtml()}</div>`
};

function formatBody() {
  // Each step adds its own note line at the end only where it is relevant.
  return BODY[STEPS[ui.step]]();
}

function focusDigit(i) {
  body.querySelector(`[data-digit="${i}"]`)?.focus();
}

/** Writes the countdown into the timer slot, if the connection step shows one. */
function tick() {
  if (!ui.windowEnds) return;
  const left = ui.windowEnds - Date.now();
  if (left <= 0) {
    ui.windowEnds = null;
    clearInterval(ui.timer);
    ui.note = { key: 'windowExpired', error: true, where: 'window' };
    paintBody();
    return;
  }
  const el = body.querySelector('[data-timer]');
  if (el) el.textContent = t('windowLeft', { t: formatTime(left) });
}

function paintBody() {
  body.innerHTML = formatBody();
  tick();
}

function renderWizard() {
  $('wizard-step').textContent = t('stepOf', { n: ui.step + 1, total: STEPS.length });
  $('wizard-title').textContent = t(STEP_TITLE[STEPS[ui.step]]);
  $('wizard-back').hidden = ui.step === 0;
  $('wizard-next').textContent = t(ui.step === STEPS.length - 1 ? 'done' : 'next');
  paintBody();
  document.body.classList.add('sheet-open');
  if (!$('wizard').open) $('wizard').showModal();
}

function openWizard(step) {
  ui.step = step;
  ui.note = null;
  renderWizard();
}

function summary() {
  return [t(SOURCE_KEY[state.source]), t(DEVICE_KEY[state.device]), gameTitle()].join(' · ');
}

function renderHub() {
  const ok = ready();
  $('hub-status').textContent = ok ? summary() : t('hubIdle');

  const start = $('start-live');
  start.disabled = !ok;
  start.querySelector('.label').textContent = t(ui.live ? 'stopLive' : 'startLive');
  start.querySelector('.logo').innerHTML = ICONS[ui.live ? 'stop' : 'live'];

  $('hub-hint').textContent = ui.hubNote ? t(ui.hubNote) : ok ? '' : t('startHint');
  renderTranslator();
}

function renderAll() {
  setLang(state.lang);
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  applyTranslations(document);
  $('lang').textContent = t(state.lang === 'fa' ? 'langEn' : 'langFa');
  $('tr-input').placeholder = t('trPh');
  renderHub();
  if ($('wizard').open) renderWizard();
}

const bytes = (text) => new TextEncoder().encode(text).length;

/**
 * Open-source translation engines, English to Persian, tried in this order when no
 * server address is set: Lingva instances, LibreTranslate mirrors, and finally a
 * free public service (MyMemory) that is not open source and is labelled as such.
 */
const LINGVA_SERVERS = ['https://lingva.ml', 'https://lingva.lunar.icu'];
const TR_SERVERS = [
  'https://libretranslate.de',
  'https://translate.argosopentech.com',
  'https://libretranslate.com'
];

const cleanServer = (value) => String(value || '').trim().replace(/\/+$/, '');
const libreUrl = (endpoint) =>
  endpoint.endsWith('/translate') ? endpoint : `${endpoint}/translate`;

/**
 * LibreTranslate client: open-source translation (Argos models) over HTTP. A public
 * server may need a key or refuse cross-origin calls; the UI says so honestly and
 * a self-hosted server removes both limits.
 */
async function requestLibre(endpoint, text) {
  const response = await fetch(libreUrl(endpoint), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, source: 'en', target: 'fa', format: 'text' })
  });
  if (response.status === 429) throw new Error('quota');
  if (response.status === 400 || response.status === 403) throw new Error('blocked');
  if (!response.ok) throw new Error('service');
  const data = await response.json();
  const translated = data.translatedText || data.translation;
  if (!translated) throw new Error('service');
  return translated;
}

/** Lingva client: open-source frontend with a JSON API. */
async function requestLingva(endpoint, text) {
  const response = await fetch(`${endpoint}/api/v1/en/fa/${encodeURIComponent(text)}`);
  if (!response.ok) throw new Error('service');
  const data = await response.json();
  if (!data.translation) throw new Error('service');
  return data.translation;
}

/** Free public API used only as a last resort; it is not open source. */
async function requestMemory(text) {
  const response = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en%7Cfa`
  );
  if (!response.ok) throw new Error('service');
  const data = await response.json();
  const status = Number(data.responseStatus);
  if (status === 429) throw new Error('quota');
  if (status !== 200 || !data.responseData?.translatedText) throw new Error('service');
  return data.responseData.translatedText;
}

/**
 * Returns `{ text, engine }`, where engine says which service answered so the UI
 * can label the result honestly.
 */
async function fetchTranslation(text) {
  const custom = cleanServer(state.trServer);
  if (custom) {
    // Your own server is authoritative: no silent fallback to another service.
    return { text: await requestLibre(custom, text), engine: 'libre' };
  }

  const failures = [];
  for (const endpoint of LINGVA_SERVERS) {
    try {
      return { text: await requestLingva(endpoint, text), engine: 'lingva' };
    } catch (error) {
      failures.push(error.message);
    }
  }
  for (const endpoint of TR_SERVERS) {
    try {
      return { text: await requestLibre(endpoint, text), engine: 'libre' };
    } catch (error) {
      failures.push(error.message);
    }
  }
  try {
    return { text: await requestMemory(text), engine: 'memory' };
  } catch (error) {
    failures.push(error.message);
  }
  if (failures.includes('quota')) throw new Error('quota');
  throw new Error('service');
}

/**
 * Plays audio from an open-source TTS server (Piper or Coqui HTTP API) when its
 * address is set. Returns false when no server is configured.
 */
async function speakFromServer(text) {
  const endpoint = cleanServer(state.ttsServer);
  if (!endpoint) return false;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      language: 'fa',
      language_id: 'fa',
      speaker: 'fa_IR',
      speaker_id: 'fa_IR'
    })
  });
  if (!response.ok) throw new Error('tts');
  const type = response.headers.get('content-type') || '';
  if (!type.startsWith('audio/')) throw new Error('tts');
  const url = URL.createObjectURL(await response.blob());
  const audio = new Audio(url);
  try {
    await new Promise((resolve, reject) => {
      audio.addEventListener('ended', resolve, { once: true });
      audio.addEventListener('error', () => reject(new Error('tts')), { once: true });
      audio.play().catch(() => reject(new Error('tts')));
    });
  } finally {
    URL.revokeObjectURL(url);
  }
  return true;
}

/**
 * Reads the line aloud. An open-source TTS server is used when its address is set;
 * otherwise a Persian voice installed on this device is used, if one exists.
 */
async function speakPersian(text) {
  ui.tr.error = null;
  try {
    if (await speakFromServer(text)) return;
  } catch (error) {
    ui.tr.error = 'ttsFail';
    return;
  }
  if (!('speechSynthesis' in window)) {
    ui.tr.error = 'trNoSpeech';
    return;
  }
  const voice = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('fa'));
  if (!voice) {
    ui.tr.error = 'trNoVoice';
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function setTr(status, error = null) {
  ui.tr.status = status;
  ui.tr.error = error;
  renderTranslator();
}

async function translateLine() {
  const text = ui.tr.input.trim();
  if (!text) return setTr('idle', 'trEmpty');
  if (bytes(text) > TR_MAX_BYTES) return setTr('idle', 'trTooLong');
  ui.tr.engine = '';
  setTr('loading');
  try {
    const result = await fetchTranslation(text);
    ui.tr.result = result.text;
    ui.tr.engine = result.engine;
    ui.tr.status = 'done';
    ui.tr.error = null;
    if (state.dub) await speakPersian(ui.tr.result);
  } catch (error) {
    ui.tr.status = 'error';
    ui.tr.error =
      error.message === 'quota'
        ? 'trQuota'
        : error.message === 'trBlocked'
          ? 'trBlocked'
          : 'trFail';
  }
  renderTranslator();
}

function renderTranslator() {
  const tr = ui.tr;
  $('translator').hidden = !ui.live;
  $('tr-run').disabled = tr.status === 'loading';
  $('tr-speak').hidden = tr.status !== 'done';
  const result = $('tr-result');
  result.hidden = !(state.subtitle && tr.status === 'done');
  result.textContent = tr.result;
  result.dataset.size = state.aaSize;
  const via = $('tr-via');
  if (via) {
    via.hidden = tr.status !== 'done' || !tr.engine;
    via.textContent = tr.engine ? t(ENGINE_KEY[tr.engine]) : '';
  }
  const note = $('tr-note');
  if (tr.status === 'loading') note.textContent = t('trBusy');
  else if (tr.error) note.textContent = t(tr.error);
  else if (tr.status === 'done' && !state.subtitle) note.textContent = t('subOffNote');
  else note.textContent = '';
  note.classList.toggle('error', Boolean(tr.error) && tr.status !== 'loading');
}

function startWindow() {
  ui.windowEnds = Date.now() + WINDOW_MS;
  ui.note = null;
  clearInterval(ui.timer);
  ui.timer = setInterval(tick, 1000);
}

function pair() {
  if (!ui.windowEnds) ui.note = { key: 'pairNeedWindow', error: true, where: 'pair' };
  else if (ui.digits.some((d) => !d)) ui.note = { key: 'pairNeedDigits', error: true, where: 'pair' };
  else ui.note = { key: 'pairNoConsole', where: 'pair' };
}

function applyLogos() {
  document.querySelectorAll('[data-logo]').forEach((node) => {
    const logo = document.createElement('span');
    logo.className = 'logo';
    logo.setAttribute('aria-hidden', 'true');
    logo.innerHTML = ICONS[node.dataset.logo];
    node.prepend(logo);
  });
}

function bindEvents() {
  $('open-setup').addEventListener('click', () => openWizard(0));
  $('start-live').addEventListener('click', () => {
    ui.live = !ui.live;
    ui.hubNote = ui.live ? 'startMsg' : 'stopMsg';
    renderHub();
  });
  $('lang').addEventListener('click', () => {
    save({ lang: state.lang === 'fa' ? 'en' : 'fa' });
    renderAll();
  });

  $('tr-input').addEventListener('input', (event) => {
    ui.tr.input = event.target.value;
  });
  $('tr-run').addEventListener('click', translateLine);
  $('tr-speak').addEventListener('click', async () => {
    await speakPersian(ui.tr.result);
    renderTranslator();
  });

  $('wizard-next').addEventListener('click', () => {
    if (ui.step === STEPS.length - 1) {
      $('wizard').close();
      return;
    }
    ui.step += 1;
    ui.note = null;
    renderWizard();
  });
  $('wizard-back').addEventListener('click', () => {
    ui.step -= 1;
    ui.note = null;
    renderWizard();
  });
  $('wizard-close').addEventListener('click', () => $('wizard').close());
  $('wizard').addEventListener('close', () => {
    document.body.classList.remove('sheet-open');
    renderHub();
  });

  body.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const { action, value } = el.dataset;
    switch (action) {
      case 'source':
        save({ source: value });
        break;
      case 'device':
        save({ device: value });
        break;
      case 'output':
        save({ output: value });
        break;
      case 'game':
        save({ game: value });
        break;
      case 'sony':
        ui.note = { key: 'sonyMsg', error: true, where: 'sony' };
        break;
      case 'refresh':
        ui.note = IPV4.test(state.ip)
          ? { key: 'ipChecked', where: 'refresh' }
          : { key: 'ipInvalid', error: true, where: 'refresh' };
        break;
      case 'window':
        startWindow();
        break;
      case 'pair':
        pair();
        break;
      case 'tv':
        ui.note = { key: 'tvMsg', error: true, where: 'tv' };
        break;
      default:
        return;
    }
    renderHub();
    paintBody();
  });

  body.addEventListener('input', (event) => {
    const el = event.target;
    if (el.dataset.digit !== undefined) {
      const i = Number(el.dataset.digit);
      const digit = el.value.replace(/\D/g, '').slice(-1);
      el.value = digit;
      ui.digits[i] = digit;
      if (digit) focusDigit(i + 1);
      return;
    }
    if (el.dataset.field === 'gameQuery') {
      ui.gameQuery = el.value;
      paintGameList();
      return;
    }
    if (
      el.dataset.field === 'psn' ||
      el.dataset.field === 'ip' ||
      el.dataset.field === 'trServer' ||
      el.dataset.field === 'ttsServer'
    ) {
      save({ [el.dataset.field]: el.value });
    }
  });

  body.addEventListener('change', (event) => {
    const el = event.target;
    const field = el.dataset.field;
    if (field === 'tvBrand' || field === 'aaSize') save({ [field]: el.value });
    else if (field === 'subtitle' || field === 'ocr' || field === 'dub') save({ [field]: el.checked });
    else return;
    paintBody();
    renderTranslator();
  });

  body.addEventListener('keydown', (event) => {
    const el = event.target;
    if (el.dataset.digit === undefined || event.key !== 'Backspace' || el.value) return;
    const i = Number(el.dataset.digit);
    if (i === 0) return;
    event.preventDefault();
    ui.digits[i - 1] = '';
    body.querySelector(`[data-digit="${i - 1}"]`).value = '';
    focusDigit(i - 1);
  });

  body.addEventListener('paste', (event) => {
    const el = event.target;
    if (el.dataset.digit === undefined) return;
    event.preventDefault();
    const start = Number(el.dataset.digit);
    const digits = (event.clipboardData?.getData('text') || '').replace(/\D/g, '');
    for (let k = 0; k < digits.length && start + k < 8; k += 1) ui.digits[start + k] = digits[k];
    paintBody();
    focusDigit(Math.min(start + digits.length, 7));
  });
}

/**
 * Android TV remote: the arrow keys move focus in reading order and the centre
 * button (Enter) activates the focused control, because a D-pad has no pointer.
 * Typing fields and selects keep their own arrow behaviour.
 */
function bindTvRemote() {
  const typing = (el) =>
    el &&
    (el.tagName === 'TEXTAREA' ||
      el.tagName === 'SELECT' ||
      (el.tagName === 'INPUT' && el.type !== 'range'));

  document.addEventListener('keydown', (event) => {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!forward && !backward) return;
    if (typing(document.activeElement)) return;

    const items = Array.from(
      document.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
      )
    ).filter((el) => !el.closest('[hidden]') && el.getClientRects().length > 0);
    if (!items.length) return;

    event.preventDefault();
    const current = items.indexOf(document.activeElement);
    const step = forward ? 1 : -1;
    const next = current === -1 ? 0 : (current + step + items.length) % items.length;
    items[next].focus();
    items[next].scrollIntoView({ block: 'nearest' });
  });
}

/** Installs the offline shell when the app is served over http(s); optional. */
function registerShell() {
  if (!('serviceWorker' in navigator)) return;
  if (!window.location.protocol.startsWith('http')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* the app runs without the offline shell */
    });
  });
}

function init() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  startField($('field'), { reduceMotion });
  applyLogos();
  bindEvents();
  bindTvRemote();
  registerShell();
  renderAll();
}

init();
