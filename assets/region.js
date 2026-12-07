/**
 * The Seed Company — region engine.
 *
 * Liquid can't read localStorage, so cached pages never know the region on the
 * server. This saves the visitor's region (localStorage key `sow_region`),
 * reflects it to `<html data-seed-region>`, fires a `seed:region:change` event,
 * writes it to a cart attribute, and updates region-aware sections (show/hide +
 * "sow now" badge) on load and on change. No framework dependency.
 *
 * Climate region vs containers
 * ----------------------------
 * The picker offers three climate regions (western-cape, highveld,
 * kzn-coast-lowveld) plus a "containers & balcony" checkbox. The data model
 * also has a `container-balcony` region with its own sheltered-pot month list.
 * Interpretation (pending client confirmation): the climate region is stored in
 * `sow_region`; the checkbox is stored in `sow_container`; when containers is on
 * the EFFECTIVE region becomes `container-balcony` for month lookups, while
 * `sow.container` separately flags which packets suit pots. Flip
 * `effectiveRegion()` if this should behave differently.
 *
 * DOM contracts used by sections:
 *   - Region control:      <button data-seed-region="highveld" data-seed-region-label="Highveld" aria-pressed="false">
 *   - Containers toggle:   <input type="checkbox" data-seed-container>
 *   - Postcode lookup:     <input data-seed-postal> (+ optional [data-seed-postal-submit])
 *   - Region-aware item:   <article data-seed-region-aware
 *                             data-months-western-cape="…" data-months-highveld="…"
 *                             data-months-kzn-coast-lowveld="…" data-months-container-balcony="…">
 *                           Add data-seed-region-filter to hide out-of-season items.
 *   - "Sow now" badge:     [data-seed-sow-badge] inside a region-aware item.
 *   - Region name echo:    [data-seed-region-name] (optional [data-seed-region-default])
 *   - Current month echo:  [data-seed-month-name]
 *   - Newsletter tag field:[data-seed-region-tag] → value becomes "<base>, region-<handle>"
 *                           (base from optional [data-seed-tag-base], e.g. "newsletter")
 *   - Region select:       <select data-seed-region-select> → change sets the region
 *   - Presence toggles:    [data-seed-when-region] / [data-seed-when-no-region]
 *                           shown only when a region is / is not set
 *   - Sowing calendar:     [data-seed-cal-month="1".."12"] cells get .is-now on
 *                           the current month (reconciles the server highlight
 *                           on cached pages).
 *   - Sow-range echo:      [data-seed-sow-range] carrying the four data-months-*
 *                           lists is filled with a "Sow from <A> to <B>."
 *                           sentence for the effective region (wrap-aware).
 */

const STORAGE_KEY = 'sow_region';
const CONTAINER_KEY = 'sow_container';
const CONTAINER_HANDLE = 'container-balcony';
const TZ = 'Africa/Johannesburg';
const CHANGE_EVENT = 'seed:region:change';

/** Built-in display names; a control's data-seed-region-label overrides these. */
const REGION_NAMES = {
  'western-cape': 'Western Cape',
  'highveld': 'Highveld',
  'kzn-coast-lowveld': 'KZN Coast & Lowveld',
  'container-balcony': 'Containers & balcony',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

let postalData = null;

/* --------------------------------------------------------------- storage */

function getRegion() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
}

function getContainer() {
  try {
    return localStorage.getItem(CONTAINER_KEY) === '1';
  } catch (e) {
    return false;
  }
}

/** The region used for month lookups: containers overrides the climate region. */
function effectiveRegion() {
  if (getContainer()) return CONTAINER_HANDLE;
  return getRegion();
}

function storeRegion(handle) {
  try {
    if (handle) localStorage.setItem(STORAGE_KEY, handle);
    else localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    /* storage blocked — this page only */
  }
}

/* ------------------------------------------------------------------ time */

function currentMonth() {
  try {
    return Number(new Intl.DateTimeFormat('en-ZA', { timeZone: TZ, month: 'numeric' }).format(new Date()));
  } catch (e) {
    return new Date().getMonth() + 1;
  }
}

function regionName(handle) {
  const control = document.querySelector(`[data-seed-region="${handle}"][data-seed-region-label]`);
  if (control) return control.getAttribute('data-seed-region-label');
  return REGION_NAMES[handle] || '';
}

function monthsFor(el, handle) {
  const raw = el.getAttribute(`data-months-${handle}`);
  if (!raw) return [];
  return raw.split(',').map((n) => Number(n.trim())).filter((n) => n >= 1 && n <= 12);
}

/* -------------------------------------------------------- region-aware DOM */

function applyRegionAware(root = document) {
  const handle = effectiveRegion();
  const month = currentMonth();

  root.querySelectorAll('[data-seed-region-aware]').forEach((el) => {
    const months = handle ? monthsFor(el, handle) : [];
    const inSeason = handle ? months.includes(month) : false;

    if (el.hasAttribute('data-seed-region-filter')) {
      el.hidden = handle ? !inSeason : false;
    }
    el.classList.toggle('is-sow-now', inSeason);
    el.querySelectorAll('[data-seed-sow-badge]').forEach((badge) => {
      badge.hidden = !inSeason;
    });
  });
}

/** Ring the current month in any sowing calendar on the page. */
function applyCalendar(root = document) {
  const month = currentMonth();
  root.querySelectorAll('[data-seed-cal-month]').forEach((el) => {
    el.classList.toggle('is-now', Number(el.getAttribute('data-seed-cal-month')) === month);
  });
}

/** Human sowing phrase for a month list (wrap-aware), e.g. "Sow from August to April." */
function sowSentence(months) {
  const set = new Set((months || []).filter((n) => n >= 1 && n <= 12));
  if (set.size === 0) return '';
  if (set.size === 12) return 'Sow all year.';
  const prevMonth = (n) => (n === 1 ? 12 : n - 1);
  const nextMonth = (n) => (n === 12 ? 1 : n + 1);
  const starts = [];
  const ends = [];
  for (let n = 1; n <= 12; n += 1) {
    if (!set.has(n)) continue;
    if (!set.has(prevMonth(n))) starts.push(n);
    if (!set.has(nextMonth(n))) ends.push(n);
  }
  if (starts.length === 1 && ends.length === 1) {
    return `Sow from ${MONTHS[starts[0] - 1]} to ${MONTHS[ends[0] - 1]}.`;
  }
  const names = [];
  for (let n = 1; n <= 12; n += 1) if (set.has(n)) names.push(MONTHS[n - 1]);
  return `Sow in ${names.join(', ')}.`;
}

/** Fill [data-seed-sow-range] with the sowing phrase for the effective region. */
function applySowRange(root = document) {
  const handle = effectiveRegion();
  root.querySelectorAll('[data-seed-sow-range]').forEach((el) => {
    const months = handle ? monthsFor(el, handle) : [];
    if (months.length) el.textContent = sowSentence(months);
    else el.textContent = handle ? "We don't have sowing months for this region yet." : '';
  });
}

function updateEchoes() {
  const climate = getRegion();
  const effective = effectiveRegion();
  const name = regionName(effective);

  document.querySelectorAll('[data-seed-region-name]').forEach((el) => {
    el.textContent = name || el.getAttribute('data-seed-region-default') || '';
  });

  const monthName = MONTHS[currentMonth() - 1];
  document.querySelectorAll('[data-seed-month-name]').forEach((el) => {
    el.textContent = monthName;
  });

  document.querySelectorAll('[data-seed-region-tag]').forEach((el) => {
    if (!('value' in el)) return;
    const base = el.getAttribute('data-seed-tag-base');
    const parts = [];
    if (base) parts.push(base);
    if (effective) parts.push(`region-${effective}`);
    el.value = parts.join(', ');
  });

  // Presence toggles: show/hide blocks by whether a region is set.
  document.querySelectorAll('[data-seed-when-region]').forEach((el) => {
    el.hidden = !effective;
  });
  document.querySelectorAll('[data-seed-when-no-region]').forEach((el) => {
    el.hidden = !!effective;
  });

  // Climate buttons reflect the stored climate region; containers box reflects its flag.
  document.querySelectorAll('[data-seed-region]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-seed-region') === climate));
  });
  document.querySelectorAll('[data-seed-container]').forEach((box) => {
    if ('checked' in box) box.checked = getContainer();
  });
}

/* -------------------------------------------------------------- cart sync */

async function syncCartAttribute(handle) {
  const base = (window.Theme && window.Theme.routes && window.Theme.routes.cart_update_url) || '/cart/update';
  try {
    await fetch(`${base}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ attributes: { Region: regionName(handle) || handle } }),
    });
  } catch (e) {
    /* best effort — never block the UI on cart sync */
  }
}

/* ---------------------------------------------------------------- postal */

async function loadPostalData() {
  if (postalData) return postalData;
  const url = window.SEED_REGION_POSTAL_URL;
  if (!url) return (postalData = { regions: [], fallback: '' });
  try {
    postalData = await (await fetch(url)).json();
  } catch (e) {
    postalData = { regions: [], fallback: '' };
  }
  return postalData;
}

async function postalToRegion(code) {
  const n = Number(String(code).trim().slice(0, 4));
  if (!n) return '';
  const map = await loadPostalData();
  for (const region of map.regions || []) {
    for (const [min, max] of region.ranges || []) {
      if (n >= min && n <= max) return region.handle;
    }
  }
  return map.fallback || '';
}

/* --------------------------------------------------------------- public */

function setRegion(handle, { persist = true, syncCart = true } = {}) {
  if (persist) storeRegion(handle);
  if (handle) document.documentElement.setAttribute('data-seed-region', handle);
  else document.documentElement.removeAttribute('data-seed-region');

  applyRegionAware(document);
  applySowRange(document);
  updateEchoes();
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { region: handle, effective: effectiveRegion() } }));
  if (syncCart) syncCartAttribute(effectiveRegion());
}

function setContainer(on) {
  try {
    localStorage.setItem(CONTAINER_KEY, on ? '1' : '0');
  } catch (e) {
    /* ignore */
  }
  document.documentElement.toggleAttribute('data-seed-container', !!on);
  applyRegionAware(document);
  applySowRange(document);
  updateEchoes();
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { region: getRegion(), effective: effectiveRegion() } }));
  syncCartAttribute(effectiveRegion());
}

/* ----------------------------------------------------------------- bind */

function bindControls(root = document) {
  root.querySelectorAll('[data-seed-region]').forEach((btn) => {
    if (btn.dataset.seedBound) return;
    btn.dataset.seedBound = '1';
    btn.addEventListener('click', () => setRegion(btn.getAttribute('data-seed-region')));
  });

  root.querySelectorAll('[data-seed-container]').forEach((box) => {
    if (box.dataset.seedBound) return;
    box.dataset.seedBound = '1';
    box.addEventListener('change', () => setContainer(box.checked));
  });

  root.querySelectorAll('[data-seed-region-select]').forEach((sel) => {
    if (sel.dataset.seedBound) return;
    sel.dataset.seedBound = '1';
    sel.addEventListener('change', () => setRegion(sel.value));
  });

  root.querySelectorAll('[data-seed-postal]').forEach((input) => {
    if (input.dataset.seedBound) return;
    input.dataset.seedBound = '1';
    const submit = async () => {
      const status = input.closest('[data-seed-picker], form')?.querySelector('[data-seed-postal-status]');
      const handle = await postalToRegion(input.value);
      if (handle) {
        setRegion(handle);
        if (status) status.textContent = 'Set to ' + regionName(handle) + '.';
      } else if (status) {
        status.textContent = "We don't have that postcode yet — pick a region above.";
      }
      input.dispatchEvent(new CustomEvent('seed:postal:result', { bubbles: true, detail: { region: handle } }));
    };
    const trigger = input.closest('form, [data-seed-picker]')?.querySelector('[data-seed-postal-submit]');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        submit();
      });
    } else {
      input.addEventListener('change', submit);
    }
  });
}

/* ------------------------------------------------------------------ init */

function refresh(root = document) {
  bindControls(root);
  applyRegionAware(root);
  applyCalendar(root);
  applySowRange(root);
  updateEchoes();
}

function init() {
  const saved = getRegion();
  if (saved) document.documentElement.setAttribute('data-seed-region', saved);
  if (getContainer()) document.documentElement.toggleAttribute('data-seed-container', true);
  refresh(document);
  document.addEventListener('shopify:section:load', (e) => refresh(e.target || document));
}

window.SeedRegion = {
  get: getRegion,
  effective: effectiveRegion,
  set: setRegion,
  setContainer,
  getContainer,
  month: currentMonth,
  monthName: (n) => MONTHS[(n || currentMonth()) - 1],
  regionName,
  postalToRegion,
  refresh,
  REGION_NAMES,
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
